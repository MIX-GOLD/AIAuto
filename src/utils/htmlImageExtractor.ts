import type { ExtractedImageItem } from '../types/gallery.ts';

const SKIPPED_EXTENSIONS = /\.(svg|ico)(\?|#|$)/i;
const TRACKER_HINT = /(1x1|pixel|beacon|spacer|transparent\.gif|blank\.gif)/i;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function getAttr(tag: string, attrName: string): string | null {
  const regex = new RegExp(
    `\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    'i',
  );
  const match = tag.match(regex);
  if (!match) return null;
  return decodeHtmlEntities(match[1] ?? match[2] ?? match[3] ?? '');
}

interface SrcsetCandidate {
  url: string;
  widthHint?: number;
  score: number;
}

function parseSrcsetCandidates(srcset: string): SrcsetCandidate[] {
  const rawEntries = srcset
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  const parsed: SrcsetCandidate[] = [];
  for (const candidate of rawEntries) {
    const parts = candidate.split(/\s+/);
    const url = parts[0];
    if (!url) continue;
    const descriptor = parts[1] ?? '';
    let score = 1;
    let widthHint: number | undefined;
    if (descriptor.endsWith('w')) {
      const w = parseInt(descriptor.slice(0, -1), 10);
      if (Number.isFinite(w) && w > 0) {
        score = w;
        widthHint = w;
      }
    } else if (descriptor.endsWith('x')) {
      score = (parseFloat(descriptor.slice(0, -1)) || 1) * 1000;
    }
    parsed.push({ url, widthHint, score });
  }

  return parsed.sort((a, b) => b.score - a.score);
}

function pickBestFromSrcset(srcset: string): string | null {
  const candidates = parseSrcsetCandidates(srcset);
  return candidates[0]?.url ?? null;
}

function normalizeCandidateUrl(raw: string, baseUrl: string): string | null {
  const trimmed = raw.trim();
  if (
    !trimmed ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('#')
  ) {
    return null;
  }

  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    if (SKIPPED_EXTENSIONS.test(resolved.pathname + resolved.search)) {
      return null;
    }
    if (TRACKER_HINT.test(resolved.pathname)) {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

export function extractPageTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match?.[1]) return '';
  return decodeHtmlEntities(match[1].replace(/\s+/g, ' ')).slice(0, 120);
}

export function extractImagesFromHtml(
  html: string,
  baseUrl: string,
  maxImages = 60,
  options?: { includeAllQualities?: boolean },
): ExtractedImageItem[] {
  const includeAllQualities = Boolean(options?.includeAllQualities);
  const effectiveMax = includeAllQualities ? Math.max(maxImages, 120) : maxImages;
  const seen = new Set<string>();
  const results: ExtractedImageItem[] = [];

  const addCandidate = (
    rawUrl: string | null,
    alt: string,
    initialWidth?: number,
    initialHeight?: number,
  ) => {
    if (!rawUrl || results.length >= effectiveMax) return;
    const normalized = normalizeCandidateUrl(rawUrl, baseUrl);
    if (!normalized || seen.has(normalized)) return;
    seen.add(normalized);
    const item: ExtractedImageItem = {
      id: `img-${results.length + 1}`,
      url: normalized,
      alt: alt.trim() || `صورة ${results.length + 1}`,
    };
    if (initialWidth && initialWidth > 4) {
      item.initialWidth = Math.round(initialWidth);
    }
    if (initialHeight && initialHeight > 4) {
      item.initialHeight = Math.round(initialHeight);
    }
    results.push(item);
  };

  // 1. OpenGraph & Twitter card images
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    const prop = (getAttr(tag, 'property') ?? getAttr(tag, 'name') ?? '').toLowerCase();
    if (
      prop === 'og:image' ||
      prop === 'og:image:url' ||
      prop === 'og:image:secure_url' ||
      prop === 'twitter:image'
    ) {
      addCandidate(getAttr(tag, 'content'), 'صورة مميزة من الصفحة');
    }
  }

  // 2. <img> tags (src, data-src, data-original, srcset)
  const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
  for (const tag of imgTags) {
    const widthAttr = Number(getAttr(tag, 'width') ?? 0);
    const heightAttr = Number(getAttr(tag, 'height') ?? 0);
    if ((widthAttr > 0 && widthAttr <= 4) || (heightAttr > 0 && heightAttr <= 4)) {
      continue;
    }

    const alt = getAttr(tag, 'alt') ?? getAttr(tag, 'title') ?? '';
    const srcset = getAttr(tag, 'srcset') ?? getAttr(tag, 'data-srcset');
    const explicitW = Number.isFinite(widthAttr) && widthAttr > 4 ? widthAttr : undefined;
    const explicitH = Number.isFinite(heightAttr) && heightAttr > 4 ? heightAttr : undefined;

    if (includeAllQualities) {
      if (srcset) {
        for (const cand of parseSrcsetCandidates(srcset)) {
          addCandidate(cand.url, alt, cand.widthHint ?? explicitW, explicitH);
        }
      }
      const extraAttrs = [
        getAttr(tag, 'data-original'),
        getAttr(tag, 'data-src'),
        getAttr(tag, 'data-lazy-src'),
        getAttr(tag, 'src'),
      ];
      for (const attrUrl of extraAttrs) {
        addCandidate(attrUrl, alt, explicitW, explicitH);
      }
    } else {
      const bestFromSrcset = srcset ? pickBestFromSrcset(srcset) : null;
      const primaryUrl =
        bestFromSrcset ??
        getAttr(tag, 'data-src') ??
        getAttr(tag, 'data-original') ??
        getAttr(tag, 'data-lazy-src') ??
        getAttr(tag, 'src');

      addCandidate(primaryUrl, alt, explicitW, explicitH);
    }
  }

  // 3. <source srcset="..."> inside <picture>
  const sourceTags = html.match(/<source\b[^>]*>/gi) ?? [];
  for (const tag of sourceTags) {
    const type = (getAttr(tag, 'type') ?? '').toLowerCase();
    if (type && !type.startsWith('image/')) continue;
    const srcset = getAttr(tag, 'srcset') ?? getAttr(tag, 'data-srcset');
    if (srcset) {
      if (includeAllQualities) {
        for (const cand of parseSrcsetCandidates(srcset)) {
          addCandidate(cand.url, '', cand.widthHint);
        }
      } else {
        addCandidate(pickBestFromSrcset(srcset), '');
      }
    }
  }

  // 4. Direct linked full-resolution images inside <a href="...jpg|png|webp|...">
  if (includeAllQualities) {
    const anchorTags = html.match(/<a\b[^>]*>/gi) ?? [];
    for (const tag of anchorTags) {
      const href = getAttr(tag, 'href');
      if (href && /\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i.test(href)) {
        addCandidate(href, '');
      }
    }
  }

  return results;
}
