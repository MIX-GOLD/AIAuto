import type {
  ExtractedImageItem,
  PixivArtworkViewerData,
  PixivFeedItem,
  PixivFeedViewerData,
} from '../types/gallery.ts';

import { isPixivDeletedOrPrivateEntry } from './pixivBookmarksCleaner.ts';

export type PixivPageTarget =
  | { kind: 'artwork'; artworkId: string }
  | { kind: 'illustrations' }
  | { kind: 'manga' }
  | { kind: 'discovery'; mode: 'all' | 'safe' }
  | { kind: 'search'; query: string }
  | { kind: 'bookmarks'; userId: string }
  | { kind: 'home' }
  | { kind: 'login' };

export function parsePixivPageTarget(rawUrl: string): PixivPageTarget | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();

    if (host === 'accounts.pixiv.net') {
      return { kind: 'login' };
    }

    if (host !== 'pixiv.net' && host !== 'www.pixiv.net') {
      return null;
    }

    const path = parsed.pathname;

    const artworkMatch = path.match(/^\/(?:[a-z]{2}\/)?artworks\/(\d+)\b/i);
    if (artworkMatch?.[1]) {
      return { kind: 'artwork', artworkId: artworkMatch[1] };
    }

    if (/^\/(?:[a-z]{2}\/)?discovery\b/i.test(path)) {
      const modeParam = parsed.searchParams.get('mode')?.toLowerCase();
      return {
        kind: 'discovery',
        mode: modeParam === 'safe' ? 'safe' : 'all',
      };
    }

    if (/^\/(?:[a-z]{2}\/)?illustration(?:s)?\b/i.test(path)) {
      return { kind: 'illustrations' };
    }

    if (/^\/(?:[a-z]{2}\/)?manga\b/i.test(path)) {
      return { kind: 'manga' };
    }

    const bookmarksMatch = path.match(
      /^\/(?:[a-z]{2}\/)?users\/(\d+)\/bookmarks(?:\/|$)/i,
    );
    if (bookmarksMatch?.[1]) {
      return { kind: 'bookmarks', userId: bookmarksMatch[1] };
    }

    const tagMatch = path.match(/^\/(?:[a-z]{2}\/)?tags\/([^/]+)/i);
    if (tagMatch?.[1]) {
      return {
        kind: 'search',
        query: decodeURIComponent(tagMatch[1]).trim(),
      };
    }

    const wordParam = parsed.searchParams.get('word')?.trim();
    if (wordParam) {
      return { kind: 'search', query: wordParam };
    }

    return { kind: 'home' };
  } catch {
    return null;
  }
}

export function parsePixivArtworkId(rawUrl: string): string | null {
  const target = parsePixivPageTarget(rawUrl);
  return target?.kind === 'artwork' ? target.artworkId : null;
}

function isHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string' || !raw.trim()) return false;
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

interface RawPixivPage {
  urls?: {
    thumb_mini?: string;
    small?: string;
    regular?: string;
    original?: string;
  };
  width?: number;
  height?: number;
}

function scalePixivMaxEdge(
  origWidth: number | undefined,
  origHeight: number | undefined,
  maxEdge: number,
): { width?: number; height?: number } {
  if (!origWidth || !origHeight || origWidth <= 0 || origHeight <= 0) {
    return {};
  }
  const longest = Math.max(origWidth, origHeight);
  if (longest <= maxEdge) {
    return { width: Math.round(origWidth), height: Math.round(origHeight) };
  }
  const scale = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(origWidth * scale)),
    height: Math.max(1, Math.round(origHeight * scale)),
  };
}

export function parsePixivArtworkData(params: {
  artworkId: string;
  illustPayload: unknown;
  pagesPayload: unknown;
  includeAllQualities?: boolean;
  ogImageUrl?: string | null;
}): {
  images: ExtractedImageItem[];
  viewer: PixivArtworkViewerData;
} | null {
  const illustBody = (
    params.illustPayload as { body?: Record<string, unknown> } | null
  )?.body;
  const pagesBody = (params.pagesPayload as { body?: RawPixivPage[] } | null)
    ?.body;

  if (!Array.isArray(pagesBody) || pagesBody.length === 0) {
    return null;
  }

  const rawTitle =
    (typeof illustBody?.illustTitle === 'string' &&
      illustBody.illustTitle.trim()) ||
    (typeof illustBody?.title === 'string' && illustBody.title.trim()) ||
    `Pixiv ${params.artworkId}`;

  const rawAuthor =
    (typeof illustBody?.userName === 'string' && illustBody.userName.trim()) ||
    'Pixiv Artist';

  const rawTagsList = (
    illustBody?.tags as
      | {
          tags?: Array<{
            tag?: string;
            translation?: { en?: string };
          }>;
        }
      | undefined
  )?.tags;
  const tags: string[] = [];
  const seenTagKeys = new Set<string>();
  if (Array.isArray(rawTagsList)) {
    for (const entry of rawTagsList) {
      const candidates = [
        typeof entry?.tag === 'string' ? entry.tag.trim() : '',
        typeof entry?.translation?.en === 'string'
          ? entry.translation.en.trim()
          : '',
      ];
      for (const candidate of candidates) {
        if (!candidate) continue;
        const key = candidate.toLowerCase();
        if (seenTagKeys.has(key)) continue;
        seenTagKeys.add(key);
        tags.push(candidate);
        if (tags.length >= 30) break;
      }
      if (tags.length >= 30) break;
    }
  }

  const totalPages = pagesBody.length;
  const images: ExtractedImageItem[] = [];
  const seenUrls = new Set<string>();

  if (params.includeAllQualities && isHttpUrl(params.ogImageUrl)) {
    const ogUrl = params.ogImageUrl.trim();
    seenUrls.add(ogUrl);
    images.push({
      id: `pixiv-${params.artworkId}-og`,
      url: ogUrl,
      previewUrl: ogUrl,
      requiresProxyPreview: ogUrl.includes('pximg.net') || ogUrl.includes('pixiv.net'),
      alt: `${rawTitle} (OG Preview)`,
    });
  }

  pagesBody.forEach((page, index) => {
    const originalUrl = isHttpUrl(page?.urls?.original) ? page.urls!.original.trim() : null;
    const regularUrl = isHttpUrl(page?.urls?.regular) ? page.urls!.regular.trim() : null;
    const smallUrl = isHttpUrl(page?.urls?.small) ? page.urls!.small.trim() : null;
    const origWidth =
      typeof page?.width === 'number' && page.width > 0
        ? Math.round(page.width)
        : undefined;
    const origHeight =
      typeof page?.height === 'number' && page.height > 0
        ? Math.round(page.height)
        : undefined;
    const pageLabel =
      totalPages > 1 ? `${rawTitle} (${index + 1}/${totalPages})` : rawTitle;

    if (params.includeAllQualities) {
      const variants: Array<{
        suffix: string;
        url: string | null;
        previewUrl: string | null;
        width?: number;
        height?: number;
      }> = [
        {
          suffix: 'orig',
          url: originalUrl,
          previewUrl: regularUrl ?? originalUrl,
          width: origWidth,
          height: origHeight,
        },
        {
          suffix: 'reg',
          url: regularUrl,
          previewUrl: regularUrl,
          ...scalePixivMaxEdge(origWidth, origHeight, 1200),
        },
        {
          suffix: 'small',
          url: smallUrl,
          previewUrl: smallUrl,
          ...scalePixivMaxEdge(origWidth, origHeight, 540),
        },
      ];

      for (const variant of variants) {
        if (!variant.url || seenUrls.has(variant.url)) continue;
        seenUrls.add(variant.url);
        images.push({
          id: `pixiv-${params.artworkId}-p${index}-${variant.suffix}`,
          url: variant.url,
          previewUrl: variant.previewUrl ?? variant.url,
          requiresProxyPreview: true,
          alt: pageLabel,
          initialWidth: variant.width,
          initialHeight: variant.height,
        });
      }
      return;
    }

    const targetUrl = originalUrl ?? regularUrl ?? smallUrl;
    if (!targetUrl) return;

    const previewUrl = regularUrl ?? targetUrl;
    images.push({
      id: `pixiv-${params.artworkId}-p${index}`,
      url: targetUrl,
      previewUrl,
      requiresProxyPreview: true,
      alt: pageLabel,
      initialWidth: origWidth,
      initialHeight: origHeight,
    });
  });

  if (images.length === 0) {
    return null;
  }

  return {
    images,
    viewer: {
      kind: 'pixiv-artwork',
      artworkId: params.artworkId,
      title: rawTitle,
      author: rawAuthor,
      tags,
      totalPages,
    },
  };
}

interface RawPixivAjaxIllust {
  id?: string | number;
  title?: string;
  userName?: string;
  url?: string;
  width?: number;
  height?: number;
  pageCount?: number;
  isBookmarkable?: boolean;
}

interface RawPixivRankingItem {
  illust_id?: string | number;
  title?: string;
  user_name?: string;
  url?: string;
  width?: number;
  height?: number;
  illust_page_count?: string | number;
}

export function parsePixivFeedData(params: {
  section: 'home' | 'illustrations' | 'manga' | 'discovery' | 'search' | 'bookmarks';
  heading: string;
  searchQuery?: string;
  payload: unknown;
}): {
  images: ExtractedImageItem[];
  viewer: PixivFeedViewerData;
} | null {
  const items: PixivFeedItem[] = [];
  const seenIds = new Set<string>();

  const pushItem = (item: PixivFeedItem) => {
    if (seenIds.has(item.id) || items.length >= 48) return;
    seenIds.add(item.id);
    items.push(item);
  };

  if (
    params.section === 'home' ||
    params.section === 'illustrations' ||
    params.section === 'manga'
  ) {
    const contents = (
      params.payload as { contents?: RawPixivRankingItem[] } | null
    )?.contents;
    if (Array.isArray(contents)) {
      for (const entry of contents) {
        const id = entry?.illust_id ? String(entry.illust_id) : '';
        if (!id || !isHttpUrl(entry?.url)) continue;
        pushItem({
          id,
          title: (entry.title ?? '').trim() || `عمل ${id}`,
          author: (entry.user_name ?? '').trim() || 'Pixiv Artist',
          thumbUrl: entry.url,
          artworkUrl: `https://www.pixiv.net/en/artworks/${id}`,
          width:
            typeof entry.width === 'number' && entry.width > 0
              ? Math.round(entry.width)
              : undefined,
          height:
            typeof entry.height === 'number' && entry.height > 0
              ? Math.round(entry.height)
              : undefined,
          pageCount: Math.max(1, Number(entry.illust_page_count ?? 1) || 1),
        });
      }
    }
  } else {
    const body = (params.payload as { body?: Record<string, unknown> } | null)
      ?.body;
    const rawList =
      params.section === 'bookmarks'
        ? (body?.works as RawPixivAjaxIllust[] | undefined)
        : params.section === 'discovery'
          ? (body?.illusts as RawPixivAjaxIllust[] | undefined)
          : ((body?.illustManga as { data?: RawPixivAjaxIllust[] } | undefined)
              ?.data ?? (body?.illusts as RawPixivAjaxIllust[] | undefined));

    if (Array.isArray(rawList)) {
      for (const entry of rawList) {
        const id = entry?.id ? String(entry.id) : '';
        if (!id) continue;
        const classification = isPixivDeletedOrPrivateEntry({
          id,
          title: entry.title,
          thumbUrl: entry.url,
          isBookmarkable: entry.isBookmarkable,
          pageCount: entry.pageCount,
        });
        const isDeletedOrPrivate = classification.isDeletedOrPrivate;
        if (!isDeletedOrPrivate && !isHttpUrl(entry?.url)) continue;
        const thumbUrl = isHttpUrl(entry?.url)
          ? entry.url
          : 'https://s.pximg.net/www/images/limit_unknown_360.png';
        pushItem({
          id,
          title: isDeletedOrPrivate
            ? '削除済み もしくは 非公開'
            : (entry.title ?? '').trim() || `عمل ${id}`,
          author: (entry.userName ?? '').trim() || 'Pixiv Artist',
          thumbUrl,
          artworkUrl: `https://www.pixiv.net/en/artworks/${id}`,
          width:
            typeof entry.width === 'number' && entry.width > 0
              ? Math.round(entry.width)
              : undefined,
          height:
            typeof entry.height === 'number' && entry.height > 0
              ? Math.round(entry.height)
              : undefined,
          pageCount: Math.max(1, Number(entry.pageCount ?? 1) || 1),
          isDeletedOrPrivate,
          isBookmarked: params.section === 'bookmarks',
        });
      }
    }
  }

  if (items.length === 0) {
    return null;
  }

  const images: ExtractedImageItem[] = items
    .filter((item) => !item.isDeletedOrPrivate)
    .map((item) => ({
      id: `pixiv-feed-${item.id}`,
      url: item.thumbUrl,
      previewUrl: item.thumbUrl,
      requiresProxyPreview: true,
      alt: item.title,
      initialWidth: item.width,
      initialHeight: item.height,
    }));

  return {
    images,
    viewer: {
      kind: 'pixiv-feed',
      section: params.section,
      heading: params.heading,
      searchQuery: params.searchQuery,
      items,
    },
  };
}
