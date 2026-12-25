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

export const USER_SETTINGS_STORAGE_KEY = 'ofoq_settings_v1';
export const GALLERY_PREFS_STORAGE_KEY = 'ofoq_gallery_prefs_v1';
export const IMGBB_HISTORY_STORAGE_KEY = 'ofoq_imgbb_history_v1';
export { IMGBB_ALBUMS_STORAGE_KEY };

export interface UserAppSettings {
  defaultGoogleMode: GoogleMode;
  autoOpenPastedUrl: boolean;
}

export const DEFAULT_USER_SETTINGS: UserAppSettings = {
  defaultGoogleMode: 'web',
  autoOpenPastedUrl: true,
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
  androidVersionName: '3.0.0',
  androidVersionCode: 3000,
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
  ],
};

export interface AppBackupPayload {
  schemaVersion: number;
  appId: string;
  webVersion: string;
  exportedAt: string;
  settings: UserAppSettings;
  imgbbHistory: ImgbbUploadResult[];
  imgbbAlbums?: ImgbbAlbum[];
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

  return {
    defaultGoogleMode,
    autoOpenPastedUrl,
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

export function exportAppBackupJson(
  settings: UserAppSettings,
  imgbbHistory: ImgbbUploadResult[],
  exportedAt = new Date().toISOString(),
  imgbbAlbums: ImgbbAlbum[] = [],
): string {
  const payload: AppBackupPayload = {
    schemaVersion: 1,
    appId: APP_BUILD_METADATA.androidPackageId,
    webVersion: APP_BUILD_METADATA.webVersion,
    exportedAt,
    settings: sanitizeUserSettings(settings),
    imgbbHistory: sanitizeImgbbHistoryItems(imgbbHistory),
    imgbbAlbums: sanitizeImgbbAlbums(imgbbAlbums),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAppBackupJson(rawText: string): {
  settings: UserAppSettings;
  imgbbHistory: ImgbbUploadResult[];
  imgbbAlbums: ImgbbAlbum[];
} {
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
  if (rec.schemaVersion !== 1) {
    throw new Error('إصدار النسخة الاحتياطية غير مدعوم.');
  }

  return {
    settings: sanitizeUserSettings(rec.settings),
    imgbbHistory: sanitizeImgbbHistoryItems(rec.imgbbHistory),
    imgbbAlbums: sanitizeImgbbAlbums(rec.imgbbAlbums),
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
