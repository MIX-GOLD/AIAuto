import type { GoogleMode } from '../types/gallery';
import type { BrowserTab } from './browserTabs';
import {
  clampAiDeleteSpeedMs,
  clampAiPageSpeedMs,
  type AiAutoPageDirection,
  type AiCleanSpeedPreset,
  type AiSpeedValue,
} from './pixivBookmarksCleaner';

export type { AiAutoPageDirection, AiCleanSpeedPreset, AiSpeedValue };

export const BOOKMARKS_STORAGE_KEY = 'ofoq_bookmarks_v1';
export const HISTORY_STORAGE_KEY = 'ofoq_browsing_history_v1';
export const RECENT_TABS_STORAGE_KEY = 'ofoq_recent_closed_tabs_v1';
export const AI_AUTO_CLEAN_STORAGE_KEY = 'ofoq_ai_auto_clean_v1';
export const AI_CLEANED_LOG_KEY = 'ofoq_ai_cleaned_log_v1';
export const AI_PAGE_DIRECTION_STORAGE_KEY = 'ofoq_ai_page_direction_v1';
export const AI_CLEAN_SPEED_STORAGE_KEY = 'ofoq_ai_clean_speed_v1';
export const AI_PAGE_SPEED_STORAGE_KEY = 'ofoq_ai_page_speed_v1';

export const MAX_BOOKMARKS = 120;
export const MAX_HISTORY_ENTRIES = 200;
export const MAX_RECENT_CLOSED_TABS = 25;
export const MAX_AI_CLEANED_LOG = 60;

export interface AiCleanedRecord {
  id: string;
  title: string;
  url: string;
  reason: string;
  cleanedAt: number;
}

export interface BrowserBookmarkItem {
  id: string;
  title: string;
  url: string;
  createdAt: number;
}

export interface BrowserHistoryEntry {
  id: string;
  title: string;
  url: string;
  visitedAt: number;
  thumbnailUrl?: string;
  requiresProxyPreview?: boolean;
}

export interface RecentlyClosedTabEntry {
  id: string;
  title: string;
  queryInput: string;
  mode: GoogleMode;
  kind: 'google' | 'website';
  url: string;
  closedAt: number;
}

let seq = 1;
function nextDataId(prefix: string): string {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${seq}`;
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeUrlForMatch(url: string): string {
  try {
    const parsed = new URL(url.trim());
    parsed.hash = '';
    const href = parsed.toString();
    return href.endsWith('/') && parsed.pathname === '/'
      ? href.slice(0, -1)
      : href;
  } catch {
    return url.trim();
  }
}

export function isUrlBookmarked(
  bookmarks: BrowserBookmarkItem[],
  url: string,
): boolean {
  const target = normalizeUrlForMatch(url);
  if (!target) return false;
  return bookmarks.some((b) => normalizeUrlForMatch(b.url) === target);
}

export function toggleBookmark(
  bookmarks: BrowserBookmarkItem[],
  params: { title: string; url: string },
): { bookmarks: BrowserBookmarkItem[]; added: boolean } {
  if (!isSafeHttpUrl(params.url)) {
    return { bookmarks, added: false };
  }
  const target = normalizeUrlForMatch(params.url);
  const existingIdx = bookmarks.findIndex(
    (b) => normalizeUrlForMatch(b.url) === target,
  );
  if (existingIdx >= 0) {
    return {
      bookmarks: bookmarks.filter((_, idx) => idx !== existingIdx),
      added: false,
    };
  }
  const cleanTitle = params.title.trim().slice(0, 64) || params.url;
  const item: BrowserBookmarkItem = {
    id: nextDataId('bm'),
    title: cleanTitle,
    url: params.url.trim(),
    createdAt: Date.now(),
  };
  return {
    bookmarks: [item, ...bookmarks].slice(0, MAX_BOOKMARKS),
    added: true,
  };
}

export function removeBookmark(
  bookmarks: BrowserBookmarkItem[],
  bookmarkId: string,
): BrowserBookmarkItem[] {
  return bookmarks.filter((b) => b.id !== bookmarkId);
}

export function buildGoogleHistoryTitle(
  query: string,
  mode: GoogleMode,
): string {
  const clean = query.trim();
  if (clean) {
    return mode === 'images' ? `صور جوجل: ${clean}` : `بحث جوجل: ${clean}`;
  }
  return mode === 'images' ? 'صور جوجل' : 'بحث جوجل';
}

export function parseGoogleSearchUrl(
  rawUrl: string,
): { query: string; mode: GoogleMode } | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (host !== 'google.com' && host !== 'www.google.com') {
      return null;
    }
    const path = parsed.pathname.toLowerCase();
    if (path === '/imghp') {
      return { query: '', mode: 'images' };
    }
    if (path === '/' || path === '/webhp') {
      return { query: '', mode: 'web' };
    }
    if (path === '/search') {
      const q = parsed.searchParams.get('q') ?? '';
      const isImages = parsed.searchParams.get('tbm') === 'isch';
      return { query: q, mode: isImages ? 'images' : 'web' };
    }
    return null;
  } catch {
    return null;
  }
}

export function recordHistoryEntry(
  history: BrowserHistoryEntry[],
  params: {
    title: string;
    url: string;
    incognito?: boolean;
    thumbnailUrl?: string;
    requiresProxyPreview?: boolean;
  },
): BrowserHistoryEntry[] {
  if (params.incognito || !isSafeHttpUrl(params.url)) {
    return history;
  }
  const cleanUrl = params.url.trim();
  const normalized = normalizeUrlForMatch(cleanUrl);
  const cleanTitle = params.title.trim().slice(0, 72) || cleanUrl;
  const rawThumb = params.thumbnailUrl?.trim() ?? '';
  const safeThumb = rawThumb && isSafeHttpUrl(rawThumb) ? rawThumb : undefined;

  // Deduplicate immediate consecutive repeat visits
  if (history.length > 0 && normalizeUrlForMatch(history[0].url) === normalized) {
    const updatedHead: BrowserHistoryEntry = {
      ...history[0],
      title: cleanTitle,
      visitedAt: Date.now(),
      ...(safeThumb
        ? {
            thumbnailUrl: safeThumb,
            requiresProxyPreview: Boolean(params.requiresProxyPreview),
          }
        : {}),
    };
    return [updatedHead, ...history.slice(1)];
  }

  const entry: BrowserHistoryEntry = {
    id: nextDataId('hist'),
    title: cleanTitle,
    url: cleanUrl,
    visitedAt: Date.now(),
    ...(safeThumb
      ? {
          thumbnailUrl: safeThumb,
          requiresProxyPreview: Boolean(params.requiresProxyPreview),
        }
      : {}),
  };
  return [entry, ...history].slice(0, MAX_HISTORY_ENTRIES);
}

export function pushRecentlyClosedTab(
  recent: RecentlyClosedTabEntry[],
  tab: BrowserTab,
): RecentlyClosedTabEntry[] {
  if (tab.incognito || !isSafeHttpUrl(tab.url)) {
    return recent;
  }
  const entry: RecentlyClosedTabEntry = {
    id: nextDataId('rec'),
    title: tab.title.trim().slice(0, 54) || tab.url,
    queryInput: tab.queryInput,
    mode: tab.mode,
    kind: tab.kind,
    url: tab.url,
    closedAt: Date.now(),
  };
  const filtered = recent.filter(
    (item) => normalizeUrlForMatch(item.url) !== normalizeUrlForMatch(tab.url),
  );
  return [entry, ...filtered].slice(0, MAX_RECENT_CLOSED_TABS);
}

export function sanitizeBookmarks(raw: unknown): BrowserBookmarkItem[] {
  if (!Array.isArray(raw)) return [];
  const out: BrowserBookmarkItem[] = [];
  for (const item of raw.slice(0, MAX_BOOKMARKS)) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    if (
      typeof o.id !== 'string' ||
      typeof o.url !== 'string' ||
      !isSafeHttpUrl(o.url)
    ) {
      continue;
    }
    out.push({
      id: o.id,
      title:
        typeof o.title === 'string' && o.title.trim()
          ? o.title.trim().slice(0, 64)
          : o.url,
      url: o.url.trim(),
      createdAt:
        typeof o.createdAt === 'number' && Number.isFinite(o.createdAt)
          ? o.createdAt
          : Date.now(),
    });
  }
  return out;
}

export function sanitizeHistory(raw: unknown): BrowserHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: BrowserHistoryEntry[] = [];
  for (const item of raw.slice(0, MAX_HISTORY_ENTRIES)) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    if (
      typeof o.id !== 'string' ||
      typeof o.url !== 'string' ||
      !isSafeHttpUrl(o.url)
    ) {
      continue;
    }
    const rawThumb =
      typeof o.thumbnailUrl === 'string' ? o.thumbnailUrl.trim() : '';
    const safeThumb = rawThumb && isSafeHttpUrl(rawThumb) ? rawThumb : undefined;
    out.push({
      id: o.id,
      title:
        typeof o.title === 'string' && o.title.trim()
          ? o.title.trim().slice(0, 72)
          : o.url,
      url: o.url.trim(),
      visitedAt:
        typeof o.visitedAt === 'number' && Number.isFinite(o.visitedAt)
          ? o.visitedAt
          : Date.now(),
      ...(safeThumb
        ? {
            thumbnailUrl: safeThumb,
            requiresProxyPreview: Boolean(o.requiresProxyPreview),
          }
        : {}),
    });
  }
  return out;
}

export function sanitizeRecentlyClosed(raw: unknown): RecentlyClosedTabEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: RecentlyClosedTabEntry[] = [];
  for (const item of raw.slice(0, MAX_RECENT_CLOSED_TABS)) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    if (
      typeof o.id !== 'string' ||
      typeof o.url !== 'string' ||
      !isSafeHttpUrl(o.url)
    ) {
      continue;
    }
    out.push({
      id: o.id,
      title:
        typeof o.title === 'string' && o.title.trim()
          ? o.title.trim().slice(0, 54)
          : o.url,
      queryInput: typeof o.queryInput === 'string' ? o.queryInput : '',
      mode: o.mode === 'images' ? 'images' : 'web',
      kind: o.kind === 'website' ? 'website' : 'google',
      url: o.url.trim(),
      closedAt:
        typeof o.closedAt === 'number' && Number.isFinite(o.closedAt)
          ? o.closedAt
          : Date.now(),
    });
  }
  return out;
}

export function loadBookmarksFromStorage(): BrowserBookmarkItem[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    return raw ? sanitizeBookmarks(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function saveBookmarksToStorage(items: BrowserBookmarkItem[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota error
  }
}

export function loadHistoryFromStorage(): BrowserHistoryEntry[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? sanitizeHistory(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function saveHistoryToStorage(items: BrowserHistoryEntry[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota error
  }
}

export function loadRecentClosedFromStorage(): RecentlyClosedTabEntry[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(RECENT_TABS_STORAGE_KEY);
    return raw ? sanitizeRecentlyClosed(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function saveRecentClosedFromStorage(
  items: RecentlyClosedTabEntry[],
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(RECENT_TABS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota error
  }
}

export function formatShortRelativeTime(ts: number): string {
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'الآن';
  if (diffMin < 60) return `منذ ${diffMin} د`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `منذ ${diffHr} س`;
  const diffDays = Math.floor(diffHr / 24);
  return `منذ ${diffDays} ي`;
}

export function loadAiAutoCleanFromStorage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(AI_AUTO_CLEAN_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAiAutoCleanToStorage(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      AI_AUTO_CLEAN_STORAGE_KEY,
      enabled ? 'true' : 'false',
    );
  } catch {
    // ignore storage errors
  }
}

export function loadAiCleanedLogFromStorage(): AiCleanedRecord[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(AI_CLEANED_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is AiCleanedRecord =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.url === 'string' &&
          typeof item.reason === 'string',
      )
      .slice(0, MAX_AI_CLEANED_LOG);
  } catch {
    return [];
  }
}

export function saveAiCleanedLogToStorage(items: AiCleanedRecord[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      AI_CLEANED_LOG_KEY,
      JSON.stringify(items.slice(0, MAX_AI_CLEANED_LOG)),
    );
  } catch {
    // ignore storage errors
  }
}

export function loadAiPageDirectionFromStorage(): AiAutoPageDirection {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'off';
    const raw = window.localStorage.getItem(AI_PAGE_DIRECTION_STORAGE_KEY);
    if (raw === 'next' || raw === 'prev' || raw === 'off') {
      return raw;
    }
    return 'off';
  } catch {
    return 'off';
  }
}

export function saveAiPageDirectionToStorage(dir: AiAutoPageDirection): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(AI_PAGE_DIRECTION_STORAGE_KEY, dir);
  } catch {
    // ignore storage errors
  }
}

export function loadAiCleanSpeedFromStorage(): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return clampAiDeleteSpeedMs('normal');
    }
    return clampAiDeleteSpeedMs(
      window.localStorage.getItem(AI_CLEAN_SPEED_STORAGE_KEY),
    );
  } catch {
    return clampAiDeleteSpeedMs('normal');
  }
}

export function saveAiCleanSpeedToStorage(speedMs: number): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      AI_CLEAN_SPEED_STORAGE_KEY,
      String(clampAiDeleteSpeedMs(speedMs)),
    );
  } catch {
    // ignore storage errors
  }
}

export function loadAiPageSpeedFromStorage(): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return clampAiPageSpeedMs('normal');
    }
    return clampAiPageSpeedMs(
      window.localStorage.getItem(AI_PAGE_SPEED_STORAGE_KEY),
    );
  } catch {
    return clampAiPageSpeedMs('normal');
  }
}

export function saveAiPageSpeedToStorage(speedMs: number): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      AI_PAGE_SPEED_STORAGE_KEY,
      String(clampAiPageSpeedMs(speedMs)),
    );
  } catch {
    // ignore storage errors
  }
}

