import type { DownloadFormat, GoogleMode } from '../types/gallery.ts';

export type ResolvedNavigation =
  | { kind: 'website'; url: string }
  | { kind: 'google'; url: string };

export function looksLikeWebsiteUrl(rawInput: string): boolean {
  const trimmed = rawInput.trim();
  if (!trimmed || /\s/.test(trimmed)) {
    return false;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return Boolean(parsed.hostname && parsed.hostname.includes('.'));
    } catch {
      return false;
    }
  }
  // Domain pattern like wikipedia.org or example.com/path
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}([/:?#].*)?$/i.test(trimmed);
}

export function normalizeWebsiteUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function resolveInputToTarget(
  rawInput: string,
  mode: GoogleMode,
): ResolvedNavigation {
  const trimmed = rawInput.trim();
  if (looksLikeWebsiteUrl(trimmed)) {
    const normalized = normalizeWebsiteUrl(trimmed);
    if (normalized) {
      return { kind: 'website', url: normalized };
    }
  }
  return { kind: 'google', url: buildGoogleEmbedUrl(trimmed, mode) };
}

export function buildGoogleEmbedUrl(query: string, mode: GoogleMode): string {
  const trimmed = query.trim();
  if (!trimmed) {
    return mode === 'images'
      ? 'https://www.google.com/search?igu=1&tbm=isch&q=%D8%B5%D9%88%D8%B1'
      : 'https://www.google.com/webhp?igu=1';
  }
  const encoded = encodeURIComponent(trimmed);
  if (mode === 'images') {
    return `https://www.google.com/search?igu=1&tbm=isch&q=${encoded}`;
  }
  return `https://www.google.com/search?igu=1&q=${encoded}`;
}

export function buildGoogleExternalUrl(query: string, mode: GoogleMode): string {
  const trimmed = query.trim();
  if (looksLikeWebsiteUrl(trimmed)) {
    const normalized = normalizeWebsiteUrl(trimmed);
    if (normalized) return normalized;
  }
  if (!trimmed) {
    return mode === 'images'
      ? 'https://www.google.com/imghp'
      : 'https://www.google.com';
  }
  const encoded = encodeURIComponent(trimmed);
  if (mode === 'images') {
    return `https://www.google.com/search?tbm=isch&q=${encoded}`;
  }
  return `https://www.google.com/search?q=${encoded}`;
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.trim().toLowerCase();
  if (!normalized) return true;

  const withoutZone = normalized.split('%')[0];
  if (withoutZone.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(withoutZone.slice(7));
  }

  if (withoutZone.includes(':')) {
    if (
      withoutZone === '::' ||
      withoutZone === '::1' ||
      withoutZone.startsWith('fe80:') ||
      withoutZone.startsWith('fc') ||
      withoutZone.startsWith('fd') ||
      withoutZone.startsWith('ff')
    ) {
      return true;
    }
    return false;
  }

  const parts = withoutZone.split('.');
  if (parts.length !== 4) return true;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }

  const [a, b] = nums;
  if (a === 0) return true;
  if (a === 10) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 192 && b === 0 && nums[2] === 2) return true;
  if (a >= 224) return true;

  return false;
}

export function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase();
  if (!lower) return true;
  return (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  );
}

export function buildDownloadFilename(
  label: string,
  format: DownloadFormat,
  fallbackExt = 'jpg',
): string {
  const sanitized = label
    .trim()
    .replace(/[^\p{L}\p{N}\-_ ]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const baseName = sanitized || 'site-image';
  const ext =
    format === 'original'
      ? fallbackExt
      : format === 'jpeg'
        ? 'jpg'
        : format;
  return `${baseName}.${ext}`;
}
