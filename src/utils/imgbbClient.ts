export type ImgbbAlbumPrivacy = 'public' | 'private' | 'hidden';
export type ImgbbLinkExportFormat =
  | 'direct'
  | 'viewer'
  | 'html'
  | 'bbcode'
  | 'markdown';

export interface ImgbbAlbum {
  id: string;
  title: string;
  description?: string;
  privacy: ImgbbAlbumPrivacy;
  imgbbAlbumUrl?: string;
  sourceFolderKey?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ImgbbUploadResult {
  id: string;
  title: string;
  originalTitle?: string;
  url: string;
  displayUrl: string;
  viewerUrl: string;
  thumbUrl?: string;
  mediumUrl?: string;
  deleteUrl?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  expirationSeconds?: number;
  albumId?: string;
  sourceUrl?: string;
  uploadedAt?: number;
}

export const IMGBB_ALBUMS_STORAGE_KEY = 'ofoq_imgbb_albums_v1';
export const IMGBB_HISTORY_MAX_ITEMS = 100;
export const IMGBB_ALBUMS_MAX_ITEMS = 50;
export const IMGBB_MIN_EXPIRATION_SECONDS = 60;
export const IMGBB_MAX_EXPIRATION_SECONDS = 15552000;

export function validateImgbbExpiration(
  rawExpiration: unknown,
): number | undefined {
  if (
    rawExpiration === undefined ||
    rawExpiration === null ||
    rawExpiration === ''
  ) {
    return undefined;
  }
  const num =
    typeof rawExpiration === 'number'
      ? rawExpiration
      : Number(String(rawExpiration).trim());
  if (!Number.isFinite(num)) {
    throw new Error('مدة الحذف التلقائي غير صالحة.');
  }
  const intVal = Math.floor(num);
  if (
    intVal < IMGBB_MIN_EXPIRATION_SECONDS ||
    intVal > IMGBB_MAX_EXPIRATION_SECONDS
  ) {
    throw new Error('مدة الحذف التلقائي يجب أن تكون بين 60 و 15552000 ثانية.');
  }
  return intVal;
}

export function sanitizeImgbbName(rawName: unknown): string | undefined {
  if (typeof rawName !== 'string') return undefined;
  const cleaned = rawName.trim().replace(/[\r\n\t]+/g, ' ').slice(0, 120).trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

export function sanitizeImgbbAlbumId(rawId: unknown): string | undefined {
  if (typeof rawId !== 'string') return undefined;
  const cleaned = rawId
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function sanitizeImgbbAlbumTitle(rawTitle: unknown): string | undefined {
  if (typeof rawTitle !== 'string') return undefined;
  const cleaned = rawTitle
    .trim()
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, 100)
    .trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

export function sanitizeImgbbAlbumDescription(
  rawDesc: unknown,
): string | undefined {
  if (typeof rawDesc !== 'string') return undefined;
  const cleaned = rawDesc
    .trim()
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, 240)
    .trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

export function sanitizeImgbbAlbumPrivacy(raw: unknown): ImgbbAlbumPrivacy {
  if (raw === 'private' || raw === 'hidden' || raw === 'public') {
    return raw;
  }
  return 'public';
}

export function sanitizeSafeHttpUrl(raw: unknown): string | undefined {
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

export function normalizeImgbbDedupeUrl(raw: unknown): string | undefined {
  const safe = sanitizeSafeHttpUrl(raw);
  if (!safe) return undefined;
  try {
    const parsed = new URL(safe);
    parsed.hash = '';
    const host = parsed.host.toLowerCase();
    const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
    return `${parsed.protocol.toLowerCase()}//${host}${pathname}${parsed.search}`;
  } catch {
    return safe;
  }
}

export function sanitizeSourceFolderKey(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.trim().slice(0, 80);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function findExistingImgbbAlbumForFolder(
  albums: readonly ImgbbAlbum[],
  matcher: { title: string; sourceFolderKey?: string },
): ImgbbAlbum | undefined {
  const cleanKey = sanitizeSourceFolderKey(matcher.sourceFolderKey);
  if (cleanKey) {
    const byKey = albums.find(
      (a) => a.sourceFolderKey && a.sourceFolderKey === cleanKey,
    );
    if (byKey) return byKey;
  }
  const normalizedTitle = matcher.title.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!normalizedTitle) return undefined;
  return albums.find(
    (a) => a.title.trim().replace(/\s+/g, ' ').toLowerCase() === normalizedTitle,
  );
}

export function findDuplicateImgbbUpload(
  history: readonly ImgbbUploadResult[],
  candidateSourceUrl: string,
): ImgbbUploadResult | undefined {
  const normalizedCandidate = normalizeImgbbDedupeUrl(candidateSourceUrl);
  if (!normalizedCandidate) return undefined;
  return history.find((item) => {
    const normSource = normalizeImgbbDedupeUrl(item.sourceUrl);
    if (normSource && normSource === normalizedCandidate) return true;
    const normUrl = normalizeImgbbDedupeUrl(item.url);
    return Boolean(normUrl && normUrl === normalizedCandidate);
  });
}

export function stripBase64DataUrlPrefix(rawInput: string): {
  base64: string;
  mimeType?: string;
} {
  const trimmed = rawInput.trim();
  const dataUrlMatch = trimmed.match(
    /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/i,
  );
  if (dataUrlMatch) {
    return {
      mimeType: dataUrlMatch[1].toLowerCase(),
      base64: dataUrlMatch[2].replace(/\s+/g, ''),
    };
  }
  return {
    base64: trimmed.replace(/\s+/g, ''),
  };
}

function toOptionalPositiveInt(raw: unknown): number | undefined {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  return Math.round(num);
}

export function parseImgbbApiResponse(payload: unknown): ImgbbUploadResult {
  const obj = payload as Record<string, unknown> | null;
  const data = obj?.data as Record<string, unknown> | undefined;
  if (!obj || obj.success !== true || !data) {
    const errObj = obj?.error as Record<string, unknown> | undefined;
    const apiErr =
      typeof errObj?.message === 'string'
        ? errObj.message
        : 'فشل رفع الصورة إلى ImgBB.';
    throw new Error(apiErr);
  }

  const url = sanitizeSafeHttpUrl(data.url);
  const displayUrl = sanitizeSafeHttpUrl(data.display_url) ?? url;
  const viewerUrl = sanitizeSafeHttpUrl(data.url_viewer) ?? displayUrl ?? url;

  if (!url || !displayUrl || !viewerUrl) {
    throw new Error('استجابة ImgBB لا تحتوي على روابط صالحة.');
  }

  const thumbObj = data.thumb as Record<string, unknown> | undefined;
  const mediumObj = data.medium as Record<string, unknown> | undefined;
  const expNum = Number(data.expiration);
  const resolvedTitle =
    sanitizeImgbbName(data.title) ?? 'صورة مرفوعة';

  return {
    id: typeof data.id === 'string' ? data.id : '',
    title: resolvedTitle,
    originalTitle: resolvedTitle,
    url,
    displayUrl,
    viewerUrl,
    thumbUrl: sanitizeSafeHttpUrl(thumbObj?.url),
    mediumUrl: sanitizeSafeHttpUrl(mediumObj?.url),
    deleteUrl: sanitizeSafeHttpUrl(data.delete_url),
    width: toOptionalPositiveInt(data.width),
    height: toOptionalPositiveInt(data.height),
    sizeBytes: toOptionalPositiveInt(data.size),
    expirationSeconds:
      Number.isFinite(expNum) && expNum > 0 ? Math.floor(expNum) : undefined,
    uploadedAt: Date.now(),
  };
}

function normalizeAlbumTitleKey(title: string): string {
  return title.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function sanitizeImgbbAlbums(input: unknown): ImgbbAlbum[] {
  if (!Array.isArray(input)) return [];
  const results: ImgbbAlbum[] = [];
  const seenIds = new Set<string>();
  const seenTitleIndex = new Map<string, number>();

  for (const item of input) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const id = sanitizeImgbbAlbumId(rec.id);
    const title = sanitizeImgbbAlbumTitle(rec.title);
    if (!id || !title || seenIds.has(id)) continue;

    const createdAt =
      typeof rec.createdAt === 'number' && Number.isFinite(rec.createdAt)
        ? Math.floor(rec.createdAt)
        : Date.now();
    const updatedAt =
      typeof rec.updatedAt === 'number' && Number.isFinite(rec.updatedAt)
        ? Math.floor(rec.updatedAt)
        : createdAt;

    const nextAlbum: ImgbbAlbum = {
      id,
      title,
      description: sanitizeImgbbAlbumDescription(rec.description),
      privacy: sanitizeImgbbAlbumPrivacy(rec.privacy),
      imgbbAlbumUrl: sanitizeSafeHttpUrl(rec.imgbbAlbumUrl ?? rec.albumUrl),
      sourceFolderKey: sanitizeSourceFolderKey(rec.sourceFolderKey ?? rec.sourceKey),
      createdAt,
      updatedAt,
    };

    const titleKey = normalizeAlbumTitleKey(title);
    const existingIdx = seenTitleIndex.get(titleKey);
    if (existingIdx !== undefined) {
      const prev = results[existingIdx];
      results[existingIdx] = {
        ...prev,
        description: prev.description || nextAlbum.description,
        imgbbAlbumUrl: prev.imgbbAlbumUrl || nextAlbum.imgbbAlbumUrl,
        sourceFolderKey: prev.sourceFolderKey || nextAlbum.sourceFolderKey,
        updatedAt: Math.max(prev.updatedAt, nextAlbum.updatedAt),
      };
      seenIds.add(id);
      continue;
    }

    seenIds.add(id);
    seenTitleIndex.set(titleKey, results.length);
    results.push(nextAlbum);
    if (results.length >= IMGBB_ALBUMS_MAX_ITEMS) break;
  }

  return results;
}

export interface CreateImgbbAlbumInput {
  title: string;
  description?: string;
  privacy?: ImgbbAlbumPrivacy;
  imgbbAlbumUrl?: string;
  sourceFolderKey?: string;
  id?: string;
}

export function createImgbbAlbum(
  albums: ImgbbAlbum[],
  input: CreateImgbbAlbumInput,
  now = Date.now(),
): { album: ImgbbAlbum; albums: ImgbbAlbum[] } {
  const title = sanitizeImgbbAlbumTitle(input.title);
  if (!title) {
    throw new Error('يرجى كتابة عنوان صالح للألبوم.');
  }

  let imgbbAlbumUrl: string | undefined;
  if (input.imgbbAlbumUrl && input.imgbbAlbumUrl.trim().length > 0) {
    imgbbAlbumUrl = sanitizeSafeHttpUrl(input.imgbbAlbumUrl);
    if (!imgbbAlbumUrl) {
      throw new Error('رابط ألبوم ImgBB غير صالح (يجب أن يبدأ بـ https:// أو http://).');
    }
  }

  const dedupedExisting = sanitizeImgbbAlbums(albums);
  const titleKey = normalizeAlbumTitleKey(title);
  const existingByTitle = dedupedExisting.find(
    (a) =>
      (input.sourceFolderKey &&
        a.sourceFolderKey &&
        a.sourceFolderKey === sanitizeSourceFolderKey(input.sourceFolderKey)) ||
      normalizeAlbumTitleKey(a.title) === titleKey,
  );

  if (existingByTitle && (!input.id || existingByTitle.id === sanitizeImgbbAlbumId(input.id))) {
    const merged: ImgbbAlbum = {
      ...existingByTitle,
      title,
      description:
        sanitizeImgbbAlbumDescription(input.description) ?? existingByTitle.description,
      privacy: sanitizeImgbbAlbumPrivacy(input.privacy ?? existingByTitle.privacy),
      imgbbAlbumUrl: imgbbAlbumUrl ?? existingByTitle.imgbbAlbumUrl,
      sourceFolderKey:
        sanitizeSourceFolderKey(input.sourceFolderKey) ?? existingByTitle.sourceFolderKey,
      updatedAt: now,
    };
    const next = [merged, ...dedupedExisting.filter((a) => a.id !== merged.id)].slice(
      0,
      IMGBB_ALBUMS_MAX_ITEMS,
    );
    return { album: merged, albums: next };
  }

  const randomSuffix = Math.random().toString(36).slice(2, 7);
  const id =
    sanitizeImgbbAlbumId(input.id) ??
    `alb_${now.toString(36)}_${randomSuffix}`;

  const album: ImgbbAlbum = {
    id,
    title,
    description: sanitizeImgbbAlbumDescription(input.description),
    privacy: sanitizeImgbbAlbumPrivacy(input.privacy),
    imgbbAlbumUrl,
    sourceFolderKey: sanitizeSourceFolderKey(input.sourceFolderKey),
    createdAt: now,
    updatedAt: now,
  };

  const next = [album, ...dedupedExisting.filter((a) => a.id !== id)].slice(
    0,
    IMGBB_ALBUMS_MAX_ITEMS,
  );
  return { album, albums: next };
}

export interface UpdateImgbbAlbumPatch {
  title?: string;
  description?: string;
  privacy?: ImgbbAlbumPrivacy;
  imgbbAlbumUrl?: string;
  sourceFolderKey?: string;
}

export function updateImgbbAlbum(
  albums: ImgbbAlbum[],
  albumId: string,
  patch: UpdateImgbbAlbumPatch,
  now = Date.now(),
): ImgbbAlbum[] {
  const existing = albums.find((a) => a.id === albumId);
  if (!existing) return albums;

  let nextTitle = existing.title;
  if (patch.title !== undefined) {
    const cleaned = sanitizeImgbbAlbumTitle(patch.title);
    if (!cleaned) {
      throw new Error('لا يمكن ترك عنوان الألبوم فارغاً.');
    }
    nextTitle = cleaned;
  }

  let nextAlbumUrl = existing.imgbbAlbumUrl;
  if (patch.imgbbAlbumUrl !== undefined) {
    if (patch.imgbbAlbumUrl.trim().length === 0) {
      nextAlbumUrl = undefined;
    } else {
      const safe = sanitizeSafeHttpUrl(patch.imgbbAlbumUrl);
      if (!safe) {
        throw new Error('رابط ألبوم ImgBB غير صالح (يجب أن يبدأ بـ https:// أو http://).');
      }
      nextAlbumUrl = safe;
    }
  }

  const updated: ImgbbAlbum = {
    ...existing,
    title: nextTitle,
    description:
      patch.description !== undefined
        ? sanitizeImgbbAlbumDescription(patch.description)
        : existing.description,
    privacy:
      patch.privacy !== undefined
        ? sanitizeImgbbAlbumPrivacy(patch.privacy)
        : existing.privacy,
    imgbbAlbumUrl: nextAlbumUrl,
    sourceFolderKey:
      patch.sourceFolderKey !== undefined
        ? sanitizeSourceFolderKey(patch.sourceFolderKey)
        : existing.sourceFolderKey,
    updatedAt: now,
  };

  return albums.map((a) => (a.id === albumId ? updated : a));
}

export function deleteImgbbAlbum(
  albums: ImgbbAlbum[],
  history: ImgbbUploadResult[],
  albumId: string,
): { albums: ImgbbAlbum[]; history: ImgbbUploadResult[] } {
  return {
    albums: albums.filter((a) => a.id !== albumId),
    history: history.map((item) =>
      item.albumId === albumId ? { ...item, albumId: undefined } : item,
    ),
  };
}

function matchesHistoryItem(item: ImgbbUploadResult, targetKey: string): boolean {
  return (item.id && item.id === targetKey) || item.url === targetKey;
}

export function renameImgbbImageTitle(
  history: ImgbbUploadResult[],
  targetKey: string,
  newTitle: string,
): ImgbbUploadResult[] {
  const cleaned = sanitizeImgbbName(newTitle);
  if (!cleaned) {
    throw new Error('يرجى إدخال عنوان صالح للصورة.');
  }
  return history.map((item) => {
    if (!matchesHistoryItem(item, targetKey)) return item;
    return {
      ...item,
      originalTitle: item.originalTitle ?? item.title,
      title: cleaned,
    };
  });
}

export function moveImgbbImageToAlbum(
  history: ImgbbUploadResult[],
  targetKey: string,
  albumId: string | undefined,
): ImgbbUploadResult[] {
  const safeAlbumId = albumId ? sanitizeImgbbAlbumId(albumId) : undefined;
  return history.map((item) =>
    matchesHistoryItem(item, targetKey)
      ? { ...item, albumId: safeAlbumId }
      : item,
  );
}

export function removeImgbbImage(
  history: ImgbbUploadResult[],
  targetKey: string,
): ImgbbUploadResult[] {
  return history.filter((item) => !matchesHistoryItem(item, targetKey));
}

export function escapeHtmlAttr(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatAlbumLinksForExport(
  items: ImgbbUploadResult[],
  format: ImgbbLinkExportFormat,
): string {
  return items
    .map((item) => {
      const safeDirect = sanitizeSafeHttpUrl(item.url);
      const safeViewer = sanitizeSafeHttpUrl(item.viewerUrl) ?? safeDirect;
      if (!safeDirect || !safeViewer) return '';
      const cleanTitle = sanitizeImgbbName(item.title) ?? 'image';

      switch (format) {
        case 'direct':
          return safeDirect;
        case 'viewer':
          return safeViewer;
        case 'html': {
          const escapedViewer = escapeHtmlAttr(safeViewer);
          const escapedDirect = escapeHtmlAttr(safeDirect);
          const escapedTitle = escapeHtmlAttr(cleanTitle);
          return `<a href="${escapedViewer}"><img src="${escapedDirect}" alt="${escapedTitle}" title="${escapedTitle}" border="0" /></a>`;
        }
        case 'bbcode':
          return `[url=${safeViewer}][img]${safeDirect}[/img][/url]`;
        case 'markdown': {
          const safeMdTitle = cleanTitle.replace(/[[\]()]/g, '');
          return `[![${safeMdTitle}](${safeDirect})](${safeViewer})`;
        }
        default:
          return safeDirect;
      }
    })
    .filter(Boolean)
    .join('\n');
}

export function loadImgbbAlbumsFromStorage(): ImgbbAlbum[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(IMGBB_ALBUMS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeImgbbAlbums(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveImgbbAlbumsToStorage(albums: ImgbbAlbum[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      IMGBB_ALBUMS_STORAGE_KEY,
      JSON.stringify(sanitizeImgbbAlbums(albums)),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export type ImgbbBatchItemStatus =
  | 'pending'
  | 'uploading'
  | 'uploaded'
  | 'skipped'
  | 'failed';

export interface ImgbbBatchSourceImage {
  url: string;
  previewUrl?: string;
  title?: string;
}

export interface ImgbbBatchItem {
  id: string;
  index: number;
  sourceUrl: string;
  previewUrl?: string;
  title: string;
  status: ImgbbBatchItemStatus;
  result?: ImgbbUploadResult;
  error?: string;
  skippedReason?: string;
}

export interface ImgbbBatchSummary {
  total: number;
  pending: number;
  uploading: number;
  uploaded: number;
  skipped: number;
  failed: number;
  completed: number;
  percent: number;
  isFinished: boolean;
}

export function buildBatchItemTitle(
  folderTitle: string,
  index: number,
  total: number,
  customItemTitle?: string,
): string {
  const cleanCustom = sanitizeImgbbName(customItemTitle);
  const cleanFolder = sanitizeImgbbName(folderTitle) ?? 'Pixiv';
  if (cleanCustom && cleanCustom !== cleanFolder) {
    return sanitizeImgbbName(cleanCustom) ?? cleanFolder;
  }
  if (total <= 1) return cleanFolder;
  const suffix = ` (${index + 1}/${total})`;
  const base = cleanFolder.slice(0, Math.max(1, 120 - suffix.length)).trim();
  return `${base}${suffix}`;
}

export function createImgbbBatchQueue(
  folderTitle: string,
  images: ImgbbBatchSourceImage[],
  alreadyUploadedHistory: readonly ImgbbUploadResult[] = [],
): ImgbbBatchItem[] {
  const seen = new Set<string>();
  const validSources: { url: string; previewUrl?: string; title?: string }[] = [];

  for (const img of images) {
    const safeUrl = sanitizeSafeHttpUrl(img.url);
    const dedupeKey = normalizeImgbbDedupeUrl(safeUrl);
    if (!safeUrl || !dedupeKey || seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    validSources.push({
      url: safeUrl,
      previewUrl: img.previewUrl,
      title: img.title,
    });
  }

  return validSources.map((src, idx) => {
    const existingUpload =
      alreadyUploadedHistory.length > 0
        ? findDuplicateImgbbUpload(alreadyUploadedHistory, src.url)
        : undefined;

    if (existingUpload) {
      return {
        id: `batch_${idx + 1}`,
        index: idx,
        sourceUrl: src.url,
        previewUrl: src.previewUrl,
        title: buildBatchItemTitle(
          folderTitle,
          idx,
          validSources.length,
          src.title,
        ),
        status: 'skipped',
        result: existingUpload,
        skippedReason: 'مرفوعة مسبقاً على ImgBB',
      };
    }

    return {
      id: `batch_${idx + 1}`,
      index: idx,
      sourceUrl: src.url,
      previewUrl: src.previewUrl,
      title: buildBatchItemTitle(
        folderTitle,
        idx,
        validSources.length,
        src.title,
      ),
      status: 'pending',
    };
  });
}

export function updateImgbbBatchItem(
  queue: ImgbbBatchItem[],
  itemId: string,
  patch: Partial<
    Pick<ImgbbBatchItem, 'status' | 'result' | 'error' | 'skippedReason'>
  >,
): ImgbbBatchItem[] {
  return queue.map((item) =>
    item.id === itemId
      ? {
          ...item,
          ...patch,
        }
      : item,
  );
}

export function resetFailedBatchItems(
  queue: ImgbbBatchItem[],
): ImgbbBatchItem[] {
  return queue.map((item) =>
    item.status === 'failed'
      ? { ...item, status: 'pending', error: undefined }
      : item,
  );
}

export function summarizeImgbbBatchProgress(
  queue: ImgbbBatchItem[],
): ImgbbBatchSummary {
  const total = queue.length;
  let pending = 0;
  let uploading = 0;
  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const item of queue) {
    if (item.status === 'pending') pending += 1;
    else if (item.status === 'uploading') uploading += 1;
    else if (item.status === 'uploaded') uploaded += 1;
    else if (item.status === 'skipped') skipped += 1;
    else if (item.status === 'failed') failed += 1;
  }

  const completed = uploaded + skipped + failed;
  const percent =
    total === 0 ? 100 : Math.min(100, Math.round((completed / total) * 100));
  const isFinished = total > 0 && pending === 0 && uploading === 0;

  return {
    total,
    pending,
    uploading,
    uploaded,
    skipped,
    failed,
    completed,
    percent,
    isFinished,
  };
}

