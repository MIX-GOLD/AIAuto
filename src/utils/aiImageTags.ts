/**
 * Pure utilities for AI Vision English-only image-group tagging.
 * Decoupled from Express and React so all selection, parsing, and English-only
 * sanitization logic can be deterministically unit-tested.
 */

export type VisionTagApplyMode = 'replace' | 'merge';

const GENERIC_FILLER_TAGS = new Set([
  'image',
  'images',
  'photo',
  'photos',
  'picture',
  'pictures',
  'pic',
  'pics',
  'file',
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'img',
  'artwork',
  'artworks',
  'untitled',
  'null',
  'none',
  'unknown',
]);

/**
 * Selects up to `maxCount` evenly-spaced valid HTTP(S) image URLs from a group
 * so the AI Vision model sees representative frames across the entire set
 * (first, middle, and end) while keeping latency and payload bounded.
 */
export function selectRepresentativeImageUrls(
  urls: readonly string[],
  maxCount = 6,
): string[] {
  const limit = Math.max(1, Math.min(8, Math.floor(maxCount) || 6));
  const seen = new Set<string>();
  const valid: string[] = [];

  for (const raw of urls) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
      const normalized = parsed.toString();
      if (seen.has(normalized)) continue;
      seen.add(normalized);
      valid.push(normalized);
    } catch {
      continue;
    }
  }

  if (valid.length <= limit) return valid;
  if (limit === 1) return [valid[0]];

  const sampled: string[] = [];
  const pickedIndices = new Set<number>();
  for (let i = 0; i < limit; i++) {
    const idx = Math.round((i * (valid.length - 1)) / (limit - 1));
    if (!pickedIndices.has(idx)) {
      pickedIndices.add(idx);
      sampled.push(valid[idx]);
    }
  }
  return sampled;
}

/**
 * Sanitizes a single candidate tag so it is strictly English ASCII,
 * lowercase, free of leading `#` or non-English scripts (Arabic, Japanese, etc.),
 * and concise enough for accurate tag search & album descriptions.
 */
export function sanitizeSingleEnglishTag(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;

  // Reject immediately if it contains any non-ASCII letters (Arabic, CJK, Cyrillic, etc.)
  const trimmed = raw
    .trim()
    .replace(/^[#＃]+/u, '')
    .trim();

  if (!trimmed) return null;
  if (/[^\x20-\x7E]/.test(trimmed)) return null;

  // Normalize punctuation: underscores/slashes become spaces, strip symbols except letters, digits, spaces, hyphens
  const cleaned = trimmed
    .toLowerCase()
    .replace(/[_/]+/g, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-{2,}/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^[\s-]+|[\s-]+$/g, '')
    .trim();

  if (cleaned.length < 2 || cleaned.length > 40) return null;
  // Must contain at least one English letter (reject pure numbers like "2026" or "123")
  if (!/[a-z]/.test(cleaned)) return null;
  // Limit tag to at most 4 words so it stays a crisp searchable tag rather than a sentence
  if (cleaned.split(' ').length > 4) return null;
  if (GENERIC_FILLER_TAGS.has(cleaned)) return null;

  return cleaned;
}

/**
 * Strictly filters and deduplicates an array of raw tags to English-only tags.
 */
export function sanitizeEnglishVisionTags(
  rawTags: unknown,
  maxTags = 18,
): string[] {
  const cap = Math.max(1, Math.min(30, Math.floor(maxTags) || 18));
  const source: unknown[] = Array.isArray(rawTags)
    ? rawTags
    : typeof rawTags === 'string'
      ? rawTags.split(/[\n,;|]+/)
      : [];

  const result: string[] = [];
  const seen = new Set<string>();

  for (const item of source) {
    const clean = sanitizeSingleEnglishTag(item);
    if (!clean) continue;
    const key = clean.replace(/[\s-]+/g, ' ');
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= cap) break;
  }

  return result;
}

/**
 * Safely parses Gemini JSON output (`{"tags":[...]}` or `[...]` or markdown-fenced JSON)
 * and enforces strict English-only sanitization.
 */
export function parseVisionTagsJsonResponse(
  rawText: string,
  maxTags = 18,
): string[] {
  if (typeof rawText !== 'string' || !rawText.trim()) return [];

  let text = rawText.trim();
  const fenceMatch = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }

  try {
    const parsed: unknown = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return sanitizeEnglishVisionTags(parsed, maxTags);
    }
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as { tags?: unknown; englishTags?: unknown };
      if (Array.isArray(obj.tags)) {
        return sanitizeEnglishVisionTags(obj.tags, maxTags);
      }
      if (Array.isArray(obj.englishTags)) {
        return sanitizeEnglishVisionTags(obj.englishTags, maxTags);
      }
    }
  } catch {
    // Attempt extracting a JSON object substring if surrounding prose leaked
    const startObj = text.indexOf('{');
    const endObj = text.lastIndexOf('}');
    if (startObj !== -1 && endObj > startObj) {
      try {
        const sliced = JSON.parse(text.slice(startObj, endObj + 1)) as {
          tags?: unknown;
        };
        if (Array.isArray(sliced?.tags)) {
          return sanitizeEnglishVisionTags(sliced.tags, maxTags);
        }
      } catch {
        // Fall through
      }
    }
  }

  return [];
}

/**
 * Applies newly generated English-only vision tags to an existing folder tag list.
 * - 'replace': replaces existing tags with the English-only AI tags.
 * - 'merge': preserves existing tags and appends non-duplicate English AI tags.
 */
export function mergeOrReplaceFolderTags(
  existingTags: readonly string[],
  generatedEnglishTags: readonly string[],
  mode: VisionTagApplyMode = 'replace',
): string[] {
  const cleanGenerated = sanitizeEnglishVisionTags(generatedEnglishTags, 30);
  if (mode === 'replace') {
    return cleanGenerated;
  }

  const out: string[] = [];
  const seen = new Set<string>();
  for (const tag of existingTags) {
    const trimmed = tag.trim().replace(/^#/, '');
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }
  for (const tag of cleanGenerated) {
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
  }
  return out;
}

/**
 * Validates and normalizes an image MIME type for Gemini inline vision inputs.
 */
export function normalizeVisionMimeType(rawMime: string | null | undefined): string | null {
  if (!rawMime || typeof rawMime !== 'string') return null;
  const base = rawMime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (base === 'image/jpg') return 'image/jpeg';
  if (
    base === 'image/jpeg' ||
    base === 'image/png' ||
    base === 'image/webp' ||
    base === 'image/gif'
  ) {
    return base;
  }
  return null;
}

const TITLE_NOISE_WORDS = new Set([
  'pixiv',
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
  'jan',
  'feb',
  'mar',
  'apr',
  'jun',
  'jul',
  'aug',
  'sep',
  'sept',
  'oct',
  'nov',
  'dec',
  'set',
  'vol',
  'part',
  'new',
  'art',
  'pack',
]);

/**
 * Extracts strictly English fallback tags from an album/folder title when
 * AI Vision is unavailable or returns no tags. Strips dates, ordinals, years,
 * and platform suffixes like "- pixiv".
 */
export function extractEnglishFallbackTagsFromTitle(
  rawTitle: string,
  maxTags = 6,
): string[] {
  if (typeof rawTitle !== 'string' || !rawTitle.trim()) return [];
  const stripped = rawTitle
    .replace(/\s*[-–—|]\s*pixiv\s*$/i, '')
    .replace(/\b\d{1,2}(?:st|nd|rd|th)\b,?/gi, ' ')
    .replace(/\b(?:19|20)\d{2}\b/g, ' ')
    .replace(/[\/|,;]+/g, ' , ');

  const candidates: string[] = [];
  for (const segment of stripped.split(',')) {
    const words = segment
      .trim()
      .split(/\s+/)
      .filter((w) => {
        const lower = w.toLowerCase().replace(/[^a-z-]/g, '');
        return lower.length >= 2 && !TITLE_NOISE_WORDS.has(lower);
      });
    if (words.length > 0) {
      candidates.push(words.slice(0, 3).join(' '));
      for (const word of words) {
        if (words.length > 1) candidates.push(word);
      }
    }
  }
  return sanitizeEnglishVisionTags(candidates, maxTags);
}

/**
 * Formats strictly English-only tags as a comma-separated string WITHOUT `#`
 * for ImgBB album descriptions (e.g. "nico robin, skirt, sunglasses, bikini").
 */
export function formatEnglishTagsForImgbbDescription(
  rawTags: readonly string[],
  fallbackTitle = '',
  maxTags = 18,
): string {
  const englishTags = sanitizeEnglishVisionTags(rawTags, maxTags);
  const resolved =
    englishTags.length > 0
      ? englishTags
      : extractEnglishFallbackTagsFromTitle(fallbackTitle, Math.min(6, maxTags));
  return resolved.join(', ');
}

/**
 * Resolves a strictly English ASCII folder/album title from a raw Pixiv title
 * and tag list. When the raw title is Japanese/Arabic/non-English (e.g. "ビキニのナミ"),
 * derives a clean English title from the sanitized English tags (e.g. "nami swimsuit onepiece").
 */
export function resolveEnglishFolderTitle(
  rawTitle: string,
  rawTags: readonly string[] = [],
  artworkId?: string,
): string {
  const fromTitle =
    typeof rawTitle === 'string'
      ? rawTitle
          .replace(/\s*[-–—|]\s*pixiv\s*$/i, '')
          .replace(/[^\x20-\x7E]+/g, ' ')
          .replace(/[_/\\]+/g, ' ')
          .replace(/[^a-zA-Z0-9\s-]+/g, ' ')
          .replace(/\s+/g, ' ')
          .replace(/^[\s-]+|[\s-]+$/g, '')
          .trim()
      : '';

  const alphaOnly = fromTitle.replace(/[^a-zA-Z]/g, '');
  if (alphaOnly.length >= 2) {
    // Strip trailing pure date/year noise while keeping meaningful English words
    const cleanedWords = fromTitle
      .split(' ')
      .filter((w) => {
        const lower = w.toLowerCase();
        if (/^(?:19|20)\d{2}$/.test(lower)) return false;
        if (/^\d{1,2}(?:st|nd|rd|th)$/.test(lower)) return false;
        if (lower === 'pixiv') return false;
        return true;
      })
      .join(' ')
      .trim();
    if (cleanedWords.replace(/[^a-zA-Z]/g, '').length >= 2) {
      return cleanedWords.slice(0, 60).trim();
    }
  }

  const englishTags = sanitizeEnglishVisionTags(rawTags, 3);
  if (englishTags.length > 0) {
    return englishTags.join(' ').slice(0, 60).trim();
  }

  const cleanId =
    typeof artworkId === 'string' ? artworkId.replace(/\D/g, '') : '';
  return cleanId ? `Pixiv ${cleanId}` : 'Pixiv Folder';
}
