import 'dotenv/config';
import express from 'express';
import dns from 'node:dns/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  extractImagesFromHtml,
  extractPageTitle,
} from './src/utils/htmlImageExtractor.ts';
import {
  parseImageHeaderInfo,
  parseTotalBytesFromContentRange,
} from './src/utils/imageHeaderParser.ts';
import { inferImageFormatFromMime } from './src/utils/imageFilterSort.ts';
import {
  parseImgbbApiResponse,
  sanitizeImgbbAlbumId,
  sanitizeImgbbName,
  stripBase64DataUrlPrefix,
  validateImgbbExpiration,
} from './src/utils/imgbbClient.ts';
import {
  parsePixivArtworkData,
  parsePixivArtworkId,
  parsePixivFeedData,
  parsePixivPageTarget,
} from './src/utils/pixivExtractor.ts';
import {
  getPixivPageNumber,
  isPixivDeletedOrPrivateEntry,
} from './src/utils/pixivBookmarksCleaner.ts';
import {
  isBlockedHostname,
  isPrivateOrReservedIp,
} from './src/utils/urlSafety.ts';
import {
  normalizeVisionMimeType,
  parseVisionTagsJsonResponse,
  selectRepresentativeImageUrls,
} from './src/utils/aiImageTags.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/bmp',
]);

const MAX_IMAGE_BYTES = 35 * 1024 * 1024;
const MAX_HTML_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 3;

function isResponseFrameBlocked(headers: Headers): boolean {
  const xfo = (headers.get('x-frame-options') ?? '').trim().toLowerCase();
  if (xfo && xfo !== 'allowall') {
    return true;
  }
  const csp = headers.get('content-security-policy') ?? '';
  const match = csp.match(/frame-ancestors\s+([^;]+)/i);
  if (match) {
    const directive = match[1].trim().toLowerCase();
    if (!directive.includes('*')) {
      return true;
    }
  }
  return false;
}

function sanitizeOptionalReferer(rawReferer: unknown): string | undefined {
  if (typeof rawReferer !== 'string' || !rawReferer.trim()) return undefined;
  try {
    const parsed = new URL(rawReferer.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

async function validateRemoteUrlSafety(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('الرابط غير صالح.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('يُسمح فقط بروابط http و https.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('غير مسموح ببيانات اعتماد داخل الرابط.');
  }

  if (isBlockedHostname(parsed.hostname)) {
    throw new Error('هذا العنوان غير مسموح به.');
  }

  if (/^[\d.:a-fA-F]+$/.test(parsed.hostname.replace(/^\[|\]$/g, ''))) {
    const cleanIp = parsed.hostname.replace(/^\[|\]$/g, '');
    if (isPrivateOrReservedIp(cleanIp)) {
      throw new Error('لا يمكن الوصول إلى عناوين الشبكة الداخلية.');
    }
    return parsed;
  }

  const records = await dns.lookup(parsed.hostname, { all: true });
  if (!records.length) {
    throw new Error('تعذر العثور على الخادم المطلوب.');
  }

  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error('لا يمكن الوصول إلى عناوين الشبكة الداخلية.');
    }
  }

  return parsed;
}

async function readStreamWithLimit(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number,
): Promise<Buffer> {
  if (!body) {
    throw new Error('تعذر قراءة المحتوى.');
  }
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let totalSize = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalSize += value.byteLength;
      if (totalSize > maxBytes) {
        await reader.cancel();
        throw new Error('حجم المحتوى يتجاوز الحد المسموح.');
      }
      chunks.push(value);
    }
  }

  return Buffer.concat(chunks);
}

const MAX_CONCURRENT_IMAGE_FETCHES = 10;
let activeImageFetches = 0;
const imageFetchQueue: Array<() => void> = [];

async function withImageFetchSlot<T>(task: () => Promise<T>): Promise<T> {
  if (activeImageFetches >= MAX_CONCURRENT_IMAGE_FETCHES) {
    await new Promise<void>((resolve) => {
      imageFetchQueue.push(resolve);
    });
  }
  activeImageFetches += 1;
  try {
    return await task();
  } finally {
    activeImageFetches -= 1;
    const next = imageFetchQueue.shift();
    if (next) next();
  }
}

const MAX_CONCURRENT_META_PROBES = 6;
let activeMetaProbes = 0;
const metaProbeQueue: Array<() => void> = [];

async function withMetaProbeSlot<T>(task: () => Promise<T>): Promise<T> {
  if (activeMetaProbes >= MAX_CONCURRENT_META_PROBES) {
    await new Promise<void>((resolve) => {
      metaProbeQueue.push(resolve);
    });
  }
  activeMetaProbes += 1;
  try {
    return await task();
  } finally {
    activeMetaProbes -= 1;
    const next = metaProbeQueue.shift();
    if (next) next();
  }
}

function extractMetaOgImage(html: string, baseUrl: string): string | null {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const propMatch = tag.match(/\b(?:property|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const prop = (propMatch?.[1] ?? propMatch?.[2] ?? '').toLowerCase();
    if (prop === 'og:image' || prop === 'og:image:url' || prop === 'og:image:secure_url') {
      const contentMatch = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const raw = (contentMatch?.[1] ?? contentMatch?.[2] ?? '').replace(/&amp;/g, '&').trim();
      if (!raw) continue;
      try {
        const resolved = new URL(raw, baseUrl);
        if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
          return resolved.toString();
        }
      } catch {
        // ignore invalid og url
      }
    }
  }
  return null;
}

async function readImageProbePrefix(
  body: ReadableStream<Uint8Array> | null,
  maxBytes = 98304,
): Promise<{
  width?: number;
  height?: number;
  format?: string;
  completeLength?: number;
}> {
  if (!body) return {};
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let totalRead = 0;
  let reachedEof = false;

  try {
    while (totalRead < maxBytes) {
      const { done, value } = await reader.read();
      if (done) {
        reachedEof = true;
        break;
      }
      if (value && value.byteLength > 0) {
        const remaining = maxBytes - totalRead;
        const slice =
          value.byteLength > remaining ? value.subarray(0, remaining) : value;
        chunks.push(slice);
        totalRead += slice.byteLength;

        const combined = Buffer.concat(chunks);
        const parsed = parseImageHeaderInfo(combined);
        if (parsed?.width && parsed?.height) {
          await reader.cancel().catch(() => {});
          return {
            width: parsed.width,
            height: parsed.height,
            format: parsed.format,
          };
        }
      }
    }
    await reader.cancel().catch(() => {});
  } catch {
    await reader.cancel().catch(() => {});
  }

  if (chunks.length === 0) return {};
  const finalBuf = Buffer.concat(chunks);
  const parsed = parseImageHeaderInfo(finalBuf);
  return {
    width: parsed?.width,
    height: parsed?.height,
    format: parsed?.format,
    completeLength: reachedEof ? totalRead : undefined,
  };
}

async function fetchWithSsrfRedirects(
  rawUrl: string,
  acceptHeader: string,
  options?: {
    method?: 'GET' | 'HEAD';
    includeReferer?: boolean;
    customReferer?: string;
    timeoutMs?: number;
    extraHeaders?: Record<string, string>;
  },
): Promise<{ response: Response; finalUrl: string }> {
  let currentUrl = rawUrl;
  const method = options?.method ?? 'GET';
  const timeoutMs = options?.timeoutMs ?? 10000;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const safeUrl = await validateRemoteUrlSafety(currentUrl);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const headers: Record<string, string> = {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: acceptHeader,
        'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
      };
      if (options?.includeReferer) {
        headers.Referer = options.customReferer ?? `${safeUrl.origin}/`;
      }
      if (options?.extraHeaders) {
        Object.assign(headers, options.extraHeaders);
      }

      const response = await fetch(safeUrl.toString(), {
        method,
        redirect: 'manual',
        signal: controller.signal,
        headers,
      });

      if (
        response.status >= 300 &&
        response.status < 400 &&
        response.headers.get('location')
      ) {
        const location = response.headers.get('location')!;
        currentUrl = new URL(location, safeUrl).toString();
        continue;
      }

      return { response, finalUrl: safeUrl.toString() };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error('تم تجاوز الحد الأقصى لإعادة التوجيه.');
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  // Extract images from an opened website URL
  app.get('/api/extract-images', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const includeAllQualities = req.query.allQualities === '1';
    if (!rawUrl) {
      res.status(400).json({ error: 'يرجى إدخال رابط الموقع.' });
      return;
    }

    try {
      await validateRemoteUrlSafety(rawUrl);
      const directPixivTarget = parsePixivPageTarget(rawUrl);

      if (directPixivTarget?.kind === 'login') {
        res.json({
          pageUrl: rawUrl,
          pageTitle: 'تسجيل الدخول إلى Pixiv',
          frameBlocked: true,
          images: [],
          siteViewer: { kind: 'pixiv-login' },
        });
        return;
      }

      if (directPixivTarget?.kind === 'artwork') {
        try {
          const [illustRes, pagesRes, pageHtmlSettled] = await Promise.all([
            fetchWithSsrfRedirects(
              `https://www.pixiv.net/ajax/illust/${directPixivTarget.artworkId}`,
              'application/json',
              { includeReferer: true, customReferer: rawUrl, timeoutMs: 8000 },
            ),
            fetchWithSsrfRedirects(
              `https://www.pixiv.net/ajax/illust/${directPixivTarget.artworkId}/pages`,
              'application/json',
              { includeReferer: true, customReferer: rawUrl, timeoutMs: 8000 },
            ),
            includeAllQualities
              ? fetchWithSsrfRedirects(rawUrl, 'text/html,application/xhtml+xml', {
                  includeReferer: true,
                  customReferer: 'https://www.pixiv.net/',
                  timeoutMs: 4500,
                }).catch(() => null)
              : Promise.resolve(null),
          ]);

          if (illustRes.response.ok && pagesRes.response.ok) {
            let ogImageUrl: string | null = null;
            if (pageHtmlSettled?.response.ok) {
              const htmlSnippet = await readStreamWithLimit(
                pageHtmlSettled.response.body,
                256 * 1024,
              )
                .then((b) => b.toString('utf-8'))
                .catch(() => '');
              if (htmlSnippet) {
                ogImageUrl = extractMetaOgImage(htmlSnippet, rawUrl);
              }
            }

            const [illustPayload, pagesPayload] = await Promise.all([
              illustRes.response.json().catch(() => null),
              pagesRes.response.json().catch(() => null),
            ]);

            const parsedPixiv = parsePixivArtworkData({
              artworkId: directPixivTarget.artworkId,
              illustPayload,
              pagesPayload,
              includeAllQualities,
              ogImageUrl,
            });

            if (parsedPixiv) {
              res.json({
                pageUrl: rawUrl,
                pageTitle: `${parsedPixiv.viewer.title} — ${parsedPixiv.viewer.author}`,
                frameBlocked: true,
                images: parsedPixiv.images,
                siteViewer: parsedPixiv.viewer,
              });
              return;
            }
          }
        } catch {
          // Fall back to generic HTML extraction below
        }
      }

      if (
        directPixivTarget?.kind === 'discovery' ||
        directPixivTarget?.kind === 'home' ||
        directPixivTarget?.kind === 'illustrations' ||
        directPixivTarget?.kind === 'manga' ||
        directPixivTarget?.kind === 'search' ||
        directPixivTarget?.kind === 'bookmarks'
      ) {
        try {
          const pageNum = getPixivPageNumber(rawUrl);
          const bookmarkOffset = (pageNum - 1) * 48;
          const apiEndpoint =
            directPixivTarget.kind === 'discovery'
              ? `https://www.pixiv.net/ajax/illust/discovery?mode=${directPixivTarget.mode}&limit=36&lang=en`
              : directPixivTarget.kind === 'illustrations'
                ? `https://www.pixiv.net/ranking.php?mode=daily&content=illust&p=${pageNum}&format=json`
                : directPixivTarget.kind === 'manga'
                  ? `https://www.pixiv.net/ranking.php?mode=daily&content=manga&p=${pageNum}&format=json`
                  : directPixivTarget.kind === 'search'
                    ? `https://www.pixiv.net/ajax/search/artworks/${encodeURIComponent(directPixivTarget.query)}?word=${encodeURIComponent(directPixivTarget.query)}&order=date_d&mode=all&p=${pageNum}&s_mode=s_tag&type=all&lang=en`
                    : directPixivTarget.kind === 'bookmarks'
                      ? `https://www.pixiv.net/ajax/user/${encodeURIComponent(directPixivTarget.userId)}/illusts/bookmarks?tag=&offset=${bookmarkOffset}&limit=48&rest=show&lang=en`
                      : `https://www.pixiv.net/ranking.php?mode=daily&p=${pageNum}&format=json`;

          const heading =
            directPixivTarget.kind === 'discovery'
              ? 'Discovery'
              : directPixivTarget.kind === 'illustrations'
                ? 'الرسوم — Illustrations'
                : directPixivTarget.kind === 'manga'
                  ? 'المانجا — Manga'
                  : directPixivTarget.kind === 'search'
                    ? `نتائج البحث: ${directPixivTarget.query}`
                    : directPixivTarget.kind === 'bookmarks'
                      ? 'الإشارات المرجعية المحفوظة — Pixiv Bookmarks'
                      : 'الصفحة الرئيسية — Pixiv';

          const feedRes = await fetchWithSsrfRedirects(
            apiEndpoint,
            'application/json',
            {
              includeReferer: true,
              customReferer: 'https://www.pixiv.net/',
              timeoutMs: 8000,
            },
          );

          if (feedRes.response.ok) {
            const payload = await feedRes.response.json().catch(() => null);
            const parsedFeed = parsePixivFeedData({
              section: directPixivTarget.kind,
              heading,
              searchQuery:
                directPixivTarget.kind === 'search'
                  ? directPixivTarget.query
                  : undefined,
              payload,
            });

            if (parsedFeed) {
              res.json({
                pageUrl: rawUrl,
                pageTitle: heading,
                frameBlocked: true,
                images: parsedFeed.images,
                siteViewer: parsedFeed.viewer,
              });
              return;
            }

            if (
              directPixivTarget.kind === 'search' ||
              directPixivTarget.kind === 'bookmarks'
            ) {
              res.json({
                pageUrl: rawUrl,
                pageTitle: heading,
                frameBlocked: true,
                images: [],
                siteViewer: {
                  kind: 'pixiv-feed',
                  section: directPixivTarget.kind,
                  heading,
                  searchQuery:
                    directPixivTarget.kind === 'search'
                      ? directPixivTarget.query
                      : undefined,
                  items: [],
                },
              });
              return;
            }
          }
        } catch {
          // Fall back to generic HTML extraction below
        }
      }

      const { response, finalUrl } = await fetchWithSsrfRedirects(
        rawUrl,
        'text/html,application/xhtml+xml,image/*;q=0.8,*/*;q=0.5',
      );

      if (!response.ok) {
        res.status(400).json({
          error: `تعذر فتح الصفحة لفحص الصور (رمز ${response.status}).`,
        });
        return;
      }

      const frameBlocked = isResponseFrameBlocked(response.headers);
      const contentType = (response.headers.get('content-type') ?? '')
        .split(';')[0]
        .trim()
        .toLowerCase();

      if (ALLOWED_IMAGE_MIME_TYPES.has(contentType)) {
        res.json({
          pageUrl: finalUrl,
          pageTitle: 'صورة مباشرة',
          frameBlocked: false,
          images: [{ id: 'img-1', url: finalUrl, alt: 'صورة مباشرة' }],
        });
        return;
      }

      if (!contentType.includes('html') && !contentType.includes('xml')) {
        res.json({
          pageUrl: finalUrl,
          pageTitle: '',
          frameBlocked,
          images: [],
        });
        return;
      }

      const buffer = await readStreamWithLimit(response.body, MAX_HTML_BYTES);
      const html = buffer.toString('utf-8');
      const pageTitle = extractPageTitle(html);

      const pixivTarget =
        parsePixivPageTarget(finalUrl) ?? parsePixivPageTarget(rawUrl);

      if (pixivTarget?.kind === 'login') {
        res.json({
          pageUrl: finalUrl,
          pageTitle: 'تسجيل الدخول إلى Pixiv',
          frameBlocked: true,
          images: [],
          siteViewer: { kind: 'pixiv-login' },
        });
        return;
      }

      if (pixivTarget?.kind === 'artwork') {
        try {
          const [illustRes, pagesRes] = await Promise.all([
            fetchWithSsrfRedirects(
              `https://www.pixiv.net/ajax/illust/${pixivTarget.artworkId}`,
              'application/json',
              { includeReferer: true, customReferer: finalUrl, timeoutMs: 8000 },
            ),
            fetchWithSsrfRedirects(
              `https://www.pixiv.net/ajax/illust/${pixivTarget.artworkId}/pages`,
              'application/json',
              { includeReferer: true, customReferer: finalUrl, timeoutMs: 8000 },
            ),
          ]);

          if (illustRes.response.ok && pagesRes.response.ok) {
            const [illustPayload, pagesPayload] = await Promise.all([
              illustRes.response.json().catch(() => null),
              pagesRes.response.json().catch(() => null),
            ]);

            const parsedPixiv = parsePixivArtworkData({
              artworkId: pixivTarget.artworkId,
              illustPayload,
              pagesPayload,
              includeAllQualities,
              ogImageUrl: includeAllQualities
                ? extractMetaOgImage(html, finalUrl)
                : null,
            });

            if (parsedPixiv) {
              res.json({
                pageUrl: finalUrl,
                pageTitle: `${parsedPixiv.viewer.title} — ${parsedPixiv.viewer.author}`,
                frameBlocked,
                images: parsedPixiv.images,
                siteViewer: parsedPixiv.viewer,
              });
              return;
            }
          }
        } catch {
          // Fall back to generic HTML extraction below
        }
      }

      if (
        pixivTarget?.kind === 'discovery' ||
        pixivTarget?.kind === 'home' ||
        pixivTarget?.kind === 'illustrations' ||
        pixivTarget?.kind === 'manga' ||
        pixivTarget?.kind === 'search'
      ) {
        try {
          const apiEndpoint =
            pixivTarget.kind === 'discovery'
              ? `https://www.pixiv.net/ajax/illust/discovery?mode=${pixivTarget.mode}&limit=36&lang=en`
              : pixivTarget.kind === 'illustrations'
                ? 'https://www.pixiv.net/ranking.php?mode=daily&content=illust&format=json'
                : pixivTarget.kind === 'manga'
                  ? 'https://www.pixiv.net/ranking.php?mode=daily&content=manga&format=json'
                  : pixivTarget.kind === 'search'
                    ? `https://www.pixiv.net/ajax/search/artworks/${encodeURIComponent(pixivTarget.query)}?word=${encodeURIComponent(pixivTarget.query)}&order=date_d&mode=all&p=1&s_mode=s_tag&type=all&lang=en`
                    : 'https://www.pixiv.net/ranking.php?mode=daily&format=json';

          const heading =
            pixivTarget.kind === 'discovery'
              ? 'Discovery'
              : pixivTarget.kind === 'illustrations'
                ? 'الرسوم — Illustrations'
                : pixivTarget.kind === 'manga'
                  ? 'المانجا — Manga'
                  : pixivTarget.kind === 'search'
                    ? `نتائج البحث: ${pixivTarget.query}`
                    : 'الصفحة الرئيسية — Pixiv';

          const feedRes = await fetchWithSsrfRedirects(
            apiEndpoint,
            'application/json',
            {
              includeReferer: true,
              customReferer: 'https://www.pixiv.net/',
              timeoutMs: 8000,
            },
          );

          if (feedRes.response.ok) {
            const payload = await feedRes.response.json().catch(() => null);
            const parsedFeed = parsePixivFeedData({
              section: pixivTarget.kind,
              heading,
              searchQuery:
                pixivTarget.kind === 'search' ? pixivTarget.query : undefined,
              payload,
            });

            if (parsedFeed) {
              res.json({
                pageUrl: finalUrl,
                pageTitle: heading,
                frameBlocked: true,
                images: parsedFeed.images,
                siteViewer: parsedFeed.viewer,
              });
              return;
            }
          }
        } catch {
          // Fall back to generic HTML extraction below
        }
      }

      const images = extractImagesFromHtml(
        html,
        finalUrl,
        includeAllQualities ? 120 : 60,
        { includeAllQualities },
      );

      res.json({
        pageUrl: finalUrl,
        pageTitle,
        frameBlocked,
        images,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'تعذر فحص الصور في هذا الموقع.';
      res.status(400).json({ error: message });
    }
  });

  // Batch lightweight metadata probe (true pixel dimensions, file size, and MIME/magic format)
  app.post('/api/images-metadata', express.json({ limit: '32kb' }), async (req, res) => {
    const rawUrls = Array.isArray(req.body?.urls) ? req.body.urls : [];
    const customReferer = sanitizeOptionalReferer(req.body?.referer);
    const urls: string[] = rawUrls
      .filter((u: unknown): u is string => typeof u === 'string' && u.trim().length > 0)
      .slice(0, 36);

    const metadata: Record<
      string,
      { width?: number; height?: number; sizeBytes?: number; format?: string }
    > = {};

    await Promise.all(
      urls.map((imageUrl: string) =>
        withMetaProbeSlot(async () => {
          try {
            let { response } = await fetchWithSsrfRedirects(
              imageUrl,
              'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
              {
                method: 'GET',
                includeReferer: true,
                customReferer,
                timeoutMs: 4500,
                extraHeaders: { Range: 'bytes=0-98303' },
              },
            );

            if (response.status === 405 || response.status === 416) {
              response = (
                await fetchWithSsrfRedirects(
                  imageUrl,
                  'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
                  {
                    method: 'HEAD',
                    includeReferer: true,
                    customReferer,
                    timeoutMs: 2500,
                  },
                )
              ).response;
            }

            if (!response.ok) return;

            const rawType = (response.headers.get('content-type') ?? '')
              .split(';')[0]
              .trim()
              .toLowerCase();
            const isPartial = response.status === 206;
            const rangeTotal = isPartial
              ? parseTotalBytesFromContentRange(response.headers.get('content-range'))
              : undefined;
            const lenHeader = Number(response.headers.get('content-length') ?? 0);

            const entry: {
              width?: number;
              height?: number;
              sizeBytes?: number;
              format?: string;
            } = {};

            if (rangeTotal && rangeTotal > 0) {
              entry.sizeBytes = rangeTotal;
            } else if (
              !isPartial &&
              Number.isFinite(lenHeader) &&
              lenHeader > 0
            ) {
              entry.sizeBytes = lenHeader;
            }

            if (ALLOWED_IMAGE_MIME_TYPES.has(rawType)) {
              entry.format = inferImageFormatFromMime(rawType);
            }

            if (response.body) {
              const headerInfo = await readImageProbePrefix(response.body, 98304);
              if (headerInfo.width && headerInfo.height) {
                entry.width = headerInfo.width;
                entry.height = headerInfo.height;
              }
              if (
                (!entry.format || entry.format === 'other') &&
                headerInfo.format
              ) {
                entry.format = headerInfo.format;
              }
              if (!entry.sizeBytes && headerInfo.completeLength) {
                entry.sizeBytes = headerInfo.completeLength;
              }
            }

            if (
              entry.width ||
              entry.height ||
              entry.sizeBytes ||
              entry.format
            ) {
              metadata[imageUrl] = entry;
            }
          } catch {
            // Skip failed probes gracefully
          }
        }),
      ),
    );

    res.json({ metadata });
  });

  // Fetch remote image safely for preview & download
  app.get('/api/fetch-image', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const customReferer = sanitizeOptionalReferer(req.query.referer);
    if (!rawUrl) {
      res.status(400).json({ error: 'يرجى تحديد رابط الصورة.' });
      return;
    }

    try {
      const { response } = await withImageFetchSlot(async () => {
        const first = await fetchWithSsrfRedirects(
          rawUrl,
          'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
          { includeReferer: true, customReferer },
        );
        if (first.response.status === 429) {
          await new Promise((r) => setTimeout(r, 500));
          return fetchWithSsrfRedirects(
            rawUrl,
            'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
            { includeReferer: true, customReferer },
          );
        }
        return first;
      });

      if (!response.ok) {
        res
          .status(400)
          .json({ error: `تعذر جلب الصورة (رمز ${response.status}).` });
        return;
      }

      const rawType = (response.headers.get('content-type') ?? '')
        .split(';')[0]
        .trim()
        .toLowerCase();

      if (!ALLOWED_IMAGE_MIME_TYPES.has(rawType)) {
        res.status(400).json({ error: 'الملف ليس صورة صالحة.' });
        return;
      }

      const contentLength = Number(response.headers.get('content-length') ?? 0);
      if (contentLength > MAX_IMAGE_BYTES) {
        res.status(400).json({ error: 'حجم الصورة يتجاوز الحد المسموح.' });
        return;
      }

      const buffer = await readStreamWithLimit(response.body, MAX_IMAGE_BYTES);
      const safeType = rawType === 'image/jpg' ? 'image/jpeg' : rawType;

      res.setHeader('Content-Type', safeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, max-age=300');
      if (req.query.download === '1') {
        const rawName =
          typeof req.query.filename === 'string' ? req.query.filename : 'image';
        const cleanName =
          rawName.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 64) || 'image';
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${cleanName}"`,
        );
      }
      res.send(buffer);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'تعذر تحميل الصورة.';
      res.status(400).json({ error: message });
    }
  });

  // Check whether server-side ImgBB API key is configured (never exposes the key)
  app.get('/api/imgbb/status', (_req, res) => {
    res.json({
      configured: Boolean(process.env.IMGBB_API_KEY?.trim()),
    });
  });

  // Upload local or remote image to ImgBB via server-side API key
  app.post(
    '/api/imgbb/upload',
    express.json({ limit: '22mb' }),
    async (req, res) => {
      const apiKey = process.env.IMGBB_API_KEY?.trim();
      if (!apiKey) {
        res.status(503).json({
          error:
            'مفتاح IMGBB_API_KEY غير مُعد في إعدادات الخادم (Secrets). أضف المفتاح لتفعيل الرفع إلى ImgBB.',
        });
        return;
      }

      try {
        const expiration = validateImgbbExpiration(req.body?.expiration);
        const requestedTitle = sanitizeImgbbName(
          req.body?.title ?? req.body?.name,
        );
        const albumId = sanitizeImgbbAlbumId(req.body?.albumId);
        const name = requestedTitle;
        const rawImageUrl =
          typeof req.body?.imageUrl === 'string'
            ? req.body.imageUrl.trim()
            : '';
        const rawBase64 =
          typeof req.body?.imageBase64 === 'string'
            ? req.body.imageBase64.trim()
            : '';
        const customReferer = sanitizeOptionalReferer(req.body?.referer);

        if (!rawImageUrl && !rawBase64) {
          res.status(400).json({ error: 'يرجى تحديد صورة أو رابط صورة للرفع.' });
          return;
        }

        const form = new FormData();
        form.append('key', apiKey);
        if (expiration !== undefined) {
          form.append('expiration', String(expiration));
        }
        if (name) {
          form.append('name', name);
        }

        if (rawImageUrl) {
          const { response } = await withImageFetchSlot(() =>
            fetchWithSsrfRedirects(
              rawImageUrl,
              'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
              { includeReferer: true, customReferer, timeoutMs: 12000 },
            ),
          );

          if (!response.ok) {
            res.status(400).json({
              error: `تعذر جلب الصورة المصدر للرفع (رمز ${response.status}).`,
            });
            return;
          }

          const rawType = (response.headers.get('content-type') ?? '')
            .split(';')[0]
            .trim()
            .toLowerCase();

          if (!ALLOWED_IMAGE_MIME_TYPES.has(rawType)) {
            res.status(400).json({ error: 'الملف المختار ليس صورة صالحة.' });
            return;
          }

          const buffer = await readStreamWithLimit(
            response.body,
            MAX_IMAGE_BYTES,
          );
          const safeMime = rawType === 'image/jpg' ? 'image/jpeg' : rawType;
          const ext = inferImageFormatFromMime(safeMime);
          const safeBytes = new Uint8Array(buffer.byteLength);
          safeBytes.set(buffer);
          const blob = new Blob([safeBytes.buffer], { type: safeMime });
          form.append('image', blob, `${name ?? 'image'}.${ext}`);
        } else {
          const { base64, mimeType } = stripBase64DataUrlPrefix(rawBase64);
          if (mimeType && !ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
            res.status(400).json({ error: 'صيغة الصورة غير مدعومة.' });
            return;
          }
          if (!/^[A-Za-z0-9+/=]+$/.test(base64) || base64.length < 8) {
            res.status(400).json({ error: 'بيانات الصورة غير صالحة.' });
            return;
          }
          const estimatedBytes = Math.floor((base64.length * 3) / 4);
          if (estimatedBytes > MAX_IMAGE_BYTES) {
            res
              .status(400)
              .json({ error: 'حجم الصورة يتجاوز الحد المسموح (15 MB).' });
            return;
          }
          form.append('image', base64);
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000);
        try {
          const upstream = await fetch('https://api.imgbb.com/1/upload', {
            method: 'POST',
            body: form,
            signal: controller.signal,
          });
          const payload = (await upstream.json().catch(() => null)) as unknown;
          if (!upstream.ok) {
            const msg =
              (payload as { error?: { message?: string } } | null)?.error
                ?.message ?? `تعذر الرفع إلى ImgBB (رمز ${upstream.status}).`;
            res.status(400).json({ error: msg });
            return;
          }

          const parsed = parseImgbbApiResponse(payload);
          const finalResult = {
            ...parsed,
            title: requestedTitle ?? parsed.title,
            originalTitle: parsed.title,
            albumId,
            uploadedAt: Date.now(),
          };
          res.json({ result: finalResult });
        } finally {
          clearTimeout(timeoutId);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'تعذر رفع الصورة إلى ImgBB.';
        res.status(400).json({ error: message });
      }
    },
  );

  // Check saved bookmark URLs (including Pixiv artwork API) to detect deleted or private entries
  app.post(
    '/api/ai/check-bookmarks-health',
    express.json({ limit: '256kb' }),
    async (req, res) => {
      const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
      if (rawItems.length === 0) {
        res.status(400).json({ error: 'لا توجد عناصر لفحصها.' });
        return;
      }

      const checked = await Promise.all(
        rawItems.slice(0, 24).map(async (raw: unknown) => {
          const item = (raw && typeof raw === 'object' ? raw : {}) as {
            id?: string;
            title?: string;
            url?: string;
            thumbUrl?: string;
            isBookmarkable?: boolean;
          };
          const id = typeof item.id === 'string' ? item.id : '';
          const url = typeof item.url === 'string' ? item.url.trim() : '';
          const title = typeof item.title === 'string' ? item.title : '';

          const ruleCheck = isPixivDeletedOrPrivateEntry({
            id: id || url,
            title,
            thumbUrl: item.thumbUrl ?? (url.includes('pixiv.net') ? 'https://i.pximg.net/ok' : url),
            isBookmarkable: item.isBookmarkable,
          });
          if (ruleCheck.isDeletedOrPrivate) {
            return {
              id,
              url,
              isDeletedOrPrivate: true,
              reason: ruleCheck.reason,
            };
          }

          if (!url) {
            return {
              id,
              url,
              isDeletedOrPrivate: true,
              reason: 'الرابط غير صالح',
            };
          }

          try {
            const pixivId = parsePixivArtworkId(url);
            if (pixivId) {
              const illustRes = await fetchWithSsrfRedirects(
                `https://www.pixiv.net/ajax/illust/${pixivId}`,
                'application/json',
                { includeReferer: true, customReferer: 'https://www.pixiv.net/', timeoutMs: 6500 },
              );
              if (illustRes.response.status === 404 || illustRes.response.status === 403) {
                return {
                  id,
                  url,
                  isDeletedOrPrivate: true,
                  reason: `العمل محذوف أو خاص على Pixiv (رمز ${illustRes.response.status})`,
                };
              }
              const payload = (await illustRes.response.json().catch(() => null)) as {
                error?: boolean;
                message?: string;
                body?: { isBookmarkable?: boolean };
              } | null;
              if (payload?.error || payload?.body?.isBookmarkable === false) {
                return {
                  id,
                  url,
                  isDeletedOrPrivate: true,
                  reason: payload?.message || 'العمل محذوف أو غير متاح من المؤلف',
                };
              }
              return { id, url, isDeletedOrPrivate: false, reason: 'العمل متاح' };
            }

            const headRes = await fetchWithSsrfRedirects(url, 'text/html,*/*;q=0.8', {
              method: 'HEAD',
              timeoutMs: 6000,
            });
            const isDead = headRes.response.status === 404 || headRes.response.status === 410;
            return {
              id,
              url,
              isDeletedOrPrivate: isDead,
              reason: isDead ? `الصفحة محذوفة (${headRes.response.status})` : 'الرابط يعمل',
            };
          } catch {
            return { id, url, isDeletedOrPrivate: false, reason: 'تعذر التحقق حالياً' };
          }
        }),
      );

      res.json({ results: checked });
    },
  );

  // Gemini AI analysis of Pixiv bookmark cards or uploaded bookmark grid screenshot
  app.post(
    '/api/ai/analyze-bookmarks',
    express.json({ limit: '12mb' }),
    async (req, res) => {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        res.status(503).json({
          error:
            'مفتاح GEMINI_API_KEY غير مُعد في إعدادات الخادم (Secrets) لتشغيل تحليل الذكاء الاصطناعي.',
        });
        return;
      }

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const rawItems = Array.isArray(req.body?.items) ? req.body.items.slice(0, 48) : [];
        const rawScreenshot =
          typeof req.body?.screenshotBase64 === 'string'
            ? req.body.screenshotBase64.trim()
            : '';

        if (rawItems.length === 0 && !rawScreenshot) {
          res.status(400).json({ error: 'يرجى إرسال قائمة عناصر أو لقطة شاشة للتحليل.' });
          return;
        }

        const parts: Array<
          { text: string } | { inlineData: { mimeType: string; data: string } }
        > = [];

        if (rawScreenshot) {
          const { base64, mimeType } = stripBase64DataUrlPrefix(rawScreenshot);
          const safeMime =
            mimeType && ALLOWED_IMAGE_MIME_TYPES.has(mimeType)
              ? mimeType
              : 'image/jpeg';
          parts.push({
            inlineData: {
              mimeType: safeMime,
              data: base64,
            },
          });
        }

        const promptText =
          'أنت محلل ذكي لتنظيف المفضلة في Pixiv. مهمتك التمييز بدقة بين الأعمال الصالحة والأعمال المحذوفة أو الخاصة ("削除済み もしくは 非公開" أو "Deleted or private" أو علامة "?" أو بطاقة بدون صورة أو isBookmarkable=false). لا تضع أبداً علامة حذف على أعمال صالحة (بما فيها R-18 التي تحتوي على صورة فنية حقيقية). أجب بـ JSON مطابق للمخطط المطلوب فقط.';

        parts.push({
          text:
            rawItems.length > 0
              ? `${promptText}\n\nالعناصر:\n${JSON.stringify(rawItems)}`
              : `${promptText}\n\nافحص لقطة شاشة صفحة المفضلة واحسب عدد البطاقات المحذوفة/الخاصة التي تحمل علامة القلب لإزالتها تلقائياً.`,
        });

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summaryAr: {
                  type: Type.STRING,
                  description: 'ملخص موجز بالعربية لنتائج الفحص.',
                },
                detectedDeletedCount: {
                  type: Type.INTEGER,
                  description: 'العدد الإجمالي للبطاقات المحذوفة أو الخاصة.',
                },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      isDeletedOrPrivate: { type: Type.BOOLEAN },
                      reasonAr: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim()) as {
          summaryAr?: string;
          detectedDeletedCount?: number;
          items?: Array<{
            id?: string;
            isDeletedOrPrivate?: boolean;
            reasonAr?: string;
          }>;
        };

        res.json({
          summaryAr: parsed.summaryAr ?? 'تم إكمال الفحص الذكي.',
          detectedDeletedCount:
            typeof parsed.detectedDeletedCount === 'number'
              ? parsed.detectedDeletedCount
              : (parsed.items ?? []).filter((i) => i.isDeletedOrPrivate).length,
          items: parsed.items ?? [],
        });
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'تعذر إتمام تحليل الذكاء الاصطناعي حالياً.';
        res.status(502).json({ error: message });
      }
    },
  );

  // Server-side Gemini Vision endpoint: analyzes a group of images and generates accurate English-only tags
  app.post(
    '/api/ai/generate-image-tags',
    express.json({ limit: '16mb' }),
    async (req, res) => {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        res.status(503).json({
          error:
            'مفتاح GEMINI_API_KEY غير مُعد في إعدادات الخادم (Secrets) لتشغيل تحليل الصور بالذكاء الاصطناعي.',
        });
        return;
      }

      const rawUrls = Array.isArray(req.body?.imageUrls)
        ? req.body.imageUrls.filter((u: unknown): u is string => typeof u === 'string')
        : [];
      const rawUploads = Array.isArray(req.body?.imagesBase64)
        ? req.body.imagesBase64.slice(0, 6)
        : [];
      const customReferer = sanitizeOptionalReferer(req.body?.referer);
      const folderTitle =
        typeof req.body?.folderTitle === 'string'
          ? req.body.folderTitle.trim().slice(0, 120)
          : '';
      const requestedMaxTags = Number(req.body?.maxTags);
      const maxTags = Number.isFinite(requestedMaxTags)
        ? Math.max(5, Math.min(24, Math.floor(requestedMaxTags)))
        : 16;

      const sampledUrls = selectRepresentativeImageUrls(rawUrls, 4);
      if (sampledUrls.length === 0 && rawUploads.length === 0) {
        res.status(400).json({
          error: 'يرجى توفير صورة واحدة على الأقل (روابط أو ملفات صور) لتحليلها وتوليد الوسوم.',
        });
        return;
      }

      const MAX_VISION_IMAGE_BYTES = 6 * 1024 * 1024;
      const imageBlocks: Array<{
        type: 'image';
        mime_type: string;
        data: string;
      }> = [];

      // 1) Ingest any uploaded base64 images first (validated MIME + size cap)
      for (const item of rawUploads) {
        if (imageBlocks.length >= 4) break;
        if (!item || typeof item !== 'object') continue;
        const entry = item as { mimeType?: unknown; data?: unknown };
        if (typeof entry.data !== 'string' || !entry.data.trim()) continue;
        const stripped = stripBase64DataUrlPrefix(entry.data.trim());
        const normalizedMime = normalizeVisionMimeType(
          typeof entry.mimeType === 'string' ? entry.mimeType : stripped.mimeType,
        );
        if (!normalizedMime) continue;
        const approxBytes = Math.floor((stripped.base64.length * 3) / 4);
        if (approxBytes <= 0 || approxBytes > MAX_VISION_IMAGE_BYTES) continue;
        imageBlocks.push({
          type: 'image',
          mime_type: normalizedMime,
          data: stripped.base64,
        });
      }

      // 2) Fetch representative remote image URLs using SSRF-protected fetcher
      const remainingSlots = Math.max(0, 4 - imageBlocks.length);
      if (remainingSlots > 0 && sampledUrls.length > 0) {
        const fetchedResults = await Promise.all(
          sampledUrls.slice(0, remainingSlots).map(async (imgUrl) => {
            try {
              return await withImageFetchSlot(async () => {
                const fetched = await fetchWithSsrfRedirects(
                  imgUrl,
                  'image/jpeg,image/png,image/webp,image/gif,*/*;q=0.5',
                  {
                    includeReferer: true,
                    customReferer,
                    timeoutMs: 12000,
                  },
                );
                if (!fetched.response.ok || !fetched.response.body) {
                  return null;
                }
                const headerMime = normalizeVisionMimeType(
                  fetched.response.headers.get('content-type'),
                );
                const extMatch = new URL(fetched.finalUrl).pathname.match(
                  /\.(jpe?g|png|webp|gif)$/i,
                );
                const fallbackMime = extMatch
                  ? normalizeVisionMimeType(
                      `image/${extMatch[1].toLowerCase() === 'jpg' ? 'jpeg' : extMatch[1].toLowerCase()}`,
                    )
                  : null;
                const safeMime = headerMime ?? fallbackMime;
                if (!safeMime) {
                  return null;
                }
                const buf = await readStreamWithLimit(
                  fetched.response.body,
                  MAX_VISION_IMAGE_BYTES,
                );
                if (!buf || buf.length === 0) {
                  return null;
                }
                return {
                  type: 'image' as const,
                  mime_type: safeMime,
                  data: buf.toString('base64'),
                };
              });
            } catch {
              return null;
            }
          }),
        );

        for (const block of fetchedResults) {
          if (block) imageBlocks.push(block);
        }
      }

      if (imageBlocks.length === 0) {
        res.status(400).json({
          error:
            'تعذر تحميل صور صالحة من المجموعة لتحليلها بصرياً. تأكد من أن الصور متاحة بصيغة JPG أو PNG أو WebP.',
        });
        return;
      }

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const systemInstruction =
          'You are an accurate visual image-group tagging expert. ' +
          'Analyze all provided images together and produce objective, searchable, English-only tags matching the exact visual contents of the image set. ' +
          'Rules: ' +
          '1) Output strictly lowercase English ASCII tags (1 to 3 words each, e.g. "anime illustration", "long black hair", "beach volleyball", "sunglasses", "ocean view", "blue sky"). ' +
          '2) NEVER output Arabic, Japanese, Chinese, Korean, emojis, or leading hashtags (#). ' +
          '3) Cover concrete visual attributes shared or prominent across the set: art style, character/series if recognizable, appearance, outfit/clothing, accessories, pose/action, setting/background, lighting, and dominant colors. ' +
          '4) Avoid generic filler words like "image", "photo", "picture", "artwork", or "file". ' +
          '5) Return strictly valid JSON matching the required schema.';

        const userPrompt =
          `Analyze these ${imageBlocks.length} image(s) from the same collection` +
          (folderTitle ? ` (collection title hint: "${folderTitle}")` : '') +
          ` and generate between 8 and ${maxTags} accurate, descriptive English-only tags that match what is visually shown in the images.`;

        const visionModel = 'gemini-3.5-flash-lite';
        const runVisionInteraction = async () =>
          ai.interactions.create({
            model: visionModel,
            store: false,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: 'minimal',
            },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  tags: {
                    type: 'array',
                    items: { type: 'string' },
                    description:
                      'Accurate lowercase English-only visual tags matching the image group.',
                  },
                },
                required: ['tags'],
              },
            },
            input: [
              ...imageBlocks,
              {
                type: 'text',
                text: userPrompt,
              },
            ],
          });

        let interaction;
        try {
          interaction = await runVisionInteraction();
        } catch (firstErr) {
          const errText = firstErr instanceof Error ? firstErr.message : '';
          const isTransient = /\b(429|500|502|503|504|UNAVAILABLE|DEADLINE)\b/i.test(
            errText,
          );
          if (!isTransient) throw firstErr;
          await new Promise((resolve) => setTimeout(resolve, 900));
          interaction = await runVisionInteraction();
        }

        const rawOutput = interaction.output_text ?? '';
        const englishTags = parseVisionTagsJsonResponse(rawOutput, maxTags);

        if (englishTags.length === 0) {
          res.status(502).json({
            error:
              'لم يتمكن النموذج من استخراج وسوم إنجليزية مطابقة لهذه الصور حالياً. حاول مرة أخرى.',
          });
          return;
        }

        res.json({
          tags: englishTags,
          analyzedCount: imageBlocks.length,
          totalRequested: sampledUrls.length + rawUploads.length,
          model: visionModel,
        });
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'تعذر تحليل الصور وتوليد الوسوم عبر الذكاء الاصطناعي حالياً.';
        res.status(502).json({ error: message });
      }
    },
  );

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (!transformed) {
          next();
          return;
        }
        const safeCode = transformed.code
          .replace('const socket = options.createConnection();', 'return;')
          .replace(
            'ws.send(JSON.stringify(data));',
            'ws?.send(JSON.stringify(data));',
          );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(safeCode);
      } catch {
        next();
      }
    });

    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
