import type {
  CustomFilenameConfig,
  DetectedImageFormat,
  DownloadFormat,
  DuplicateQualityPreference,
  ExtractedImageItem,
  FilenameRuleMode,
  GallerySortDirection,
  GallerySortKey,
  ImageDimensionFilter,
  ImageFormatFilter,
  ImageRuntimeMetadata,
  ImageSizeFilter,
  ImageSortOption,
} from '../types/gallery.ts';

export function inferImageFormatFromMime(mimeType: string): DetectedImageFormat {
  const clean = mimeType.split(';')[0].trim().toLowerCase();
  if (clean === 'image/jpeg' || clean === 'image/jpg') return 'jpg';
  if (clean === 'image/png') return 'png';
  if (clean === 'image/webp') return 'webp';
  if (clean === 'image/gif') return 'gif';
  if (clean === 'image/avif') return 'avif';
  return 'other';
}

export function inferImageFormatFromUrl(rawUrl: string): DetectedImageFormat {
  try {
    const parsed = new URL(rawUrl);
    const path = parsed.pathname.toLowerCase();
    if (/\.(jpe?g)$/.test(path)) return 'jpg';
    if (/\.png$/.test(path)) return 'png';
    if (/\.webp$/.test(path)) return 'webp';
    if (/\.gif$/.test(path)) return 'gif';
    if (/\.avif$/.test(path)) return 'avif';
    const formatParam = parsed.searchParams.get('format')?.toLowerCase();
    if (formatParam === 'jpg' || formatParam === 'jpeg') return 'jpg';
    if (formatParam === 'png') return 'png';
    if (formatParam === 'webp') return 'webp';
    if (formatParam === 'gif') return 'gif';
    if (formatParam === 'avif') return 'avif';
    return 'other';
  } catch {
    return 'other';
  }
}

export function formatBytesLabel(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatTypeLabel(format: DetectedImageFormat): string {
  switch (format) {
    case 'jpg':
      return 'JPG';
    case 'png':
      return 'PNG';
    case 'webp':
      return 'WebP';
    case 'gif':
      return 'GIF';
    case 'avif':
      return 'AVIF';
    default:
      return 'IMG';
  }
}

export function getEffectiveMetadata(
  item: ExtractedImageItem,
  metaMap: Record<string, ImageRuntimeMetadata>,
): ImageRuntimeMetadata {
  const runtime = metaMap[item.id];
  return {
    width: runtime?.width ?? item.initialWidth,
    height: runtime?.height ?? item.initialHeight,
    sizeBytes: runtime?.sizeBytes,
    format:
      runtime?.format && runtime.format !== 'other'
        ? runtime.format
        : inferImageFormatFromUrl(item.url),
  };
}

const AD_OR_ICON_URL_PATTERN =
  /(doubleclick|googlesyndication|adservice|adsystem|banner|adsense|sponsor|tracking|pixel|beacon|spacer|favicon|sprite|emoji|avatar_icon|badge_|logo_small|static\/js|bundle)/i;

export function isLikelyAdIconOrBanner(
  item: ExtractedImageItem,
  meta: ImageRuntimeMetadata,
): boolean {
  const url = item.url.toLowerCase();
  if (AD_OR_ICON_URL_PATTERN.test(url)) {
    return true;
  }
  const altLower = (item.alt || '').toLowerCase();
  if (/(advertisement|sponsored|tracker|pixel|favicon|شعار|أيقونة)/i.test(altLower)) {
    return true;
  }
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  if (w > 0 && h > 0) {
    if (w < 72 && h < 72) return true;
    if (meta.sizeBytes !== undefined && meta.sizeBytes > 0 && meta.sizeBytes < 2200 && Math.max(w, h) < 140) {
      return true;
    }
    const aspect = Math.max(w / h, h / w);
    if (aspect > 5.5 && Math.min(w, h) <= 130) {
      return true;
    }
  }
  return false;
}

export interface UrlTokenChip {
  token: string;
  count: number;
}

export function extractUrlTokenChips(
  images: ExtractedImageItem[],
  maxTokens = 18,
): UrlTokenChip[] {
  const counts = new Map<string, Set<string>>();
  for (const img of images) {
    try {
      const parsed = new URL(img.url);
      const host = parsed.hostname.toLowerCase();
      if (host) {
        if (!counts.has(host)) counts.set(host, new Set());
        counts.get(host)!.add(img.id);
      }
      const segments = parsed.pathname
        .split('/')
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length <= 42);
      for (const seg of segments) {
        if (!counts.has(seg)) counts.set(seg, new Set());
        counts.get(seg)!.add(img.id);
      }
    } catch {
      // ignore invalid url
    }
  }
  return Array.from(counts.entries())
    .map(([token, ids]) => ({ token, count: ids.size }))
    .filter((entry) => entry.count >= 2 || images.length <= 4)
    .sort((a, b) => b.count - a.count || a.token.localeCompare(b.token))
    .slice(0, maxTokens);
}

export function imageMatchesUrlToken(rawUrl: string, token: string): boolean {
  if (!token || token === 'all') return true;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.toLowerCase() === token.toLowerCase()) return true;
    const segments = parsed.pathname.split('/').filter(Boolean);
    return segments.some((s) => s === token);
  } catch {
    return rawUrl.includes(token);
  }
}

export interface ImageFilterCriteria {
  formatFilter: ImageFormatFilter;
  dimensionFilter: ImageDimensionFilter;
  sizeFilter: ImageSizeFilter;
  sortBy: ImageSortOption;
}

export function filterAndSortExtractedImages(
  images: ExtractedImageItem[],
  metaMap: Record<string, ImageRuntimeMetadata>,
  criteria: ImageFilterCriteria,
): ExtractedImageItem[] {
  const filtered = images.filter((item) => {
    const meta = getEffectiveMetadata(item, metaMap);

    if (criteria.formatFilter !== 'all' && meta.format !== criteria.formatFilter) {
      return false;
    }

    if (criteria.dimensionFilter !== 'all') {
      const maxDim = Math.max(meta.width ?? 0, meta.height ?? 0);
      if (maxDim === 0) return false;
      if (criteria.dimensionFilter === 'large' && maxDim < 800) return false;
      if (criteria.dimensionFilter === 'medium' && (maxDim < 300 || maxDim >= 800)) {
        return false;
      }
      if (criteria.dimensionFilter === 'small' && maxDim >= 300) return false;
    }

    if (criteria.sizeFilter !== 'all') {
      if (!meta.sizeBytes || meta.sizeBytes <= 0) return false;
      const threshold = 100 * 1024;
      if (criteria.sizeFilter === 'large' && meta.sizeBytes < threshold) {
        return false;
      }
      if (criteria.sizeFilter === 'small' && meta.sizeBytes >= threshold) {
        return false;
      }
    }

    return true;
  });

  if (criteria.sortBy === 'default') {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    const metaA = getEffectiveMetadata(a, metaMap);
    const metaB = getEffectiveMetadata(b, metaMap);

    if (criteria.sortBy === 'dimensions-desc') {
      const areaA = (metaA.width ?? 0) * (metaA.height ?? 0);
      const areaB = (metaB.width ?? 0) * (metaB.height ?? 0);
      return areaB - areaA;
    }

    if (criteria.sortBy === 'dimensions-asc') {
      const areaA = (metaA.width ?? Number.MAX_SAFE_INTEGER) * (metaA.height ?? 1);
      const areaB = (metaB.width ?? Number.MAX_SAFE_INTEGER) * (metaB.height ?? 1);
      return areaA - areaB;
    }

    if (criteria.sortBy === 'size-desc') {
      return (metaB.sizeBytes ?? -1) - (metaA.sizeBytes ?? -1);
    }

    if (criteria.sortBy === 'size-asc') {
      const sizeA = metaA.sizeBytes ?? Number.MAX_SAFE_INTEGER;
      const sizeB = metaB.sizeBytes ?? Number.MAX_SAFE_INTEGER;
      return sizeA - sizeB;
    }

    if (criteria.sortBy === 'format') {
      return metaA.format.localeCompare(metaB.format);
    }

    return 0;
  });
}

const IGNORED_VARIANT_QUERY_KEYS = new Set([
  'w',
  'width',
  'h',
  'height',
  'q',
  'quality',
  'size',
  's',
  'dpr',
  'fit',
  'auto',
  'fm',
  'format',
  'name',
  'resize',
  'crop',
  'scale',
  'zoom',
  'v',
  'ver',
  'version',
  't',
  'ts',
  'cb',
  '_r',
  'token',
  'sig',
  'expires',
]);

const VARIANT_PATH_BUCKETS = new Set([
  'thumb',
  'thumbs',
  'thumbnail',
  'thumbnails',
  'small',
  'medium',
  'large',
  'original',
  'orig',
  'full',
  'preview',
  'master',
  'img-original',
  'img-master',
  'custom-thumb',
]);

export function getImageDuplicateGroupKey(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  try {
    let parsed = new URL(trimmed);

    // Unwrap Next.js or proxy image wrapper URLs
    const wrappedUrl =
      (parsed.pathname.includes('_next/image') ||
        parsed.pathname.includes('proxy-image')) &&
      parsed.searchParams.get('url');
    if (wrappedUrl && /^https?:\/\//i.test(wrappedUrl)) {
      try {
        parsed = new URL(wrappedUrl);
      } catch {
        // keep outer parsed URL
      }
    }

    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = parsed.pathname;

    // 1. Pixiv artwork pages & social preview cards
    if (host.endsWith('pximg.net') || host.endsWith('pixiv.net')) {
      const pixivPageMatch = pathname.match(
        /\/(\d{5,})_p(\d+)(?:_[a-z0-9]+)?(?:\.[a-z0-9]{2,5})?$/i,
      );
      if (pixivPageMatch) {
        return `pixiv:${pixivPageMatch[1]}_p${pixivPageMatch[2]}`;
      }
      const pixivSingleMatch = pathname.match(
        /\/(\d{5,})_(?:ugoira\d+|master\d+|square\d+|custom\d+)(?:\.[a-z0-9]{2,5})?$/i,
      );
      if (pixivSingleMatch) {
        return `pixiv:${pixivSingleMatch[1]}_p0`;
      }
      const illustIdParam = parsed.searchParams.get('illust_id');
      if (illustIdParam && /^\d{5,}$/.test(illustIdParam)) {
        return `pixiv:${illustIdParam}_p0`;
      }
    }

    // 2. General websites & CDNs: strip resize segments, extensions, and dimension suffixes
    const rawSegments = pathname.split('/').filter(Boolean);
    const cleanedSegments: string[] = [];

    for (let i = 0; i < rawSegments.length; i++) {
      const seg = rawSegments[i];
      const lowerSeg = seg.toLowerCase();
      const isLast = i === rawSegments.length - 1;

      if (!isLast) {
        // Skip Pixiv/CDN resize path buckets like /c/540x540_70/, /w_800,q_auto/, /resize/, /thumb/
        if (lowerSeg === 'c' || lowerSeg === 'resize' || lowerSeg === 'fit-in') {
          continue;
        }
        if (/^\d{2,4}x\d{2,4}(?:_[a-z0-9]+)*$/i.test(lowerSeg)) {
          continue;
        }
        if (/^(?:[whcq]_\d+|f_auto|q_auto)(?:,[a-z0-9_]+)*$/i.test(lowerSeg)) {
          continue;
        }
        if (VARIANT_PATH_BUCKETS.has(lowerSeg)) {
          continue;
        }
        cleanedSegments.push(lowerSeg);
      } else {
        let stem = lowerSeg.replace(/\.(?:jpe?g|png|webp|avif|gif|bmp)$/i, '');
        let prev = '';
        while (stem && stem !== prev) {
          prev = stem;
          stem = stem
            .replace(/[-_]\d{2,4}x\d{2,4}(?:_[a-z0-9]+)?$/i, '')
            .replace(
              /[-_](?:thumb|thumbnail|small|sm|medium|med|md|large|lg|xl|xxl|orig|original|full|hd|sd|scaled|preview|mini|tiny|master\d+|square\d+|custom\d+|\d{2,4}w|\d{2,4}h|\d{2,4}p|@[234]x)$/i,
              '',
            );
        }
        cleanedSegments.push(stem || lowerSeg);
      }
    }

    const identityParams: string[] = [];
    parsed.searchParams.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (!IGNORED_VARIANT_QUERY_KEYS.has(lowerKey)) {
        identityParams.push(`${lowerKey}=${value.toLowerCase()}`);
      }
    });
    identityParams.sort();

    const queryPart = identityParams.length > 0 ? `?${identityParams.join('&')}` : '';
    return `${host}/${cleanedSegments.join('/')}${queryPart}`;
  } catch {
    return trimmed.toLowerCase();
  }
}

export function inferUrlQualityTier(rawUrl: string): number {
  const lower = rawUrl.toLowerCase();
  if (
    /img-original|[?&]name=orig\b|[-_](?:orig|original|full)(?:\.|[-_]|$)|\/original\//.test(
      lower,
    )
  ) {
    return 4;
  }
  if (/img-master|master1200|[?&]name=large\b|[-_](?:large|scaled|hd)(?:\.|$)/.test(lower)) {
    return 3;
  }
  if (
    /\/c\/(?:1\d{2}|2[0-9]{2})x|[?&]name=thumb\b|[-_](?:mini|tiny|micro)(?:\.|$)/.test(
      lower,
    )
  ) {
    return 0;
  }
  if (
    /\/c\/\d{3,4}x|embed\.pixiv\.net|[?&]name=small\b|[-_](?:small|thumb|thumbnail|preview|square\d+)(?:\.|$)/.test(
      lower,
    )
  ) {
    return 1;
  }
  return 2;
}

function compareQualityCandidates(
  a: ExtractedImageItem,
  b: ExtractedImageItem,
  metaMap: Record<string, ImageRuntimeMetadata>,
  mode: DuplicateQualityPreference,
): number {
  const metaA = getEffectiveMetadata(a, metaMap);
  const metaB = getEffectiveMetadata(b, metaMap);
  const areaA =
    metaA.width && metaA.height && metaA.width > 0 && metaA.height > 0
      ? metaA.width * metaA.height
      : 0;
  const areaB =
    metaB.width && metaB.height && metaB.width > 0 && metaB.height > 0
      ? metaB.width * metaB.height
      : 0;
  const bytesA = metaA.sizeBytes && metaA.sizeBytes > 0 ? metaA.sizeBytes : 0;
  const bytesB = metaB.sizeBytes && metaB.sizeBytes > 0 ? metaB.sizeBytes : 0;
  const tierA = inferUrlQualityTier(a.url);
  const tierB = inferUrlQualityTier(b.url);

  if (mode === 'best') {
    if (areaA !== areaB) return areaB - areaA;
    if (bytesA !== bytesB) return bytesB - bytesA;
    return tierB - tierA;
  }

  // 'lowest': prefer smallest known positive resolution, then smallest known positive byte size, then lowest URL tier
  const effAreaA = areaA > 0 ? areaA : Number.MAX_SAFE_INTEGER;
  const effAreaB = areaB > 0 ? areaB : Number.MAX_SAFE_INTEGER;
  if (effAreaA !== effAreaB) return effAreaA - effAreaB;

  const effBytesA = bytesA > 0 ? bytesA : Number.MAX_SAFE_INTEGER;
  const effBytesB = bytesB > 0 ? bytesB : Number.MAX_SAFE_INTEGER;
  if (effBytesA !== effBytesB) return effBytesA - effBytesB;

  return tierA - tierB;
}

export function deduplicateGalleryImages(
  images: ExtractedImageItem[],
  metaMap: Record<string, ImageRuntimeMetadata>,
  qualityMode: DuplicateQualityPreference = 'best',
): {
  items: ExtractedImageItem[];
  removedCount: number;
} {
  const groups = new Map<string, ExtractedImageItem[]>();
  const groupOrder: string[] = [];

  for (const item of images) {
    const key = getImageDuplicateGroupKey(item.url) || item.id;
    let bucket = groups.get(key);
    if (!bucket) {
      bucket = [];
      groups.set(key, bucket);
      groupOrder.push(key);
    }
    bucket.push(item);
  }

  const winners: ExtractedImageItem[] = [];
  for (const key of groupOrder) {
    const bucket = groups.get(key)!;
    if (bucket.length === 1) {
      winners.push(bucket[0]);
      continue;
    }
    let best = bucket[0];
    for (let i = 1; i < bucket.length; i++) {
      if (compareQualityCandidates(bucket[i], best, metaMap, qualityMode) < 0) {
        best = bucket[i];
      }
    }
    winners.push(best);
  }

  return {
    items: winners,
    removedCount: Math.max(0, images.length - winners.length),
  };
}

export interface AdvancedGalleryFilterCriteria {
  hideAdsAndIcons: boolean;
  removeDuplicates?: boolean;
  duplicateQuality?: DuplicateQualityPreference;
  selectedFormats: DetectedImageFormat[];
  minWidth: number;
  minHeight: number;
  urlToken: string;
  sortKey: GallerySortKey;
  sortDirection: GallerySortDirection;
}

export const DEFAULT_ADVANCED_FILTER_CRITERIA: AdvancedGalleryFilterCriteria = {
  hideAdsAndIcons: true,
  removeDuplicates: false,
  duplicateQuality: 'best',
  selectedFormats: [],
  minWidth: 200,
  minHeight: 200,
  urlToken: 'all',
  sortKey: 'order2',
  sortDirection: 'asc',
};

export function getGallerySortLabelAr(key: GallerySortKey): string {
  switch (key) {
    case 'order1':
      return 'حسب ترتيب العرض 1';
    case 'order2':
      return 'حسب ترتيب العرض 2';
    case 'area':
      return 'حسب الحجم';
    case 'bytes':
      return 'حسب حجم البيانات';
    case 'url':
      return 'حسب الرابط';
    case 'format':
      return 'حسب نوع الصورة';
    case 'width':
      return 'حسب العرض';
    case 'height':
      return 'حسب الارتفاع';
  }
}

export function filterAndSortAdvancedGalleryImages(
  images: ExtractedImageItem[],
  metaMap: Record<string, ImageRuntimeMetadata>,
  criteria: AdvancedGalleryFilterCriteria,
): {
  items: ExtractedImageItem[];
  hiddenAdsCount: number;
  duplicateCount: number;
  formatCounts: Record<'jpg' | 'png' | 'webp' | 'avif' | 'gif', number>;
} {
  let hiddenAdsCount = 0;
  const formatCounts: Record<'jpg' | 'png' | 'webp' | 'avif' | 'gif', number> = {
    jpg: 0,
    png: 0,
    webp: 0,
    avif: 0,
    gif: 0,
  };

  const indexMap = new Map<string, number>();
  images.forEach((img, i) => indexMap.set(img.id, i));

  const afterAdsAndMin = images.filter((item) => {
    const meta = getEffectiveMetadata(item, metaMap);
    if (isLikelyAdIconOrBanner(item, meta)) {
      hiddenAdsCount += 1;
      if (criteria.hideAdsAndIcons) return false;
    }

    if (criteria.minWidth > 0 && meta.width && meta.width < criteria.minWidth) {
      return false;
    }
    if (criteria.minHeight > 0 && meta.height && meta.height < criteria.minHeight) {
      return false;
    }
    if (!imageMatchesUrlToken(item.url, criteria.urlToken)) {
      return false;
    }
    return true;
  });

  for (const item of afterAdsAndMin) {
    const fmt = getEffectiveMetadata(item, metaMap).format;
    if (fmt in formatCounts) {
      formatCounts[fmt as keyof typeof formatCounts] += 1;
    }
  }

  const afterFormat =
    criteria.selectedFormats.length === 0
      ? afterAdsAndMin
      : afterAdsAndMin.filter((item) => {
          const fmt = getEffectiveMetadata(item, metaMap).format;
          return criteria.selectedFormats.includes(fmt);
        });

  const qualityMode: DuplicateQualityPreference = criteria.duplicateQuality ?? 'best';
  const dedupeResult = deduplicateGalleryImages(afterFormat, metaMap, qualityMode);
  const duplicateCount = dedupeResult.removedCount;
  const afterDedupe = criteria.removeDuplicates ? dedupeResult.items : afterFormat;

  const dirFactor = criteria.sortDirection === 'asc' ? 1 : -1;

  const sorted = [...afterDedupe].sort((a, b) => {
    const metaA = getEffectiveMetadata(a, metaMap);
    const metaB = getEffectiveMetadata(b, metaMap);
    const idxA = indexMap.get(a.id) ?? 0;
    const idxB = indexMap.get(b.id) ?? 0;

    let cmp = 0;
    switch (criteria.sortKey) {
      case 'order1':
        cmp = idxA - idxB;
        break;
      case 'order2': {
        const wA = metaA.width ?? 0;
        const hA = metaA.height ?? 0;
        const wB = metaB.width ?? 0;
        const hB = metaB.height ?? 0;
        const scoreA = wA * hA > 0 ? wA * hA : -idxA;
        const scoreB = wB * hB > 0 ? wB * hB : -idxB;
        cmp = scoreB - scoreA;
        if (cmp === 0) cmp = idxA - idxB;
        break;
      }
      case 'area':
        cmp = (metaA.width ?? 0) * (metaA.height ?? 0) - (metaB.width ?? 0) * (metaB.height ?? 0);
        break;
      case 'bytes':
        cmp = (metaA.sizeBytes ?? 0) - (metaB.sizeBytes ?? 0);
        break;
      case 'url':
        cmp = a.url.localeCompare(b.url);
        break;
      case 'format':
        cmp = metaA.format.localeCompare(metaB.format);
        break;
      case 'width':
        cmp = (metaA.width ?? 0) - (metaB.width ?? 0);
        break;
      case 'height':
        cmp = (metaA.height ?? 0) - (metaB.height ?? 0);
        break;
    }
    if (cmp === 0) cmp = idxA - idxB;
    return cmp * dirFactor;
  });

  return {
    items: sorted,
    hiddenAdsCount,
    duplicateCount,
    formatCounts,
  };
}

export function sanitizeFilePart(raw: string, maxLen = 48): string {
  const cleaned = raw
    .trim()
    .replace(/[^\p{L}\p{N}\-_.\s]+/gu, '')
    .replace(/\s+/g, '_')
    .replace(/^[_\-.]+|[_\-.]+$/g, '');
  return cleaned.slice(0, maxLen) || 'image';
}

export function extractOriginalFilenameBase(rawUrl: string, fallback = 'image'): string {
  try {
    const parsed = new URL(rawUrl);
    const lastSeg = parsed.pathname.split('/').filter(Boolean).pop() ?? '';
    const withoutExt = lastSeg.replace(/\.[a-z0-9]{2,5}$/i, '');
    return sanitizeFilePart(withoutExt || fallback, 64);
  } catch {
    return sanitizeFilePart(fallback, 64);
  }
}

export function formatImageOutputExtension(
  outputFormat: DownloadFormat,
  fallbackExt = 'jpg',
): string {
  if (outputFormat === 'original') return fallbackExt.replace(/^\./, '') || 'jpg';
  if (outputFormat === 'jpeg') return 'jpg';
  return outputFormat;
}

export function buildFormattedDownloadFilename(options: {
  image: ExtractedImageItem;
  index: number;
  pageUrl: string;
  pageTitle?: string;
  filenameMode: FilenameRuleMode;
  customConfig: CustomFilenameConfig;
  templatePattern: string;
  outputFormat: DownloadFormat;
  detectedExt?: string;
  now?: Date;
}): string {
  const ext = formatImageOutputExtension(
    options.outputFormat,
    options.detectedExt ||
      (() => {
        const fmt = inferImageFormatFromUrl(options.image.url);
        return fmt === 'other' ? 'jpg' : fmt;
      })(),
  );

  const now = options.now ?? new Date();
  const y = now.getFullYear().toString();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const dateCompact = `${y}${m}${d}`;
  const fullStamp = `${dateCompact}${hh}${mm}${ss}`;

  let siteHost = 'site';
  try {
    siteHost = new URL(options.pageUrl).hostname || 'site';
  } catch {
    siteHost = 'site';
  }

  const oneBasedNum = (options.customConfig.startIndex || 0) + options.index + 1;
  const paddedNum = options.customConfig.zeroPad
    ? String(oneBasedNum).padStart(3, '0')
    : String(oneBasedNum);

  let base = '';
  switch (options.filenameMode) {
    case 'default':
      base = `${fullStamp}${options.index + 1}`;
      break;
    case 'original':
      base = extractOriginalFilenameBase(
        options.image.url,
        options.image.alt || `image_${options.index + 1}`,
      );
      break;
    case 'custom': {
      const prefix = sanitizeFilePart(options.customConfig.prefix || 'prefix', 40);
      base = `${prefix}${paddedNum}`;
      break;
    }
    case 'template': {
      const pattern = (options.templatePattern || '{site}_{date}_{n}').trim();
      const origBase = extractOriginalFilenameBase(options.image.url, 'img');
      const titlePart = sanitizeFilePart(options.pageTitle || siteHost, 36);
      const rendered = pattern
        .replace(/\{site\}/gi, siteHost)
        .replace(/\{date\}/gi, dateCompact)
        .replace(/\{time\}/gi, `${hh}${mm}${ss}`)
        .replace(/\{n\}/gi, paddedNum)
        .replace(/\{num\}/gi, paddedNum)
        .replace(/\{orig\}/gi, origBase)
        .replace(/\{title\}/gi, titlePart);
      base = sanitizeFilePart(rendered, 80);
      break;
    }
  }

  return `${base}.${ext}`;
}
