import type { ExtractedImageItem } from '../types/gallery';
import { formatEnglishTagsForImgbbDescription } from './aiImageTags';
import { deduplicateGalleryImages } from './imageFilterSort';

export type AiAutoMode = 'clean_deleted' | 'create_folder';

export interface PixivSmartFolderImage {
  id: string;
  url: string;
  previewUrl?: string;
  requiresProxyPreview?: boolean;
  width?: number;
  height?: number;
  alt?: string;
}

export interface PixivSmartFolder {
  id: string;
  title: string;
  safeDirName: string;
  artworkId?: string;
  sourceUrl: string;
  author?: string;
  tags: string[];
  images: PixivSmartFolderImage[];
  createdAt: number;
  updatedAt: number;
}

export const PIXIV_FOLDERS_STORAGE_KEY = 'ofoq_pixiv_folders_v1';
export const AI_AUTO_FOLDER_ENABLED_STORAGE_KEY = 'ofoq_ai_auto_folder_v1';
export const AI_AUTO_MODE_STORAGE_KEY = 'ofoq_ai_auto_mode_v1';
export const AI_AUTO_IMGBB_ALBUM_STORAGE_KEY = 'ofoq_ai_auto_imgbb_album_v1';
export const IMGBB_PROFILE_URL_STORAGE_KEY = 'ofoq_imgbb_profile_url_v1';
export const PIXIV_FOLDERS_MAX_COUNT = 60;
export const PIXIV_FOLDER_MAX_TAGS = 40;
export const PIXIV_FOLDER_MAX_IMAGES = 150;

function sanitizeSafeHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function sanitizePixivFolderTitle(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw
    .trim()
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .slice(0, 100)
    .trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

export function toSafeFolderDirName(title: string): string {
  const cleaned = title
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return cleaned || 'Pixiv_Folder';
}

export function normalizePixivTags(rawTags: unknown): string[] {
  const list: string[] = [];
  if (Array.isArray(rawTags)) {
    for (const item of rawTags) {
      if (typeof item === 'string') list.push(item);
    }
  } else if (typeof rawTags === 'string') {
    for (const part of rawTags.split(/[\n,#،]+/)) {
      list.push(part);
    }
  }

  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    const clean = raw
      .trim()
      .replace(/^#+/, '')
      .replace(/[\r\n\t]+/g, ' ')
      .slice(0, 60)
      .trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= PIXIV_FOLDER_MAX_TAGS) break;
  }
  return out;
}

export function formatPixivTagsText(
  tags: string[],
  style: 'hashtags' | 'comma' | 'lines' = 'hashtags',
): string {
  const clean = normalizePixivTags(tags);
  if (clean.length === 0) return '';
  if (style === 'comma') return clean.join(', ');
  if (style === 'lines') return clean.join('\n');
  return clean.map((t) => `#${t.replace(/\s+/g, '_')}`).join(' ');
}

export function extractBestQualityPostImages(
  images: ExtractedImageItem[],
): PixivSmartFolderImage[] {
  const realImages = images.filter(
    (img) => !img.url.includes('embed.pixiv.net/artwork.php'),
  );
  const pool = realImages.length > 0 ? realImages : images;
  const deduped = deduplicateGalleryImages(pool, {}, 'best');

  const out: PixivSmartFolderImage[] = [];
  const seen = new Set<string>();
  for (const img of deduped.items) {
    const safeUrl = sanitizeSafeHttpUrl(img.url);
    if (!safeUrl || seen.has(safeUrl)) continue;
    seen.add(safeUrl);
    out.push({
      id: img.id,
      url: safeUrl,
      previewUrl: sanitizeSafeHttpUrl(img.previewUrl) ?? safeUrl,
      requiresProxyPreview: Boolean(img.requiresProxyPreview),
      width:
        typeof img.initialWidth === 'number' && img.initialWidth > 0
          ? Math.round(img.initialWidth)
          : undefined,
      height:
        typeof img.initialHeight === 'number' && img.initialHeight > 0
          ? Math.round(img.initialHeight)
          : undefined,
      alt: sanitizePixivFolderTitle(img.alt),
    });
    if (out.length >= PIXIV_FOLDER_MAX_IMAGES) break;
  }
  return out;
}

export interface CreatePixivFolderInput {
  id?: string;
  title: string;
  artworkId?: string;
  sourceUrl: string;
  author?: string;
  tags: string[];
  images: PixivSmartFolderImage[];
}

export function createOrUpdatePixivFolder(
  folders: PixivSmartFolder[],
  input: CreatePixivFolderInput,
  now = Date.now(),
): { folder: PixivSmartFolder; folders: PixivSmartFolder[] } {
  const title = sanitizePixivFolderTitle(input.title);
  if (!title) {
    throw new Error('يرجى إدخال عنوان صالح للمجلد.');
  }
  const sourceUrl = sanitizeSafeHttpUrl(input.sourceUrl) ?? 'https://www.pixiv.net/';
  const cleanTags = normalizePixivTags(input.tags);
  const cleanImages: PixivSmartFolderImage[] = [];
  const seenUrls = new Set<string>();
  for (const img of input.images) {
    const safeUrl = sanitizeSafeHttpUrl(img.url);
    if (!safeUrl || seenUrls.has(safeUrl)) continue;
    seenUrls.add(safeUrl);
    cleanImages.push({
      id: typeof img.id === 'string' && img.id.trim() ? img.id.slice(0, 80) : `img_${cleanImages.length + 1}`,
      url: safeUrl,
      previewUrl: sanitizeSafeHttpUrl(img.previewUrl) ?? safeUrl,
      requiresProxyPreview: Boolean(img.requiresProxyPreview),
      width: typeof img.width === 'number' && img.width > 0 ? Math.round(img.width) : undefined,
      height: typeof img.height === 'number' && img.height > 0 ? Math.round(img.height) : undefined,
      alt: sanitizePixivFolderTitle(img.alt),
    });
    if (cleanImages.length >= PIXIV_FOLDER_MAX_IMAGES) break;
  }

  const existingByArtwork = input.artworkId
    ? folders.find((f) => f.artworkId && f.artworkId === input.artworkId)
    : undefined;
  const existingById = input.id
    ? folders.find((f) => f.id === input.id)
    : undefined;
  const targetExisting = existingById ?? existingByArtwork;

  const folderId =
    targetExisting?.id ??
    (input.id?.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) ||
      `pf_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`);

  const folder: PixivSmartFolder = {
    id: folderId,
    title,
    safeDirName: toSafeFolderDirName(title),
    artworkId: input.artworkId?.trim().slice(0, 32) || targetExisting?.artworkId,
    sourceUrl,
    author: sanitizePixivFolderTitle(input.author) ?? targetExisting?.author,
    tags: cleanTags,
    images: cleanImages,
    createdAt: targetExisting?.createdAt ?? now,
    updatedAt: now,
  };

  const next = [folder, ...folders.filter((f) => f.id !== folder.id)].slice(
    0,
    PIXIV_FOLDERS_MAX_COUNT,
  );
  return { folder, folders: next };
}

export function renamePixivFolder(
  folders: PixivSmartFolder[],
  folderId: string,
  newTitle: string,
  now = Date.now(),
): PixivSmartFolder[] {
  const title = sanitizePixivFolderTitle(newTitle);
  if (!title) {
    throw new Error('لا يمكن ترك عنوان المجلد فارغاً.');
  }
  return folders.map((f) =>
    f.id === folderId
      ? {
          ...f,
          title,
          safeDirName: toSafeFolderDirName(title),
          updatedAt: now,
        }
      : f,
  );
}

export function updatePixivFolderTags(
  folders: PixivSmartFolder[],
  folderId: string,
  nextTags: string[] | string,
  now = Date.now(),
): PixivSmartFolder[] {
  const normalized = normalizePixivTags(nextTags);
  return folders.map((f) =>
    f.id === folderId
      ? {
          ...f,
          tags: normalized,
          updatedAt: now,
        }
      : f,
  );
}

export function deletePixivFolder(
  folders: PixivSmartFolder[],
  folderId: string,
): PixivSmartFolder[] {
  return folders.filter((f) => f.id !== folderId);
}

export function buildPixivFolderTagsTxt(folder: PixivSmartFolder): string {
  const lines = [
    `Title: ${folder.title}`,
    folder.author ? `Author: ${folder.author}` : null,
    `Source: ${folder.sourceUrl}`,
    `Images: ${folder.images.length}`,
    '',
    'Tags:',
    folder.tags.length > 0
      ? folder.tags.map((t) => `#${t}`).join('\n')
      : '(No tags)',
  ].filter((line): line is string => line !== null);
  return lines.join('\n');
}

export function sanitizePixivFolders(input: unknown): PixivSmartFolder[] {
  if (!Array.isArray(input)) return [];
  const results: PixivSmartFolder[] = [];
  const seenIds = new Set<string>();

  for (const item of input) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const id =
      typeof rec.id === 'string'
        ? rec.id.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
        : '';
    const title = sanitizePixivFolderTitle(rec.title);
    if (!id || !title || seenIds.has(id)) continue;
    seenIds.add(id);

    const rawImages = Array.isArray(rec.images) ? rec.images : [];
    const images: PixivSmartFolderImage[] = [];
    const seenUrls = new Set<string>();
    for (const rawImg of rawImages) {
      if (!rawImg || typeof rawImg !== 'object' || Array.isArray(rawImg)) continue;
      const ir = rawImg as Record<string, unknown>;
      const safeUrl = sanitizeSafeHttpUrl(ir.url);
      if (!safeUrl || seenUrls.has(safeUrl)) continue;
      seenUrls.add(safeUrl);
      images.push({
        id:
          typeof ir.id === 'string' && ir.id.trim()
            ? ir.id.slice(0, 80)
            : `img_${images.length + 1}`,
        url: safeUrl,
        previewUrl: sanitizeSafeHttpUrl(ir.previewUrl) ?? safeUrl,
        requiresProxyPreview: Boolean(ir.requiresProxyPreview),
        width:
          typeof ir.width === 'number' && Number.isFinite(ir.width) && ir.width > 0
            ? Math.round(ir.width)
            : undefined,
        height:
          typeof ir.height === 'number' && Number.isFinite(ir.height) && ir.height > 0
            ? Math.round(ir.height)
            : undefined,
        alt: sanitizePixivFolderTitle(ir.alt),
      });
      if (images.length >= PIXIV_FOLDER_MAX_IMAGES) break;
    }

    const createdAt =
      typeof rec.createdAt === 'number' && Number.isFinite(rec.createdAt)
        ? Math.floor(rec.createdAt)
        : Date.now();
    const updatedAt =
      typeof rec.updatedAt === 'number' && Number.isFinite(rec.updatedAt)
        ? Math.floor(rec.updatedAt)
        : createdAt;

    results.push({
      id,
      title,
      safeDirName: toSafeFolderDirName(title),
      artworkId:
        typeof rec.artworkId === 'string' && rec.artworkId.trim()
          ? rec.artworkId.trim().slice(0, 32)
          : undefined,
      sourceUrl: sanitizeSafeHttpUrl(rec.sourceUrl) ?? 'https://www.pixiv.net/',
      author: sanitizePixivFolderTitle(rec.author),
      tags: normalizePixivTags(rec.tags),
      images,
      createdAt,
      updatedAt,
    });
    if (results.length >= PIXIV_FOLDERS_MAX_COUNT) break;
  }

  return results;
}

export function loadPixivFoldersFromStorage(): PixivSmartFolder[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PIXIV_FOLDERS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizePixivFolders(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function savePixivFoldersToStorage(folders: PixivSmartFolder[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PIXIV_FOLDERS_STORAGE_KEY,
      JSON.stringify(sanitizePixivFolders(folders)),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAiAutoFolderEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AI_AUTO_FOLDER_ENABLED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveAiAutoFolderEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      AI_AUTO_FOLDER_ENABLED_STORAGE_KEY,
      enabled ? '1' : '0',
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadAiAutoMode(): AiAutoMode {
  if (typeof window === 'undefined') return 'create_folder';
  try {
    const raw = window.localStorage.getItem(AI_AUTO_MODE_STORAGE_KEY);
    return raw === 'clean_deleted' ? 'clean_deleted' : 'create_folder';
  } catch {
    return 'create_folder';
  }
}

export function saveAiAutoMode(mode: AiAutoMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AI_AUTO_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

export interface PixivFolderFilterOptions {
  query?: string;
  tag?: string | null;
  author?: string | null;
}

export function filterPixivSmartFolders(
  folders: PixivSmartFolder[],
  options: PixivFolderFilterOptions = {},
): PixivSmartFolder[] {
  const normalizedQuery = (options.query ?? '')
    .trim()
    .replace(/^#+/, '')
    .toLowerCase();
  const normalizedTag = (options.tag ?? '')
    .trim()
    .replace(/^#+/, '')
    .toLowerCase();
  const normalizedAuthor = (options.author ?? '').trim().toLowerCase();

  return folders.filter((folder) => {
    if (normalizedAuthor) {
      const folderAuthor = (folder.author ?? '').trim().toLowerCase();
      if (folderAuthor !== normalizedAuthor) return false;
    }

    if (normalizedTag) {
      const hasTag = folder.tags.some(
        (t) => t.trim().toLowerCase() === normalizedTag,
      );
      if (!hasTag) return false;
    }

    if (normalizedQuery) {
      const inTitle = folder.title.toLowerCase().includes(normalizedQuery);
      const inAuthor = (folder.author ?? '')
        .toLowerCase()
        .includes(normalizedQuery);
      const inTags = folder.tags.some((t) =>
        t.toLowerCase().includes(normalizedQuery),
      );
      if (!inTitle && !inAuthor && !inTags) return false;
    }

    return true;
  });
}

export function collectUniqueFolderAuthors(
  folders: PixivSmartFolder[],
): Array<{ author: string; count: number }> {
  const map = new Map<string, { author: string; count: number }>();
  for (const folder of folders) {
    const clean = (folder.author ?? '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    const prev = map.get(key);
    if (prev) {
      prev.count += 1;
    } else {
      map.set(key, { author: clean, count: 1 });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.author.localeCompare(b.author),
  );
}

export function collectUniqueFolderTags(
  folders: PixivSmartFolder[],
  limit = 24,
): Array<{ tag: string; count: number }> {
  const map = new Map<string, { tag: string; count: number }>();
  for (const folder of folders) {
    for (const rawTag of folder.tags) {
      const clean = rawTag.trim().replace(/^#+/, '');
      if (!clean) continue;
      const key = clean.toLowerCase();
      const prev = map.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        map.set(key, { tag: clean, count: 1 });
      }
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit);
}

export function sanitizeImgbbAccountUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const trimmed = raw.trim();
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return undefined;
    }
    const host = parsed.hostname.toLowerCase();
    if (host === 'imgbb.com' || host.endsWith('.imgbb.com')) {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function isImgbbUserProfileUrl(rawUrl: string): boolean {
  const safe = sanitizeImgbbAccountUrl(rawUrl);
  if (!safe) return false;
  try {
    const host = new URL(safe).hostname.toLowerCase();
    if (!host.endsWith('.imgbb.com')) return false;
    const sub = host.slice(0, -'.imgbb.com'.length);
    return (
      sub.length > 0 &&
      sub !== 'www' &&
      sub !== 'api' &&
      sub !== 'i' &&
      sub !== 'ibb'
    );
  } catch {
    return false;
  }
}

export function formatImgbbAlbumShortTitle(rawTitle: unknown): string {
  const base = sanitizePixivFolderTitle(rawTitle);
  if (!base) return 'مجلد Pixiv';

  const shortened = base
    // Remove trailing "- pixiv" or "| pixiv"
    .replace(/\s*[-–—|]\s*pixiv\s*$/i, '')
    // Replace slashes separating title and date/subtitle
    .replace(/\s*\/+\s*/g, ' ')
    // Remove ordinal day numbers (e.g. 3rd, 1st, 22nd, 4th) and optional comma
    .replace(/\b\d{1,2}(?:st|nd|rd|th)\b,?/gi, ' ')
    // Remove standalone 4-digit years (e.g. 2026)
    .replace(/\b(?:19|20)\d{2}\b/g, ' ')
    // Collapse punctuation gaps and spaces
    .replace(/[,]+/g, ' ')
    .replace(/\s*[-–—]\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return (shortened || base).slice(0, 100).trim();
}

export function buildImgbbAlbumPayloadFromFolder(
  folder: Pick<PixivSmartFolder, 'title' | 'tags' | 'author'>,
): { albumName: string; albumDescription: string; privacy: 'public' } {
  const albumName = formatImgbbAlbumShortTitle(folder.title);
  const tagsText = formatEnglishTagsForImgbbDescription(
    folder.tags,
    folder.title,
    18,
  );
  return {
    albumName,
    albumDescription: tagsText,
    privacy: 'public',
  };
}

export function loadAiAutoImgbbAlbumEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.localStorage.getItem(AI_AUTO_IMGBB_ALBUM_STORAGE_KEY) === '1'
    );
  } catch {
    return false;
  }
}

export function saveAiAutoImgbbAlbumEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      AI_AUTO_IMGBB_ALBUM_STORAGE_KEY,
      enabled ? '1' : '0',
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadImgbbProfileUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const raw = window.localStorage.getItem(IMGBB_PROFILE_URL_STORAGE_KEY);
    return sanitizeImgbbAccountUrl(raw) ?? '';
  } catch {
    return '';
  }
}

export function saveImgbbProfileUrl(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    const safe = sanitizeImgbbAccountUrl(url) ?? '';
    if (safe) {
      window.localStorage.setItem(IMGBB_PROFILE_URL_STORAGE_KEY, safe);
    } else {
      window.localStorage.removeItem(IMGBB_PROFILE_URL_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Pure ES5 WebView automation script injected on ImgBB after Google Sign-In
 * to open "إنشاء ألبوم جديد" / "Create new album", fill album name (folder title)
 * and description (Pixiv tags), and submit "حفظ التغييرات" / "Save changes".
 * Keeps zero dollar signs and zero triple quotes so it embeds safely in Kotlin raw strings.
 */
export const IMGBB_WEBVIEW_AUTO_ALBUM_JS = `
(function() {
  try {
    var task = window.__ofoqImgbbAlbumTask;
    if (!task || !task.title) return;
    if (window.__ofoqImgbbAlbumRunning) return;
    var host = (location.hostname || '').toLowerCase();
    var path = (location.pathname || '').toLowerCase();
    if (host.indexOf('accounts.google.com') !== -1 || path.indexOf('/login') !== -1 || path.indexOf('/signup') !== -1) {
      if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
        window.OfoqBridge.onImgbbAlbumStatus('awaiting_login', 'سجّل الدخول بحساب Google وسيتم إنشاء الألبوم تلقائياً');
      }
      return;
    }
    if (host.indexOf('imgbb.com') === -1) return;

    function injectRtlBarFix() {
      if (document.getElementById('__ofoq_imgbb_rtl_fix')) return;
      var style = document.createElement('style');
      style.id = '__ofoq_imgbb_rtl_fix';
      style.textContent = '.content-width .header-content-right,.content-listing-top,.pad-content-listing .header-content-right,.list-selection-bar{display:flex!important;flex-wrap:wrap!important;gap:8px!important;align-items:center!important;}.list-selection-bar>*,.content-listing-top>*,.header-content-right>*{position:static!important;margin:0 4px!important;}';
      (document.head || document.documentElement).appendChild(style);
    }
    injectRtlBarFix();

    function ensureCursor() {
      var cur = document.getElementById('__ofoq_human_cursor');
      if (cur) return cur;
      cur = document.createElement('div');
      cur.id = '__ofoq_human_cursor';
      cur.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;margin-left:-11px;margin-top:-11px;border-radius:999px;background:rgba(56,189,248,0.9);border:2px solid #0B0F19;box-shadow:0 0 0 6px rgba(56,189,248,0.28);pointer-events:none;z-index:2147483647;transition:transform 0.08s ease,opacity 0.16s ease;opacity:0;';
      (document.body || document.documentElement).appendChild(cur);
      return cur;
    }

    function hideCursor() {
      var cur = document.getElementById('__ofoq_human_cursor');
      if (cur) cur.style.opacity = '0';
    }

    function realTap(el) {
      if (!el) return;
      var r = el.getBoundingClientRect ? el.getBoundingClientRect() : { left: 0, top: 0, width: 24, height: 24 };
      var cx = Math.round(r.left + r.width / 2);
      var cy = Math.round(r.top + r.height / 2);
      var opts = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0, buttons: 1 };
      try {
        if (typeof window.PointerEvent === 'function') {
          el.dispatchEvent(new PointerEvent('pointerover', opts));
          el.dispatchEvent(new PointerEvent('pointerdown', opts));
        }
        el.dispatchEvent(new MouseEvent('mouseover', opts));
        el.dispatchEvent(new MouseEvent('mousedown', opts));
        if (typeof el.focus === 'function') el.focus();
        if (typeof window.PointerEvent === 'function') {
          el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0, buttons: 0 }));
        }
        el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0, buttons: 0 }));
      } catch (e) {}
      if (typeof el.click === 'function') el.click();
    }

    function humanMoveAndTap(el, doneCb) {
      if (!el || !el.getBoundingClientRect) {
        if (typeof doneCb === 'function') doneCb();
        return;
      }
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      var cur = ensureCursor();
      var rect = el.getBoundingClientRect();
      var tx = Math.round(rect.left + rect.width / 2);
      var ty = Math.round(rect.top + rect.height / 2);
      var sx = typeof window.__ofoqCursorX === 'number' ? window.__ofoqCursorX : Math.round((window.innerWidth || 360) * 0.5);
      var sy = typeof window.__ofoqCursorY === 'number' ? window.__ofoqCursorY : Math.round((window.innerHeight || 640) * 0.78);
      var dx = tx - sx;
      var dy = ty - sy;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var arc = Math.min(32, Math.max(8, dist * 0.12));
      var cpx = (sx + tx) / 2 + (-dy / dist) * arc;
      var cpy = (sy + ty) / 2 + (dx / dist) * arc;
      var steps = 7;
      var step = 0;
      cur.style.opacity = '1';
      function tick() {
        step++;
        var p = step / steps;
        var eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        var inv = 1 - eased;
        var x = Math.round(inv * inv * sx + 2 * inv * eased * cpx + eased * eased * tx);
        var y = Math.round(inv * inv * sy + 2 * inv * eased * cpy + eased * eased * ty);
        window.__ofoqCursorX = x;
        window.__ofoqCursorY = y;
        cur.style.left = x + 'px';
        cur.style.top = y + 'px';
        if (step < steps) {
          setTimeout(tick, 24);
        } else {
          cur.style.transform = 'scale(0.75)';
          cur.style.background = 'rgba(16,185,129,0.95)';
          setTimeout(function() {
            realTap(el);
            cur.style.transform = 'scale(1)';
            cur.style.background = 'rgba(56,189,248,0.9)';
            if (typeof doneCb === 'function') doneCb();
          }, 110);
        }
      }
      tick();
    }

    function setNativeValue(el, val) {
      if (!el) return;
      el.focus();
      var proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) {
        desc.set.call(el, val);
      } else {
        el.value = val;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function humanTypeInto(el, fullText, doneCb) {
      if (!el) {
        if (typeof doneCb === 'function') doneCb();
        return;
      }
      humanMoveAndTap(el, function() {
        var text = String(fullText || '');
        var chunk = text.length > 80 ? 4 : (text.length > 36 ? 2 : 1);
        var idx = 0;
        function stepType() {
          idx += chunk;
          if (idx > text.length) idx = text.length;
          setNativeValue(el, text.slice(0, idx));
          if (idx < text.length) {
            var ch = text.charAt(idx - 1);
            var delay = ch === ' ' ? 46 : 30;
            setTimeout(stepType, delay);
          } else {
            if (typeof doneCb === 'function') doneCb();
          }
        }
        stepType();
      });
    }

    function getItemUniqueKey(item) {
      if (!item) return '';
      var did = item.getAttribute('data-id') || item.getAttribute('data-object') || item.id || '';
      if (did) return String(did).trim();
      var link = item.querySelector('a[href*="/"], a.image-container');
      if (link && link.getAttribute('href')) return String(link.getAttribute('href')).trim();
      var img = item.querySelector('img');
      if (img) {
        var s = img.getAttribute('data-original') || img.getAttribute('data-src') || img.currentSrc || img.src || '';
        if (s) return String(s).trim();
      }
      return '';
    }

    function findCheckboxInsideItem(item) {
      if (!item) return null;
      return item.querySelector('[data-action="select"], .btn-checkbox, .icon-checkbox, input[type="checkbox"]');
    }

    function findSelectableImageTargets() {
      var list = [];
      var els = document.querySelectorAll('.list-item [data-action="select"], .list-item .btn-checkbox, .list-item .icon-checkbox, .list-item input[type="checkbox"]');
      for (var i = 0; i < els.length; i++) {
        list.push(els[i]);
      }
      return list;
    }

    function findNewUploadedImageTargets(existingIds) {
      var oldMap = {};
      if (existingIds && existingIds.length) {
        for (var j = 0; j < existingIds.length; j++) {
          var k = String(existingIds[j] || '').trim();
          if (k) oldMap[k] = true;
        }
      }
      var items = document.querySelectorAll('.list-item');
      var list = [];
      for (var i = 0; i < items.length; i++) {
        var key = getItemUniqueKey(items[i]);
        if (!key || oldMap[key]) continue;
        var cb = findCheckboxInsideItem(items[i]);
        if (cb) list.push(cb);
      }
      return list;
    }

    function findActionsMenuBtn() {
      var direct = document.querySelector('[data-action="list-tools-actions"], [data-trigger="actions"], .pop-btn[data-content="list-selection"]');
      if (direct) return direct;
      var els = document.querySelectorAll('button, a, span, [role="button"]');
      for (var i = 0; i < els.length; i++) {
        var txt = (els[i].textContent || '').replace(/\\s+/g, ' ').trim();
        if (txt === 'إجراءات' || txt.toLowerCase() === 'actions') {
          return els[i];
        }
      }
      return null;
    }

    function findCreateAlbumFromSelectionBtn() {
      var direct = document.querySelector('[data-action="create-album"], [data-modal="form-create-album"]');
      if (direct) return direct;
      var els = document.querySelectorAll('.pop-box-inner a, .pop-box-inner button, [role="menu"] a, [role="menu"] button, .modal a, .modal button, button, a');
      for (var i = 0; i < els.length; i++) {
        var txt = (els[i].textContent || '').replace(/\\s+/g, ' ').trim();
        if (txt === 'إنشاء ألبوم' || txt.indexOf('إنشاء ألبوم جديد') !== -1 || /create\\s+(?:new\\s+)?album/i.test(txt)) {
          return els[i];
        }
      }
      return null;
    }

    function findCreateAlbumBtn() {
      var direct = document.querySelector('[data-modal="form-create-album"], [data-action="create-album"], a[data-trigger="create-album"]');
      if (direct) return direct;
      var els = document.querySelectorAll('button, a, [role="button"]');
      for (var i = 0; i < els.length; i++) {
        var txt = (els[i].textContent || '').replace(/\\s+/g, ' ').trim();
        if (txt.indexOf('إنشاء ألبوم جديد') !== -1 || txt.indexOf('ألبوم جديد') !== -1 || /create\\s+new\\s+album/i.test(txt)) {
          return els[i];
        }
      }
      return null;
    }

    function findAlbumFormControls() {
      var nameInput = document.querySelector('input[name="album_name"], #form-album-name, input[name="name"], input[placeholder*="اسم الألبوم"], input[placeholder*="Album name"]');
      var descInput = document.querySelector('textarea[name="album_description"], #form-album-description, textarea[name="description"], textarea[placeholder*="وصف"], textarea[placeholder*="description"]');
      var privacySelect = document.querySelector('select[name="album_privacy"], #form-album-privacy, select[name="privacy"]');
      var submitBtn = null;
      var formRoot = nameInput ? (nameInput.closest('form') || nameInput.closest('.modal-box, .modal, [role="dialog"]') || document) : document;
      var btns = formRoot.querySelectorAll('button, input[type="submit"], a[data-action="submit"]');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        var t = ((b.textContent || b.value || '')).replace(/\\s+/g, ' ').trim();
        if (b.getAttribute('data-action') === 'submit' || b.type === 'submit' || t === 'تقديم' || t.indexOf('حفظ التغييرات') !== -1 || /submit|save\\s+changes|create\\s+album/i.test(t)) {
          submitBtn = b;
          break;
        }
      }
      return { nameInput: nameInput, descInput: descInput, privacySelect: privacySelect, submitBtn: submitBtn };
    }

    function collectModalImageUrls() {
      var urls = [];
      var seen = {};
      function pushUrl(raw) {
        if (!raw || typeof raw !== 'string') return;
        var trimmed = raw.trim();
        if (trimmed.indexOf('http://') !== 0 && trimmed.indexOf('https://') !== 0) return;
        if (seen[trimmed]) return;
        seen[trimmed] = true;
        urls.push(trimmed);
      }
      var imgs = document.querySelectorAll('.modal img[src], .modal-box img[src], [role="dialog"] img[src], .list-item.selected img[src], .list-item[data-selected="1"] img[src]');
      for (var i = 0; i < imgs.length && urls.length < 6; i++) {
        pushUrl(imgs[i].getAttribute('data-original') || imgs[i].getAttribute('data-src') || imgs[i].currentSrc || imgs[i].src);
      }
      if (urls.length === 0 && task.imageUrls && task.imageUrls.length) {
        for (var j = 0; j < task.imageUrls.length && urls.length < 6; j++) {
          pushUrl(task.imageUrls[j]);
        }
      }
      return urls;
    }

    function filterAsciiEnglishCsv(raw) {
      if (!raw || typeof raw !== 'string') return '';
      var parts = raw.split(/[,\\n]+/);
      var out = [];
      var seen = {};
      for (var i = 0; i < parts.length; i++) {
        var clean = parts[i].replace(/^[#\\s]+/, '').replace(/[\\s]+/g, ' ').trim();
        if (!clean || /[^\\x20-\\x7E]/.test(clean)) continue;
        clean = clean.toLowerCase().replace(/_/g, ' ').replace(/[^a-z0-9\\s-]/g, ' ').replace(/\\s+/g, ' ').trim();
        if (clean.length < 2 || !/[a-z]/.test(clean) || seen[clean]) continue;
        seen[clean] = true;
        out.push(clean);
        if (out.length >= 18) break;
      }
      return out.join(', ');
    }

    function resolveEnglishTagsForModal(doneCb) {
      var fallbackCsv = filterAsciiEnglishCsv(task.description || '');
      if (window.OfoqBridge && window.OfoqBridge.onImgbbRequestEnglishTags) {
        var resolved = false;
        var timer = setTimeout(function() {
          if (resolved) return;
          resolved = true;
          doneCb(fallbackCsv);
        }, 7000);
        window.__ofoqResolveImgbbTags = function(generatedCsv) {
          if (resolved) return;
          resolved = true;
          clearTimeout(timer);
          var cleanGen = filterAsciiEnglishCsv(generatedCsv || '');
          doneCb(cleanGen || fallbackCsv);
        };
        try {
          var modalUrls = collectModalImageUrls();
          window.OfoqBridge.onImgbbRequestEnglishTags(task.title, JSON.stringify(modalUrls));
          return;
        } catch (e) {
          clearTimeout(timer);
          if (!resolved) {
            resolved = true;
            doneCb(fallbackCsv);
          }
          return;
        }
      }
      doneCb(fallbackCsv);
    }

    function fillAndSubmitAlbumForm() {
      var attempts = 0;
      var poll = setInterval(function() {
        attempts++;
        var ctrl = findAlbumFormControls();
        if (ctrl.nameInput) {
          clearInterval(poll);
          humanTypeInto(ctrl.nameInput, task.title, function() {
            resolveEnglishTagsForModal(function(englishTagsCsv) {
              var afterDesc = function() {
                var afterPrivacy = function() {
                  setTimeout(function() {
                    var finalize = function() {
                      hideCursor();
                      window.__ofoqImgbbAlbumRunning = false;
                      window.__ofoqImgbbAlbumTask = null;
                      if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumCreated) {
                        window.OfoqBridge.onImgbbAlbumCreated(task.title, englishTagsCsv || '', location.href);
                      }
                    };
                    if (ctrl.submitBtn) {
                      humanMoveAndTap(ctrl.submitBtn, finalize);
                    } else {
                      finalize();
                    }
                  }, 260);
                };
                if (ctrl.privacySelect && task.privacy) {
                  humanMoveAndTap(ctrl.privacySelect, function() {
                    try {
                      ctrl.privacySelect.value = task.privacy;
                      ctrl.privacySelect.dispatchEvent(new Event('input', { bubbles: true }));
                      ctrl.privacySelect.dispatchEvent(new Event('change', { bubbles: true }));
                    } catch (e) {}
                    afterPrivacy();
                  });
                } else {
                  afterPrivacy();
                }
              };
              if (ctrl.descInput && englishTagsCsv) {
                humanTypeInto(ctrl.descInput, englishTagsCsv, afterDesc);
              } else {
                afterDesc();
              }
            });
          });
        } else if (attempts >= 24) {
          clearInterval(poll);
          hideCursor();
          window.__ofoqImgbbAlbumRunning = false;
        }
      }, 250);
    }

    function isImgbbUploadActiveInDom() {
      var box = document.querySelector('#anywhere-upload');
      if (box) {
        var st = (box.getAttribute('data-state') || '').toLowerCase();
        if (st === 'uploading' || st === 'queue') return true;
        if (box.className && /uploading/i.test(String(box.className))) return true;
      }
      var activeBars = document.querySelectorAll('#anywhere-upload-queue li[data-status="uploading"], .queue-item.uploading');
      return !!(activeBars && activeBars.length > 0);
    }

    // Strict guard: never click while an upload is actively in progress
    if (window.__ofoqImgbbUploadRunning || isImgbbUploadActiveInDom()) {
      if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
        window.OfoqBridge.onImgbbAlbumStatus('waiting_upload', 'الصور ترفع الآن على ImgBB — تم إيقاف النقر مؤقتاً حتى انتهاء الرفع');
      }
      return;
    }

    window.__ofoqImgbbAlbumRunning = true;

    // Preferred flow: select ONLY newly uploaded images (never old photos) -> open إجراءات -> tap إنشاء ألبوم -> fill & submit
    var desiredSelectCount = task.selectCount ? Number(task.selectCount) : 0;
    var hasExistingSnapshot = Object.prototype.toString.call(task.existingIds) === '[object Array]';
    var selectTargets = [];
    if (desiredSelectCount > 0) {
      if (hasExistingSnapshot) {
        selectTargets = findNewUploadedImageTargets(task.existingIds);
        if (selectTargets.length === 0) {
          window.__ofoqImgbbAlbumRunning = false;
          if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
            window.OfoqBridge.onImgbbAlbumStatus('waiting_new_images', 'بانتظار ظهور الصور الجديدة فقط على ImgBB...');
          }
          return;
        }
      } else {
        selectTargets = findSelectableImageTargets();
      }
    }

    if (desiredSelectCount > 0 && selectTargets.length > 0) {
      var pickLimit = selectTargets.length < desiredSelectCount ? selectTargets.length : desiredSelectCount;
      var pickList = selectTargets.slice(0, pickLimit);
      var pickIdx = 0;
      function selectNextImage() {
        if (pickIdx >= pickList.length) {
          setTimeout(function() {
            var actionsBtn = findActionsMenuBtn();
            if (actionsBtn) {
              humanMoveAndTap(actionsBtn, function() {
                setTimeout(function() {
                  var createItem = findCreateAlbumFromSelectionBtn();
                  if (createItem) {
                    humanMoveAndTap(createItem, fillAndSubmitAlbumForm);
                  } else {
                    hideCursor();
                    window.__ofoqImgbbAlbumRunning = false;
                    if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
                      window.OfoqBridge.onImgbbAlbumStatus('actions_missing_create', 'تعذر العثور على خيار إنشاء ألبوم داخل قائمة إجراءات');
                    }
                  }
                }, 360);
              });
            } else {
              hideCursor();
              window.__ofoqImgbbAlbumRunning = false;
              if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
                window.OfoqBridge.onImgbbAlbumStatus('actions_missing', 'بانتظار ظهور زر إجراءات بعد تحديد الصور الجديدة...');
              }
            }
          }, 280);
          return;
        }
        var targetEl = pickList[pickIdx];
        pickIdx++;
        humanMoveAndTap(targetEl, function() {
          setTimeout(selectNextImage, 150);
        });
      }
      selectNextImage();
      return;
    }

    if (hasExistingSnapshot && desiredSelectCount > 0) {
      window.__ofoqImgbbAlbumRunning = false;
      if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
        window.OfoqBridge.onImgbbAlbumStatus('waiting_new_images', 'لم يتم رصد الصور الجديدة بعد — لم يتم تحديد الصور القديمة');
      }
      return;
    }

    var createBtn = findCreateAlbumBtn();
    if (!createBtn) {
      var links = document.querySelectorAll('a[href*=".imgbb.com"]');
      for (var k = 0; k < links.length; k++) {
        var href = links[k].href || '';
        if (/^https?:\\/\\/[a-z0-9-]+\\.imgbb\\.com\\/?/i.test(href) && href.indexOf('www.imgbb.com') === -1 && href.indexOf('api.imgbb.com') === -1) {
          window.__ofoqImgbbAlbumRunning = false;
          location.href = href;
          return;
        }
      }
      window.__ofoqImgbbAlbumRunning = false;
      if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
        window.OfoqBridge.onImgbbAlbumStatus('need_profile', 'سجّل الدخول بحساب Google أو افتح صفحة ملفك الشخصي على ImgBB');
      }
      return;
    }

    humanMoveAndTap(createBtn, fillAndSubmitAlbumForm);
  } catch (err) {
    window.__ofoqImgbbAlbumRunning = false;
  }
})();
`.trim();

/**
 * Pure ES5 script injected into Android WebView on ImgBB after album creation
 * to move a visual human touch cursor to the upload trigger and submit button,
 * auto-supply queued folder images via WebChromeClient.onShowFileChooser, and stream progress.
 * Zero '$' or triple quotes for Kotlin raw-string safety.
 */
export const IMGBB_WEBVIEW_AUTO_UPLOAD_JS = `
(function() {
  try {
    var total = window.__ofoqImgbbBatchTotal || 0;
    if (!total || total <= 0) return;
    if (window.__ofoqImgbbUploadRunning) return;
    var host = (location.hostname || '').toLowerCase();
    if (host.indexOf('imgbb.com') === -1) return;

    window.__ofoqImgbbUploadRunning = true;

    function report(done, statusText, finished) {
      if (window.OfoqBridge && window.OfoqBridge.onImgbbBatchProgress) {
        window.OfoqBridge.onImgbbBatchProgress(done, total, statusText, !!finished);
      }
    }

    function ensureCursor() {
      var cur = document.getElementById('__ofoq_human_cursor');
      if (cur) return cur;
      cur = document.createElement('div');
      cur.id = '__ofoq_human_cursor';
      cur.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;margin-left:-11px;margin-top:-11px;border-radius:999px;background:rgba(56,189,248,0.9);border:2px solid #0B0F19;box-shadow:0 0 0 6px rgba(56,189,248,0.28);pointer-events:none;z-index:2147483647;transition:transform 0.08s ease,opacity 0.16s ease;opacity:0;';
      (document.body || document.documentElement).appendChild(cur);
      return cur;
    }

    function hideCursor() {
      var cur = document.getElementById('__ofoq_human_cursor');
      if (cur) cur.style.opacity = '0';
    }

    function humanMoveAndTap(el, doneCb) {
      if (!el) {
        if (typeof doneCb === 'function') doneCb();
        return;
      }
      var cur = ensureCursor();
      var r = el.getBoundingClientRect ? el.getBoundingClientRect() : { left: 160, top: 240, width: 24, height: 24 };
      var tx = Math.round(r.left + r.width / 2);
      var ty = Math.round(r.top + r.height / 2);
      if (tx <= 0 && ty <= 0) {
        if (typeof el.click === 'function') el.click();
        if (typeof doneCb === 'function') doneCb();
        return;
      }
      var sx = typeof window.__ofoqCursorX === 'number' ? window.__ofoqCursorX : Math.round((window.innerWidth || 360) * 0.5);
      var sy = typeof window.__ofoqCursorY === 'number' ? window.__ofoqCursorY : Math.round((window.innerHeight || 640) * 0.78);
      var steps = 6;
      var step = 0;
      cur.style.opacity = '1';
      function tick() {
        step++;
        var p = step / steps;
        var eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        var x = Math.round(sx + (tx - sx) * eased);
        var y = Math.round(sy + (ty - sy) * eased);
        window.__ofoqCursorX = x;
        window.__ofoqCursorY = y;
        cur.style.left = x + 'px';
        cur.style.top = y + 'px';
        if (step < steps) {
          setTimeout(tick, 24);
        } else {
          cur.style.transform = 'scale(0.75)';
          cur.style.background = 'rgba(16,185,129,0.95)';
          setTimeout(function() {
            try {
              var opts = { bubbles: true, cancelable: true, clientX: tx, clientY: ty, button: 0, buttons: 1 };
              if (typeof window.PointerEvent === 'function') {
                el.dispatchEvent(new PointerEvent('pointerdown', opts));
                el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, clientX: tx, clientY: ty, button: 0, buttons: 0 }));
              }
              el.dispatchEvent(new MouseEvent('mousedown', opts));
              el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, clientX: tx, clientY: ty, button: 0, buttons: 0 }));
            } catch (e) {}
            if (typeof el.click === 'function') el.click();
            cur.style.transform = 'scale(1)';
            cur.style.background = 'rgba(56,189,248,0.9)';
            if (typeof doneCb === 'function') doneCb();
          }, 110);
        }
      }
      tick();
    }

    function findFileInput() {
      return document.querySelector('#anywhere-upload-input, input[type="file"][data-action="anywhere-upload-input"], input[type="file"][id*="anywhere-upload"], input[type="file"][multiple], input[type="file"]');
    }

    function findUploadOpenBtn() {
      var direct = document.querySelector('[data-trigger="anywhere-upload-input"], [data-action="top-bar-upload"], li[data-nav="upload"] a, li[data-nav="upload"], .icon-cloud-upload, [class*="cloud-upload"], a[href*="/upload"]');
      if (direct) return direct;
      var btns = document.querySelectorAll('button, a, [role="button"]');
      for (var i = 0; i < btns.length; i++) {
        var txt = (btns[i].textContent || '').replace(/\\s+/g, ' ').trim();
        if (txt.indexOf('ابدأ الرفع') !== -1 || txt.indexOf('رفع الصور') !== -1 || /start\\s+uploading|upload\\s+images/i.test(txt)) {
          return btns[i];
        }
      }
      return null;
    }

    function findQueueSubmitBtn() {
      var direct = document.querySelector('#anywhere-upload-submit button[data-action="upload"], [data-action="upload"], button.btn-input-upload, .queue-submit button');
      if (direct && !direct.disabled && direct.offsetParent !== null) return direct;
      var btns = document.querySelectorAll('button, input[type="submit"], a[role="button"]');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (b.disabled || b.offsetParent === null) continue;
        var txt = ((b.textContent || b.value || '')).replace(/\\s+/g, ' ').trim();
        if (txt === 'رفع' || txt === 'Upload' || txt.indexOf('بدء الرفع') !== -1 || txt.indexOf('ابدأ الرفع') !== -1) {
          return b;
        }
      }
      return null;
    }

    function collectExistingItemKeys() {
      var keys = [];
      var seen = {};
      var items = document.querySelectorAll('.list-item');
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var key = item.getAttribute('data-id') || item.getAttribute('data-object') || item.id || '';
        if (!key) {
          var link = item.querySelector('a[href*="/"], a.image-container');
          if (link && link.getAttribute('href')) key = String(link.getAttribute('href'));
        }
        if (!key) {
          var img = item.querySelector('img');
          if (img) key = img.getAttribute('data-original') || img.getAttribute('data-src') || img.currentSrc || img.src || '';
        }
        key = String(key || '').trim();
        if (!key || seen[key]) continue;
        seen[key] = true;
        keys.push(key);
      }
      return keys;
    }

    function readProfileImageCount() {
      var countEl = document.querySelector('[data-text="image-count"], .user-image-count');
      if (countEl) {
        var m = String(countEl.textContent || '').replace(/[^0-9]/g, '');
        if (m) return parseInt(m, 10) || 0;
      }
      return document.querySelectorAll('.list-item').length;
    }

    function readLiveQueuePercent() {
      var pctEl = document.querySelector('#anywhere-upload [data-text="queue-progress"], #anywhere-upload .queue-progress, #anywhere-upload .progress-percent, .queue-item .progress-percent');
      if (pctEl) {
        var m = String(pctEl.textContent || '').match(/(\\d{1,3})\\s*%/);
        if (m && m[1]) {
          var v = parseInt(m[1], 10);
          if (!isNaN(v)) return Math.max(0, Math.min(100, v));
        }
      }
      return -1;
    }

    function isUploadMarkedCompleteInDom() {
      var box = document.querySelector('#anywhere-upload');
      if (box) {
        var st = (box.getAttribute('data-state') || '').toLowerCase();
        if (st === 'completed' || st === 'done') return true;
        if (box.className && /completed|upload-completed/i.test(String(box.className))) return true;
        var boxText = String(box.textContent || '');
        if (boxText.indexOf('اكتمل الرفع') !== -1 || /upload\\s+complete/i.test(boxText)) return true;
      }
      var resGroup = document.querySelector('[data-group="upload-result"], textarea[name="embed-codes"], #uploaded-embed-code-0');
      if (resGroup && resGroup.offsetParent !== null) return true;
      return false;
    }

    // Snapshot existing old photos BEFORE initiating upload so we never mix them with new photos
    var existingKeys = collectExistingItemKeys();
    var baselineCount = readProfileImageCount();
    window.__ofoqImgbbExistingIds = existingKeys;
    window.__ofoqImgbbFilesSupplied = false;
    if (window.OfoqBridge && window.OfoqBridge.onImgbbSnapshotExistingIds) {
      try {
        window.OfoqBridge.onImgbbSnapshotExistingIds(JSON.stringify(existingKeys));
      } catch (e) {}
    }

    report(0, 'الصور ترفع الآن على ImgBB... (0 / ' + total + ')', false);

    var openBtn = findUploadOpenBtn();
    var fileInput = findFileInput();
    if (openBtn) {
      humanMoveAndTap(openBtn, function() {
        setTimeout(function() {
          var hasQueued = document.querySelectorAll('#anywhere-upload-queue li, .queue-item').length > 0;
          if (window.__ofoqImgbbFilesSupplied || hasQueued) return;
          var fi = findFileInput();
          if (fi) fi.click();
        }, 520);
      });
    } else if (fileInput) {
      fileInput.click();
    } else {
      window.__ofoqImgbbUploadRunning = false;
      if (window.OfoqBridge && window.OfoqBridge.onImgbbUploadStalled) {
        window.OfoqBridge.onImgbbUploadStalled('تعذر العثور على زر رفع الصور في صفحة ImgBB — سجّل الدخول أو اضغط رفع يدوياً');
      }
      return;
    }

    var ticks = 0;
    var lastDone = 0;
    var lastPct = -1;
    var idleTicks = 0;
    var submitted = false;
    var submitRetries = 0;
    var monitor = setInterval(function() {
      ticks++;
      if (!submitted || (submitRetries < 2 && ticks === 5) || (submitRetries < 2 && ticks === 10)) {
        var submitBtn = findQueueSubmitBtn();
        if (submitBtn) {
          if (submitted) submitRetries++;
          submitted = true;
          idleTicks = 0;
          report(lastDone, 'الصور ترفع الآن على ImgBB... (' + lastDone + ' / ' + total + ')', false);
          humanMoveAndTap(submitBtn, function() {
            hideCursor();
          });
        }
      }

      var completedEls = document.querySelectorAll('#anywhere-upload-queue li[data-status="completed"], [data-status="completed"], .queue-item.completed, .upload-item-completed, .upload-result');
      var doneCount = completedEls ? completedEls.length : 0;
      var currentCount = readProfileImageCount();
      var addedByCount = currentCount > baselineCount ? (currentCount - baselineCount) : 0;
      if (addedByCount > doneCount) doneCount = addedByCount;

      var domComplete = isUploadMarkedCompleteInDom();
      if (domComplete && doneCount < total) {
        doneCount = total;
      }

      var livePct = readLiveQueuePercent();
      if (livePct > lastPct) {
        lastPct = livePct;
        idleTicks = 0;
        var approxDone = Math.max(doneCount, Math.floor((livePct / 100) * total));
        if (approxDone < total && livePct < 100) {
          report(
            approxDone,
            'الصور ترفع الآن على ImgBB... (' + livePct + '%)',
            false
          );
        }
      }

      if (doneCount > lastDone || domComplete) {
        lastDone = doneCount;
        idleTicks = 0;
        var clamped = doneCount > total ? total : doneCount;
        var finished = domComplete || clamped >= total;
        report(
          finished ? total : clamped,
          finished
            ? 'اكتمل رفع الصور على ImgBB (' + total + ' / ' + total + ') — جاري تحديد الصور الجديدة فقط...'
            : 'الصور ترفع الآن على ImgBB... (' + clamped + ' / ' + total + ')',
          finished
        );
        if (finished) {
          clearInterval(monitor);
          hideCursor();
          window.__ofoqImgbbUploadRunning = false;
          return;
        }
      } else {
        idleTicks++;
      }

      if ((!submitted && !window.__ofoqImgbbFilesSupplied && ticks >= 18) || idleTicks >= 38 || ticks >= 110) {
        clearInterval(monitor);
        hideCursor();
        window.__ofoqImgbbUploadRunning = false;
        if (window.OfoqBridge && window.OfoqBridge.onImgbbUploadStalled) {
          window.OfoqBridge.onImgbbUploadStalled('توقف مؤشر الرفع إلى ImgBB — تم إيقاف النقر التلقائي لتجنب الخلط مع الصور القديمة');
        }
      }
    }, 800);
  } catch (err) {
    window.__ofoqImgbbUploadRunning = false;
  }
})();
`.trim();


