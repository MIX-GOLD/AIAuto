import type {
  CustomFilenameConfig,
  DetectedImageFormat,
  DownloadFormat,
  DownloadPriorityMode,
  DuplicateQualityPreference,
  FilenameRuleMode,
  GallerySortDirection,
  GallerySortKey,
  GalleryViewLayout,
  GoogleMode,
} from '../types/gallery';
import {
  IMGBB_ALBUMS_STORAGE_KEY,
  IMGBB_HISTORY_MAX_ITEMS,
  sanitizeImgbbAlbumId,
  sanitizeImgbbAlbums,
  type ImgbbAlbum,
  type ImgbbUploadResult,
} from './imgbbClient';
import {
  AI_CLEANED_LOG_KEY,
  BOOKMARKS_STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  MAX_AI_CLEANED_LOG,
  MAX_BOOKMARKS,
  MAX_HISTORY_ENTRIES,
  MAX_RECENT_CLOSED_TABS,
  RECENT_TABS_STORAGE_KEY,
  sanitizeBookmarks,
  sanitizeHistory,
  sanitizeRecentlyClosed,
  type AiCleanedRecord,
  type BrowserBookmarkItem,
  type BrowserHistoryEntry,
  type RecentlyClosedTabEntry,
} from './browserData';
import {
  PIXIV_FOLDERS_STORAGE_KEY,
  sanitizePixivFolders,
  type PixivSmartFolder,
} from './pixivAutoFolder';

export const USER_SETTINGS_STORAGE_KEY = 'ofoq_settings_v1';
export const GALLERY_PREFS_STORAGE_KEY = 'ofoq_gallery_prefs_v1';
export const IMGBB_HISTORY_STORAGE_KEY = 'ofoq_imgbb_history_v1';
export {
  IMGBB_ALBUMS_STORAGE_KEY,
  PIXIV_FOLDERS_STORAGE_KEY,
  BOOKMARKS_STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  RECENT_TABS_STORAGE_KEY,
  AI_CLEANED_LOG_KEY,
};

export interface UserAppSettings {
  defaultGoogleMode: GoogleMode;
  autoOpenPastedUrl: boolean;
  aiAutoQualityMode?: DuplicateQualityPreference;
}

export const DEFAULT_USER_SETTINGS: UserAppSettings = {
  defaultGoogleMode: 'web',
  autoOpenPastedUrl: true,
  aiAutoQualityMode: 'best',
};

export interface AppBuildMetadata {
  appName: string;
  webVersion: string;
  androidPackageId: string;
  androidVersionName: string;
  androidVersionCode: number;
  androidMinSdk: number;
  androidTargetSdk: number;
  androidSigningAlias: string;
  androidPrefsStores: readonly string[];
  androidDownloadsDir: string;
  pwaScope: string;
  storageKeys: readonly string[];
}

export const APP_BUILD_METADATA: AppBuildMetadata = {
  appName: 'أفق للصور',
  webVersion: '2.0.0',
  androidPackageId: 'com.ofoq.imagedownloader',
  androidVersionName: '3.1.7',
  androidVersionCode: 3017,
  androidMinSdk: 24,
  androidTargetSdk: 34,
  androidSigningAlias: 'androiddebugkey',
  androidPrefsStores: ['ofoq_prefs', 'ofoq_history'],
  androidDownloadsDir: 'Downloads/OfoqImages',
  pwaScope: '/',
  storageKeys: [
    USER_SETTINGS_STORAGE_KEY,
    GALLERY_PREFS_STORAGE_KEY,
    IMGBB_HISTORY_STORAGE_KEY,
    IMGBB_ALBUMS_STORAGE_KEY,
    PIXIV_FOLDERS_STORAGE_KEY,
    BOOKMARKS_STORAGE_KEY,
    HISTORY_STORAGE_KEY,
    RECENT_TABS_STORAGE_KEY,
    AI_CLEANED_LOG_KEY,
  ],
};

export interface AppBackupExtras {
  galleryPrefs?: PersistedGalleryPreferences;
  folders?: PixivSmartFolder[];
  bookmarks?: BrowserBookmarkItem[];
  visits?: BrowserHistoryEntry[];
  recentClosed?: RecentlyClosedTabEntry[];
  aiCleanedLog?: AiCleanedRecord[];
}

export interface AppBackupPayload {
  schemaVersion: number;
  appId: string;
  webVersion: string;
  versionName?: string;
  versionCode?: number;
  exportedAt: string;
  settings: UserAppSettings & Record<string, unknown>;
  galleryPrefs?: PersistedGalleryPreferences;
  imgbbHistory: ImgbbUploadResult[];
  imgbbAlbums?: ImgbbAlbum[];
  folders?: PixivSmartFolder[];
  bookmarks?: BrowserBookmarkItem[];
  visits?: BrowserHistoryEntry[];
  recentClosed?: RecentlyClosedTabEntry[];
  aiCleanedLog?: AiCleanedRecord[];
}

export interface RestoredAppBackup {
  schemaVersion: number;
  settings: UserAppSettings;
  galleryPrefs?: PersistedGalleryPreferences;
  imgbbHistory: ImgbbUploadResult[];
  imgbbAlbums: ImgbbAlbum[];
  folders: PixivSmartFolder[];
  bookmarks: BrowserBookmarkItem[];
  visits: BrowserHistoryEntry[];
  recentClosed: RecentlyClosedTabEntry[];
  aiCleanedLog: AiCleanedRecord[];
  presentSections: {
    galleryPrefs: boolean;
    imgbbAlbums: boolean;
    folders: boolean;
    bookmarks: boolean;
    visits: boolean;
    recentClosed: boolean;
    aiCleanedLog: boolean;
  };
}

function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeUserSettings(input: unknown): UserAppSettings {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ...DEFAULT_USER_SETTINGS };
  }
  const obj = input as Record<string, unknown>;
  const defaultGoogleMode: GoogleMode =
    obj.defaultGoogleMode === 'images' ? 'images' : 'web';
  const autoOpenPastedUrl =
    typeof obj.autoOpenPastedUrl === 'boolean'
      ? obj.autoOpenPastedUrl
      : DEFAULT_USER_SETTINGS.autoOpenPastedUrl;

  const aiAutoQualityMode: DuplicateQualityPreference =
    obj.aiAutoQualityMode === 'lowest' ? 'lowest' : 'best';

  return {
    defaultGoogleMode,
    autoOpenPastedUrl,
    aiAutoQualityMode,
  };
}

export function loadUserSettingsFromStorage(): UserAppSettings {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_USER_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(USER_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_USER_SETTINGS };
    return sanitizeUserSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_USER_SETTINGS };
  }
}

export function saveUserSettingsToStorage(settings: UserAppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      USER_SETTINGS_STORAGE_KEY,
      JSON.stringify(sanitizeUserSettings(settings)),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export interface PersistedGalleryPreferences {
  hideAdsAndIcons: boolean;
  removeDuplicates: boolean;
  duplicateQuality: DuplicateQualityPreference;
  selectedFormats: DetectedImageFormat[];
  minWidth: number;
  minHeight: number;
  sortKey: GallerySortKey;
  sortDirection: GallerySortDirection;
  viewLayout: GalleryViewLayout;
  columnCount: number;
  priorityMode: DownloadPriorityMode;
  filenameMode: FilenameRuleMode;
  customFilenameConfig: CustomFilenameConfig;
  templatePattern: string;
  outputFormat: DownloadFormat;
}

export const DEFAULT_GALLERY_PREFERENCES: PersistedGalleryPreferences = {
  hideAdsAndIcons: true,
  removeDuplicates: false,
  duplicateQuality: 'best',
  selectedFormats: [],
  minWidth: 200,
  minHeight: 200,
  sortKey: 'order2',
  sortDirection: 'asc',
  viewLayout: 'grid',
  columnCount: 3,
  priorityMode: 'speed',
  filenameMode: 'original',
  customFilenameConfig: {
    prefix: 'prefix',
    startIndex: 0,
    zeroPad: true,
  },
  templatePattern: '{site}_{date}_{n}',
  outputFormat: 'original',
};

const VALID_SORT_KEYS: ReadonlySet<GallerySortKey> = new Set([
  'order1',
  'order2',
  'area',
  'bytes',
  'url',
  'format',
  'width',
  'height',
]);

const VALID_FORMATS: ReadonlySet<DetectedImageFormat> = new Set([
  'jpg',
  'png',
  'webp',
  'gif',
  'avif',
  'other',
]);

const VALID_FILENAME_MODES: ReadonlySet<FilenameRuleMode> = new Set([
  'default',
  'original',
  'custom',
  'template',
]);

const VALID_OUTPUT_FORMATS: ReadonlySet<DownloadFormat> = new Set([
  'original',
  'jpeg',
  'png',
  'webp',
]);

export function sanitizeGalleryPreferences(
  input: unknown,
): PersistedGalleryPreferences {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      ...DEFAULT_GALLERY_PREFERENCES,
      selectedFormats: [...DEFAULT_GALLERY_PREFERENCES.selectedFormats],
      customFilenameConfig: {
        ...DEFAULT_GALLERY_PREFERENCES.customFilenameConfig,
      },
    };
  }
  const obj = input as Record<string, unknown>;

  const rawFormats = Array.isArray(obj.selectedFormats)
    ? obj.selectedFormats.filter(
        (f): f is DetectedImageFormat =>
          typeof f === 'string' && VALID_FORMATS.has(f as DetectedImageFormat),
      )
    : [];
  const selectedFormats = Array.from(new Set(rawFormats));

  const clampDim = (val: unknown, fallback: number): number => {
    if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
    return Math.max(0, Math.min(4000, Math.round(val)));
  };

  const rawCol =
    typeof obj.columnCount === 'number' && Number.isFinite(obj.columnCount)
      ? Math.round(obj.columnCount)
      : DEFAULT_GALLERY_PREFERENCES.columnCount;
  const columnCount = Math.max(2, Math.min(5, rawCol));

  const rawCustom =
    obj.customFilenameConfig &&
    typeof obj.customFilenameConfig === 'object' &&
    !Array.isArray(obj.customFilenameConfig)
      ? (obj.customFilenameConfig as Record<string, unknown>)
      : {};

  const customPrefix =
    typeof rawCustom.prefix === 'string'
      ? rawCustom.prefix.slice(0, 64)
      : DEFAULT_GALLERY_PREFERENCES.customFilenameConfig.prefix;
  const customStartIndex =
    typeof rawCustom.startIndex === 'number' &&
    Number.isFinite(rawCustom.startIndex)
      ? Math.max(0, Math.min(99999, Math.round(rawCustom.startIndex)))
      : DEFAULT_GALLERY_PREFERENCES.customFilenameConfig.startIndex;
  const customZeroPad =
    typeof rawCustom.zeroPad === 'boolean'
      ? rawCustom.zeroPad
      : DEFAULT_GALLERY_PREFERENCES.customFilenameConfig.zeroPad;

  const templatePattern =
    typeof obj.templatePattern === 'string' && obj.templatePattern.trim()
      ? obj.templatePattern.trim().slice(0, 120)
      : DEFAULT_GALLERY_PREFERENCES.templatePattern;

  return {
    hideAdsAndIcons:
      typeof obj.hideAdsAndIcons === 'boolean'
        ? obj.hideAdsAndIcons
        : DEFAULT_GALLERY_PREFERENCES.hideAdsAndIcons,
    removeDuplicates:
      typeof obj.removeDuplicates === 'boolean'
        ? obj.removeDuplicates
        : DEFAULT_GALLERY_PREFERENCES.removeDuplicates,
    duplicateQuality: obj.duplicateQuality === 'lowest' ? 'lowest' : 'best',
    selectedFormats,
    minWidth: clampDim(obj.minWidth, DEFAULT_GALLERY_PREFERENCES.minWidth),
    minHeight: clampDim(obj.minHeight, DEFAULT_GALLERY_PREFERENCES.minHeight),
    sortKey:
      typeof obj.sortKey === 'string' &&
      VALID_SORT_KEYS.has(obj.sortKey as GallerySortKey)
        ? (obj.sortKey as GallerySortKey)
        : DEFAULT_GALLERY_PREFERENCES.sortKey,
    sortDirection: obj.sortDirection === 'desc' ? 'desc' : 'asc',
    viewLayout: obj.viewLayout === 'masonry' ? 'masonry' : 'grid',
    columnCount,
    priorityMode: obj.priorityMode === 'order' ? 'order' : 'speed',
    filenameMode:
      typeof obj.filenameMode === 'string' &&
      VALID_FILENAME_MODES.has(obj.filenameMode as FilenameRuleMode)
        ? (obj.filenameMode as FilenameRuleMode)
        : DEFAULT_GALLERY_PREFERENCES.filenameMode,
    customFilenameConfig: {
      prefix: customPrefix,
      startIndex: customStartIndex,
      zeroPad: customZeroPad,
    },
    templatePattern,
    outputFormat:
      typeof obj.outputFormat === 'string' &&
      VALID_OUTPUT_FORMATS.has(obj.outputFormat as DownloadFormat)
        ? (obj.outputFormat as DownloadFormat)
        : DEFAULT_GALLERY_PREFERENCES.outputFormat,
  };
}

export function loadGalleryPreferencesFromStorage(): PersistedGalleryPreferences {
  if (typeof window === 'undefined') {
    return sanitizeGalleryPreferences(null);
  }
  try {
    const raw = window.localStorage.getItem(GALLERY_PREFS_STORAGE_KEY);
    if (!raw) return sanitizeGalleryPreferences(null);
    return sanitizeGalleryPreferences(JSON.parse(raw));
  } catch {
    return sanitizeGalleryPreferences(null);
  }
}

export function saveGalleryPreferencesToStorage(
  prefs: PersistedGalleryPreferences,
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      GALLERY_PREFS_STORAGE_KEY,
      JSON.stringify(sanitizeGalleryPreferences(prefs)),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function sanitizeImgbbHistoryItems(
  input: unknown,
): ImgbbUploadResult[] {
  if (!Array.isArray(input)) return [];
  const results: ImgbbUploadResult[] = [];
  for (const item of input) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    if (!isSafeHttpUrl(rec.url) || !isSafeHttpUrl(rec.viewerUrl)) continue;

    results.push({
      id: typeof rec.id === 'string' ? rec.id.slice(0, 64) : '',
      title: typeof rec.title === 'string' ? rec.title.slice(0, 120) : 'image',
      originalTitle:
        typeof rec.originalTitle === 'string'
          ? rec.originalTitle.slice(0, 120)
          : undefined,
      url: rec.url,
      displayUrl: isSafeHttpUrl(rec.displayUrl) ? rec.displayUrl : rec.url,
      viewerUrl: rec.viewerUrl,
      thumbUrl: isSafeHttpUrl(rec.thumbUrl) ? rec.thumbUrl : rec.url,
      mediumUrl: isSafeHttpUrl(rec.mediumUrl) ? rec.mediumUrl : undefined,
      deleteUrl: isSafeHttpUrl(rec.deleteUrl) ? rec.deleteUrl : undefined,
      width: typeof rec.width === 'number' && Number.isFinite(rec.width) ? rec.width : undefined,
      height: typeof rec.height === 'number' && Number.isFinite(rec.height) ? rec.height : undefined,
      sizeBytes: typeof rec.sizeBytes === 'number' && Number.isFinite(rec.sizeBytes) ? rec.sizeBytes : undefined,
      expirationSeconds:
        typeof rec.expirationSeconds === 'number' &&
        Number.isFinite(rec.expirationSeconds)
          ? rec.expirationSeconds
          : undefined,
      albumId: sanitizeImgbbAlbumId(rec.albumId),
      sourceUrl: isSafeHttpUrl(rec.sourceUrl) ? rec.sourceUrl : undefined,
      uploadedAt:
        typeof rec.uploadedAt === 'number' && Number.isFinite(rec.uploadedAt)
          ? Math.floor(rec.uploadedAt)
          : undefined,
    });
    if (results.length >= IMGBB_HISTORY_MAX_ITEMS) break;
  }
  return results;
}

export function loadImgbbHistoryFromStorage(): ImgbbUploadResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(IMGBB_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeImgbbHistoryItems(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveImgbbHistoryToStorage(items: ImgbbUploadResult[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      IMGBB_HISTORY_STORAGE_KEY,
      JSON.stringify(sanitizeImgbbHistoryItems(items)),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function parseTimestampMs(raw: unknown, fallback: number): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.floor(raw);
  }
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = Date.parse(raw.trim().replace(' ', 'T'));
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return fallback;
}

function sanitizeAiCleanedLogItems(input: unknown): AiCleanedRecord[] {
  if (!Array.isArray(input)) return [];
  const out: AiCleanedRecord[] = [];
  for (let i = 0; i < input.length && out.length < MAX_AI_CLEANED_LOG; i += 1) {
    const raw = input[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const o = raw as Record<string, unknown>;
    const url = typeof o.url === 'string' ? o.url.trim() : '';
    const safeUrl = url && isSafeHttpUrl(url) ? url : '';
    const title =
      typeof o.title === 'string' && o.title.trim()
        ? o.title.trim().slice(0, 120)
        : safeUrl || 'عنصر محذوف';
    const reason =
      typeof o.reason === 'string' && o.reason.trim()
        ? o.reason.trim().slice(0, 200)
        : 'تمت إزالة عنصر محذوف أو غير متاح';
    const id =
      typeof o.id === 'string' && o.id.trim()
        ? o.id.trim().slice(0, 64)
        : `clean_imp_${i}_${Date.now().toString(36)}`;
    out.push({
      id,
      title,
      url: safeUrl,
      reason,
      cleanedAt: parseTimestampMs(o.cleanedAt, Date.now()),
    });
  }
  return out;
}

function normalizeIncomingBookmarks(raw: unknown): BrowserBookmarkItem[] {
  if (!Array.isArray(raw)) return [];
  const normalized = raw
    .slice(0, MAX_BOOKMARKS)
    .map((entry, idx) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
      const o = entry as Record<string, unknown>;
      const url = typeof o.url === 'string' ? o.url.trim() : '';
      if (!isSafeHttpUrl(url)) return null;
      return {
        id:
          typeof o.id === 'string' && o.id.trim()
            ? o.id.trim().slice(0, 64)
            : `bm_imp_${idx}_${Date.now().toString(36)}`,
        title:
          typeof o.title === 'string' && o.title.trim()
            ? o.title.trim().slice(0, 64)
            : url,
        url,
        createdAt: parseTimestampMs(o.createdAt, Date.now()),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  return sanitizeBookmarks(normalized);
}

function normalizeIncomingVisits(raw: unknown): BrowserHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const normalized = raw
    .slice(0, MAX_HISTORY_ENTRIES)
    .map((entry, idx) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
      const o = entry as Record<string, unknown>;
      const url = typeof o.url === 'string' ? o.url.trim() : '';
      if (!isSafeHttpUrl(url)) return null;
      return {
        id:
          typeof o.id === 'string' && o.id.trim()
            ? o.id.trim().slice(0, 64)
            : `hist_imp_${idx}_${Date.now().toString(36)}`,
        title:
          typeof o.title === 'string' && o.title.trim()
            ? o.title.trim().slice(0, 72)
            : url,
        url,
        visitedAt: parseTimestampMs(o.visitedAt, Date.now()),
        ...(typeof o.thumbnailUrl === 'string' && isSafeHttpUrl(o.thumbnailUrl)
          ? {
              thumbnailUrl: o.thumbnailUrl.trim(),
              requiresProxyPreview: Boolean(o.requiresProxyPreview),
            }
          : {}),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  return sanitizeHistory(normalized);
}

function normalizeIncomingRecentClosed(raw: unknown): RecentlyClosedTabEntry[] {
  if (!Array.isArray(raw)) return [];
  const normalized = raw
    .slice(0, MAX_RECENT_CLOSED_TABS)
    .map((entry, idx) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
      const o = entry as Record<string, unknown>;
      const url = typeof o.url === 'string' ? o.url.trim() : '';
      if (!isSafeHttpUrl(url)) return null;
      return {
        id:
          typeof o.id === 'string' && o.id.trim()
            ? o.id.trim().slice(0, 64)
            : `rec_imp_${idx}_${Date.now().toString(36)}`,
        title:
          typeof o.title === 'string' && o.title.trim()
            ? o.title.trim().slice(0, 54)
            : url,
        queryInput: typeof o.queryInput === 'string' ? o.queryInput : '',
        mode: o.mode === 'images' ? 'images' : 'web',
        kind: o.kind === 'google' ? 'google' : 'website',
        url,
        closedAt: parseTimestampMs(o.closedAt, Date.now()),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  return sanitizeRecentlyClosed(normalized);
}

export function exportAppBackupJson(
  settings: UserAppSettings,
  imgbbHistory: ImgbbUploadResult[],
  exportedAt = new Date().toISOString(),
  imgbbAlbums: ImgbbAlbum[] = [],
  extras: AppBackupExtras = {},
): string {
  const cleanSettings = sanitizeUserSettings(settings);
  const payload: AppBackupPayload = {
    schemaVersion: 2,
    appId: APP_BUILD_METADATA.androidPackageId,
    webVersion: APP_BUILD_METADATA.webVersion,
    versionName: APP_BUILD_METADATA.androidVersionName,
    versionCode: APP_BUILD_METADATA.androidVersionCode,
    exportedAt,
    settings: {
      ...cleanSettings,
      homeMode: cleanSettings.defaultGoogleMode === 'images' ? 'images' : 'google',
    },
    ...(extras.galleryPrefs
      ? { galleryPrefs: sanitizeGalleryPreferences(extras.galleryPrefs) }
      : {}),
    imgbbHistory: sanitizeImgbbHistoryItems(imgbbHistory),
    imgbbAlbums: sanitizeImgbbAlbums(imgbbAlbums),
    folders: sanitizePixivFolders(extras.folders ?? []),
    bookmarks: sanitizeBookmarks(extras.bookmarks ?? []),
    visits: sanitizeHistory(extras.visits ?? []),
    recentClosed: sanitizeRecentlyClosed(extras.recentClosed ?? []),
    aiCleanedLog: sanitizeAiCleanedLogItems(extras.aiCleanedLog ?? []),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAppBackupJson(rawText: string): RestoredAppBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('ملف النسخة الاحتياطية غير صالح (تنسيق JSON غير صحيح).');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('بنية النسخة الاحتياطية غير صالحة.');
  }

  const rec = parsed as Record<string, unknown>;
  const isLegacyAndroidBackup =
    rec.schemaVersion === undefined &&
    rec.appId === APP_BUILD_METADATA.androidPackageId;
  if (
    rec.schemaVersion !== 1 &&
    rec.schemaVersion !== 2 &&
    !isLegacyAndroidBackup
  ) {
    throw new Error('إصدار النسخة الاحتياطية غير مدعوم.');
  }

  const rawSettings =
    rec.settings && typeof rec.settings === 'object' && !Array.isArray(rec.settings)
      ? (rec.settings as Record<string, unknown>)
      : {};
  const fallbackMode =
    rawSettings.defaultGoogleMode ??
    (rawSettings.homeMode === 'images' || rec.homeMode === 'images'
      ? 'images'
      : 'web');
  const mergedSettings = sanitizeUserSettings({
    ...rawSettings,
    defaultGoogleMode: fallbackMode,
  });

  const hasGalleryPrefs = Boolean(
    rec.galleryPrefs &&
      typeof rec.galleryPrefs === 'object' &&
      !Array.isArray(rec.galleryPrefs),
  );
  const hasImgbbAlbums = Array.isArray(rec.imgbbAlbums);
  const hasFolders = Array.isArray(rec.folders);
  const hasBookmarks = Array.isArray(rec.bookmarks);
  const hasVisits = Array.isArray(rec.visits);
  const hasRecentClosed = Array.isArray(rec.recentClosed);
  const hasAiCleanedLog = Array.isArray(rec.aiCleanedLog);

  return {
    schemaVersion: typeof rec.schemaVersion === 'number' ? rec.schemaVersion : 2,
    settings: mergedSettings,
    ...(hasGalleryPrefs
      ? { galleryPrefs: sanitizeGalleryPreferences(rec.galleryPrefs) }
      : {}),
    imgbbHistory: sanitizeImgbbHistoryItems(rec.imgbbHistory),
    imgbbAlbums: hasImgbbAlbums ? sanitizeImgbbAlbums(rec.imgbbAlbums) : [],
    folders: hasFolders ? sanitizePixivFolders(rec.folders) : [],
    bookmarks: hasBookmarks ? normalizeIncomingBookmarks(rec.bookmarks) : [],
    visits: hasVisits ? normalizeIncomingVisits(rec.visits) : [],
    recentClosed: hasRecentClosed
      ? normalizeIncomingRecentClosed(rec.recentClosed)
      : [],
    aiCleanedLog: hasAiCleanedLog
      ? sanitizeAiCleanedLogItems(rec.aiCleanedLog)
      : [],
    presentSections: {
      galleryPrefs: hasGalleryPrefs,
      imgbbAlbums: hasImgbbAlbums,
      folders: hasFolders,
      bookmarks: hasBookmarks,
      visits: hasVisits,
      recentClosed: hasRecentClosed,
      aiCleanedLog: hasAiCleanedLog,
    },
  };
}

export interface DebugSummaryInput {
  origin: string;
  displayMode: 'standalone' | 'browser';
  savedImgbbCount: number;
  userAgent?: string;
}

export function buildDebugSummaryText(input: DebugSummaryInput): string {
  return [
    `App: ${APP_BUILD_METADATA.appName}`,
    `Web Version: v${APP_BUILD_METADATA.webVersion}`,
    `Android Package ID (applicationId): ${APP_BUILD_METADATA.androidPackageId}`,
    `Android Version: ${APP_BUILD_METADATA.androidVersionName} (versionCode ${APP_BUILD_METADATA.androidVersionCode})`,
    `Android Signing Alias (Run Key): ${APP_BUILD_METADATA.androidSigningAlias}`,
    `Android SDK: minSdk ${APP_BUILD_METADATA.androidMinSdk} / targetSdk ${APP_BUILD_METADATA.androidTargetSdk}`,
    `Web Origin: ${input.origin || 'unknown'}`,
    `Display Mode: ${input.displayMode}`,
    `Storage Keys: ${APP_BUILD_METADATA.storageKeys.join(', ')} (ImgBB history items: ${input.savedImgbbCount})`,
    `Android Storage: ${APP_BUILD_METADATA.androidPrefsStores.join(', ')} | ${APP_BUILD_METADATA.androidDownloadsDir}`,
    input.userAgent ? `Runtime: ${input.userAgent}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
