import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  EyeOff,
  FileSearch,
  FolderPlus,
  Gauge,
  Globe,
  History,
  ImagePlus,
  LayoutGrid,
  MonitorSmartphone,
  PlusSquare,
  RotateCw,
  Settings,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  formatShortRelativeTime,
  type AiAutoPageDirection,
  type AiCleanedRecord,
  type BrowserBookmarkItem,
  type BrowserHistoryEntry,
  type RecentlyClosedTabEntry,
} from '../utils/browserData';
import {
  AI_DELETE_SPEED_MAX_MS,
  AI_DELETE_SPEED_MIN_MS,
  AI_DELETE_SPEED_STEP_MS,
  AI_PAGE_SPEED_MAX_MS,
  AI_PAGE_SPEED_MIN_MS,
  AI_PAGE_SPEED_STEP_MS,
  clampAiDeleteSpeedMs,
  clampAiPageSpeedMs,
  formatCountdownSeconds,
  getAiDeleteIntervalMs,
  getAiSpeedLabelAr,
  type AiLiveTimerState,
  type AiSpeedValue,
} from '../utils/pixivBookmarksCleaner';
import { buildProxyImageUrl } from '../utils/imageDownload';
import type { GoogleMode } from '../types/gallery';

const HistoryThumbnail: React.FC<{ item: BrowserHistoryEntry }> = ({ item }) => {
  const [failed, setFailed] = useState(false);

  let host = '';
  try {
    host = new URL(item.url).hostname.replace(/^www\./, '');
  } catch {
    host = '';
  }

  const rawThumb = item.thumbnailUrl;
  const imgSrc = rawThumb
    ? item.requiresProxyPreview
      ? buildProxyImageUrl(rawThumb, item.url)
      : rawThumb
    : host
      ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`
      : '';

  if (!imgSrc || failed) {
    return (
      <div
        data-testid="history-item-fallback"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-700/70 bg-zinc-900 text-zinc-400"
      >
        <Globe className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-zinc-700/70 bg-zinc-900">
      <img
        src={imgSrc}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        data-testid={rawThumb ? 'history-item-thumb' : 'history-item-favicon'}
        onError={() => setFailed(true)}
        className={
          rawThumb
            ? 'h-full w-full object-cover'
            : 'h-full w-full object-contain p-2.5'
        }
      />
    </div>
  );
};

type BrowserMenuPanel =
  | 'main'
  | 'history'
  | 'bookmarks'
  | 'recent'
  | 'site-controls'
  | 'ai-cleaner';

interface BrowserMenuSheetProps {
  currentUrl: string;
  currentTitle: string;
  mode: GoogleMode;
  isIncognito: boolean;
  isBookmarked: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  detectedImageCount: number;
  bookmarks: BrowserBookmarkItem[];
  history: BrowserHistoryEntry[];
  recentClosed: RecentlyClosedTabEntry[];
  aiAutoCleanEnabled?: boolean;
  aiPageDirection?: AiAutoPageDirection;
  aiDeleteSpeed?: AiSpeedValue;
  aiPageSpeed?: AiSpeedValue;
  aiTimerState?: AiLiveTimerState;
  aiCleanedLog?: AiCleanedRecord[];
  onToggleAiAutoClean?: () => void;
  onChangeAiPageDirection?: (dir: AiAutoPageDirection) => void;
  onChangeAiDeleteSpeed?: (speedMs: number) => void;
  onChangeAiPageSpeed?: (speedMs: number) => void;
  onScanSavedBookmarksAi?: () => Promise<{
    checked: number;
    removed: number;
    error?: string;
  }>;
  onReload: () => void;
  onGoBack: () => void;
  onGoForward: () => void;
  onToggleBookmark: () => void;
  onOpenDownloads: () => void;
  onNewTab: (incognito?: boolean) => void;
  onOpenGroupModal: () => void;
  onOpenHistoryUrl: (url: string, title?: string) => void;
  onDeleteBookmark: (bookmarkId: string) => void;
  onRestoreRecentTab: (entry: RecentlyClosedTabEntry) => void;
  onClearBrowsingData: () => void;
  onSelectMode: (mode: GoogleMode) => void;
  onTriggerScan: () => void;
  onShareCurrent: () => void;
  onOpenFindInPage: () => void;
  onOpenImgbb: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
}

export const BrowserMenuSheet: React.FC<BrowserMenuSheetProps> = ({
  currentUrl,
  currentTitle,
  mode,
  isIncognito,
  isBookmarked,
  canGoBack,
  canGoForward,
  detectedImageCount,
  bookmarks,
  history,
  recentClosed,
  aiAutoCleanEnabled = false,
  aiPageDirection = 'off',
  aiDeleteSpeed = 'normal',
  aiPageSpeed = 'normal',
  aiTimerState,
  aiCleanedLog = [],
  onToggleAiAutoClean,
  onChangeAiPageDirection,
  onChangeAiDeleteSpeed,
  onChangeAiPageSpeed,
  onScanSavedBookmarksAi,
  onReload,
  onGoBack,
  onGoForward,
  onToggleBookmark,
  onOpenDownloads,
  onNewTab,
  onOpenGroupModal,
  onOpenHistoryUrl,
  onDeleteBookmark,
  onRestoreRecentTab,
  onClearBrowsingData,
  onSelectMode,
  onTriggerScan,
  onShareCurrent,
  onOpenFindInPage,
  onOpenImgbb,
  onOpenSettings,
  onClose,
}) => {
  const [panel, setPanel] = useState<BrowserMenuPanel>('main');
  const [clearFeedback, setClearFeedback] = useState(false);
  const [aiScanBusy, setAiScanBusy] = useState(false);
  const [aiScanResult, setAiScanResult] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleClearData = () => {
    onClearBrowsingData();
    setClearFeedback(true);
    window.setTimeout(() => setClearFeedback(false), 2000);
  };

  const handleRunBookmarksScan = async () => {
    if (!onScanSavedBookmarksAi) return;
    setAiScanBusy(true);
    setAiScanResult(null);
    try {
      const res = await onScanSavedBookmarksAi();
      if (res.error) {
        setAiScanResult(res.error);
      } else if (res.removed > 0) {
        setAiScanResult(
          `تم فحص ${res.checked} إشارة وإزالة ${res.removed} إشارة محذوفة تلقائياً.`,
        );
      } else {
        setAiScanResult(`تم فحص ${res.checked} إشارة — جميعها متاحة وسليمة.`);
      }
    } finally {
      setAiScanBusy(false);
    }
  };

  const handleAnalyzeScreenshot = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiScanBusy(true);
    setAiScanResult(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (typeof reader.result !== 'string') {
          throw new Error('تعذر قراءة الصورة.');
        }
        const res = await fetch('/api/ai/analyze-bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ screenshotBase64: reader.result }),
        });
        const data = (await res.json().catch(() => null)) as {
          summaryAr?: string;
          detectedDeletedCount?: number;
          error?: string;
        } | null;
        if (!res.ok || data?.error) {
          throw new Error(data?.error || 'تعذر تحليل الصورة عبر الذكاء الاصطناعي.');
        }
        setAiScanResult(
          `${data?.summaryAr ?? 'تم التحليل.'} (البطاقات المحذوفة المرصودة: ${data?.detectedDeletedCount ?? 0})`,
        );
      } catch (err) {
        setAiScanResult(
          err instanceof Error ? err.message : 'تعذر تحليل الصورة حالياً.',
        );
      } finally {
        setAiScanBusy(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      data-testid="browser-menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="قائمة المتصفح"
      className="fixed inset-0 z-50 flex items-end justify-start bg-black/55 px-2.5 pb-[64px] pt-3 sm:px-4 sm:pb-[68px]"
      onClick={onClose}
    >
      <div
        data-testid="browser-menu-sheet"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[calc(100vh-84px)] w-full max-w-[330px] flex-col overflow-hidden rounded-3xl border border-zinc-700/70 bg-[#252730] text-zinc-100 shadow-2xl"
      >
        {panel === 'main' ? (
          <>
            {/* Top Circular Quick Actions Bar (Chrome Android Style) */}
            <div className="flex items-center justify-between gap-2 border-b border-zinc-700/60 px-4 py-3.5">
              <button
                type="button"
                data-testid="menu-action-reload"
                onClick={() => {
                  onReload();
                  onClose();
                }}
                aria-label="إعادة تحميل"
                title="إعادة تحميل"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#323542] text-zinc-100 transition-colors hover:bg-[#3F4354]"
              >
                <RotateCw className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="menu-action-download"
                onClick={() => {
                  onOpenDownloads();
                  onClose();
                }}
                aria-label="تنزيل الصور المكتشفة"
                title="تنزيل الصور المكتشفة"
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#323542] text-zinc-100 transition-colors hover:bg-[#3F4354]"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                {detectedImageCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[9px] font-bold text-white tabular-nums">
                    {detectedImageCount > 99 ? '99+' : detectedImageCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="menu-action-bookmark"
                onClick={onToggleBookmark}
                aria-label={isBookmarked ? 'إزالة الإشارة المرجعية' : 'إضافة للإشارات المرجعية'}
                title={isBookmarked ? 'إزالة من الإشارات' : 'إضافة إلى الإشارات'}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                  isBookmarked
                    ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
                    : 'bg-[#323542] text-zinc-100 hover:bg-[#3F4354]'
                }`}
              >
                <Star
                  className={`h-5 w-5 ${isBookmarked ? 'fill-amber-400' : ''}`}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                data-testid="menu-action-forward"
                onClick={() => {
                  onGoForward();
                  onClose();
                }}
                disabled={!canGoForward}
                aria-label="تقدم"
                title="تقدم"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#323542] text-zinc-100 transition-colors hover:bg-[#3F4354] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="menu-action-back"
                onClick={() => {
                  onGoBack();
                  onClose();
                }}
                disabled={!canGoBack}
                aria-label="رجوع"
                title="رجوع"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#323542] text-zinc-100 transition-colors hover:bg-[#3F4354] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Chrome-Style Menu Rows */}
            <div className="flex-1 overflow-y-auto py-1.5 text-sm">
              {/* Group 1: Tabs & Groups */}
              <button
                type="button"
                data-testid="menu-new-tab-btn"
                onClick={() => {
                  onNewTab(false);
                  onClose();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <PlusSquare className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">علامة تبويب جديدة</span>
              </button>

              <button
                type="button"
                data-testid="menu-incognito-tab-btn"
                onClick={() => {
                  onNewTab(true);
                  onClose();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <EyeOff className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">علامة تبويب للتصفّح المتخفي</span>
              </button>

              <button
                type="button"
                data-testid="menu-move-to-group-btn"
                onClick={() => {
                  onClose();
                  onOpenGroupModal();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <LayoutGrid className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">نقل علامة التبويب إلى المجموعة</span>
              </button>

              <div className="my-1.5 border-t border-zinc-700/60" />

              {/* Group 2: History, Clear Data, Site Controls */}
              <button
                type="button"
                data-testid="menu-history-btn"
                onClick={() => setPanel('history')}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <History className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">السجل</span>
                {history.length > 0 && (
                  <span className="text-xs text-zinc-400 tabular-nums">
                    {history.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="menu-clear-data-btn"
                onClick={handleClearData}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <Trash2 className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">
                  {clearFeedback ? 'تم حذف بيانات التصفّح ✓' : 'حذف بيانات التصفّح'}
                </span>
              </button>

              <button
                type="button"
                data-testid="menu-site-controls-btn"
                onClick={() => setPanel('site-controls')}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <SlidersHorizontal className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">عناصر التحكّم في الموقع</span>
              </button>

              <button
                type="button"
                data-testid="menu-ai-cleaner-btn"
                onClick={() => setPanel('ai-cleaner')}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <Sparkles
                  className={`h-5 w-5 shrink-0 ${
                    aiAutoCleanEnabled ? 'text-emerald-400' : 'text-zinc-300'
                  }`}
                  aria-hidden="true"
                />
                <span className="flex-1 font-medium">تنظيف AI التلقائي للمحذوفات</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    aiAutoCleanEnabled
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-zinc-700/70 text-zinc-400'
                  }`}
                >
                  {aiAutoCleanEnabled ? 'مفعّل' : 'متوقف'}
                </span>
              </button>

              <div className="my-1.5 border-t border-zinc-700/60" />

              {/* Group 3: Downloads, Bookmarks, Recent Tabs */}
              <button
                type="button"
                data-testid="menu-downloads-btn"
                onClick={() => {
                  onOpenDownloads();
                  onClose();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">عمليات التنزيل</span>
                {detectedImageCount > 0 && (
                  <span className="text-xs font-semibold text-[#A8C7FA] tabular-nums">
                    {detectedImageCount} صورة
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="menu-bookmarks-btn"
                onClick={() => setPanel('bookmarks')}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <Star className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">الإشارات المرجعية</span>
                {bookmarks.length > 0 && (
                  <span className="text-xs text-zinc-400 tabular-nums">
                    {bookmarks.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="menu-recent-tabs-btn"
                onClick={() => setPanel('recent')}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <MonitorSmartphone className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">علامات التبويب الأخيرة</span>
                {recentClosed.length > 0 && (
                  <span className="text-xs text-zinc-400 tabular-nums">
                    {recentClosed.length}
                  </span>
                )}
              </button>

              <div className="my-1.5 border-t border-zinc-700/60" />

              {/* Group 4: Share, Find in page, Settings */}
              <button
                type="button"
                data-testid="menu-share-btn"
                onClick={() => {
                  onShareCurrent();
                  onClose();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <Share2 className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">مشاركة...</span>
              </button>

              <button
                type="button"
                data-testid="menu-find-in-page-btn"
                onClick={() => {
                  onOpenFindInPage();
                  onClose();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <FileSearch className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">البحث في الصفحة</span>
              </button>

              <button
                type="button"
                data-testid="menu-settings-btn"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-right transition-colors hover:bg-white/5"
              >
                <Settings className="h-5 w-5 shrink-0 text-zinc-300" aria-hidden="true" />
                <span className="flex-1 font-medium">الإعدادات ومعلومات التطبيق</span>
              </button>
            </div>
          </>
        ) : (
          /* Sub-Panel Views (History / Bookmarks / Recent Closed / Site Controls) */
          <div className="flex max-h-[82vh] flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-zinc-700/60 px-4 py-3">
              <button
                type="button"
                data-testid="menu-subpanel-back"
                onClick={() => setPanel('main')}
                className="inline-flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                <span>القائمة</span>
              </button>

              <h2 className="text-sm font-bold text-white">
                {panel === 'history'
                  ? 'السجل'
                  : panel === 'bookmarks'
                    ? 'الإشارات المرجعية'
                    : panel === 'recent'
                      ? 'علامات التبويب الأخيرة'
                      : panel === 'ai-cleaner'
                        ? 'تنظيف AI التلقائي'
                        : 'عناصر التحكّم في الموقع'}
              </h2>

              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {panel === 'history' && (
                <div className="space-y-1.5">
                  {history.length === 0 ? (
                    <p className="py-10 text-center text-xs text-zinc-400">
                      لا يوجد سجل تصفح بعد (تبويبات التصفح المتخفي لا تُحفظ هنا).
                    </p>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleClearData}
                        className="mb-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-950/30 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-950/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>مسح السجل بالكامل</span>
                      </button>
                      {history.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          data-testid="history-entry-row"
                          onClick={() => {
                            onOpenHistoryUrl(item.url, item.title);
                            onClose();
                          }}
                          className="flex w-full items-center gap-3 rounded-xl bg-[#2E303B] px-3 py-2 text-right transition-colors hover:bg-[#383B49]"
                        >
                          <HistoryThumbnail item={item} />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-xs font-semibold text-white">
                                {item.title}
                              </span>
                              <span className="shrink-0 text-[10px] text-zinc-400">
                                {formatShortRelativeTime(item.visitedAt)}
                              </span>
                            </div>
                            <span
                              dir="ltr"
                              className="block truncate text-[11px] text-zinc-400"
                            >
                              {item.url}
                            </span>
                          </div>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}

              {panel === 'bookmarks' && (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={onToggleBookmark}
                    className="mb-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isBookmarked
                        ? 'إزالة الصفحة الحالية من الإشارات'
                        : 'حفظ الصفحة الحالية في الإشارات'}
                    </span>
                  </button>

                  {bookmarks.length === 0 ? (
                    <p className="py-8 text-center text-xs text-zinc-400">
                      لا توجد إشارات مرجعية محفوظة بعد.
                    </p>
                  ) : (
                    bookmarks.map((bm) => (
                      <div
                        key={bm.id}
                        className="flex items-center gap-2 rounded-xl bg-[#2E303B] px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onOpenHistoryUrl(bm.url, bm.title);
                            onClose();
                          }}
                          className="min-w-0 flex-1 text-right"
                        >
                          <p className="truncate text-xs font-semibold text-white">
                            {bm.title}
                          </p>
                          <p dir="ltr" className="truncate text-[11px] text-zinc-400">
                            {bm.url}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBookmark(bm.id)}
                          aria-label={`حذف ${bm.title}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-rose-600/80 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {panel === 'recent' && (
                <div className="space-y-1.5">
                  {recentClosed.length === 0 ? (
                    <p className="py-10 text-center text-xs text-zinc-400">
                      لا توجد علامات تبويب مغلقة حديثاً.
                    </p>
                  ) : (
                    recentClosed.map((rec) => (
                      <button
                        key={rec.id}
                        type="button"
                        onClick={() => {
                          onRestoreRecentTab(rec);
                          onClose();
                        }}
                        className="flex w-full flex-col gap-0.5 rounded-xl bg-[#2E303B] px-3 py-2.5 text-right transition-colors hover:bg-[#383B49]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-white">
                            {rec.title}
                          </span>
                          <span className="shrink-0 text-[10px] text-[#A8C7FA]">
                            استعادة · {formatShortRelativeTime(rec.closedAt)}
                          </span>
                        </div>
                        <span dir="ltr" className="truncate text-[11px] text-zinc-400">
                          {rec.url}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}

              {panel === 'site-controls' && (
                <div className="space-y-2.5 text-xs">
                  <div className="rounded-xl bg-[#2E303B] p-3">
                    <p className="font-bold text-white">{currentTitle}</p>
                    <p dir="ltr" className="mt-1 truncate text-[11px] text-zinc-400">
                      {currentUrl}
                    </p>
                    {isIncognito && (
                      <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                        <EyeOff className="h-3 w-3" aria-hidden="true" />
                        <span>وضع التصفّح المتخفي مفعل</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onTriggerScan();
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-xl bg-[#2E303B] px-3.5 py-2.5 font-semibold text-zinc-100 hover:bg-[#383B49]"
                  >
                    <span>إعادة فحص صور الصفحة</span>
                    <RotateCw className="h-4 w-4 text-[#A8C7FA]" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectMode(mode === 'images' ? 'web' : 'images');
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-xl bg-[#2E303B] px-3.5 py-2.5 font-semibold text-zinc-100 hover:bg-[#383B49]"
                  >
                    <span>
                      وضع البحث:{' '}
                      <strong className="text-[#A8C7FA]">
                        {mode === 'images' ? 'صور جوجل' : 'الويب العام'}
                      </strong>
                    </span>
                    <Globe className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenImgbb();
                    }}
                    className="flex w-full items-center justify-between rounded-xl bg-[#2E303B] px-3.5 py-2.5 font-semibold text-zinc-100 hover:bg-[#383B49]"
                  >
                    <span>الرفع إلى ImgBB</span>
                    <ImagePlus className="h-4 w-4 text-[#A8C7FA]" aria-hidden="true" />
                  </button>

                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="flex w-full items-center justify-between rounded-xl bg-[#2E303B] px-3.5 py-2.5 font-semibold text-zinc-100 hover:bg-[#383B49]"
                  >
                    <span>فتح الصفحة في متصفح خارجي</span>
                    <ExternalLink className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenGroupModal();
                    }}
                    className="flex w-full items-center justify-between rounded-xl bg-[#2E303B] px-3.5 py-2.5 font-semibold text-zinc-100 hover:bg-[#383B49]"
                  >
                    <span>نقل التبويب إلى مجموعة</span>
                    <FolderPlus className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                  </button>
                </div>
              )}

              {panel === 'ai-cleaner' && (
                <div className="space-y-3 text-xs">
                  <div className="space-y-2.5 rounded-xl border border-zinc-700/70 bg-[#2E303B] p-3.5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-white">
                          التشغيل التلقائي AI
                        </p>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            aiAutoCleanEnabled
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-zinc-700/80 text-zinc-300'
                          }`}
                        >
                          {aiAutoCleanEnabled ? 'قيد التشغيل' : 'متوقف'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                        يعثر تلقائياً على الصور المحذوفة أو الخاصة (削除済み) في المفضلة ويزيل زر القلب مع الحفاظ على الصور السليمة.
                      </p>
                    </div>

                    {/* Visual Countdown Timer & Speed Meter Card */}
                    {(() => {
                      const active = Boolean(aiTimerState && aiTimerState.phase !== 'idle');
                      const pct =
                        aiTimerState && aiTimerState.totalMs > 0
                          ? Math.min(
                              100,
                              Math.max(
                                0,
                                Math.round(
                                  ((aiTimerState.totalMs - aiTimerState.remainingMs) /
                                    aiTimerState.totalMs) *
                                    100,
                                ),
                              ),
                            )
                          : 0;
                      return (
                        <div
                          data-testid="menu-ai-timer-card"
                          className="rounded-lg border border-zinc-700/80 bg-[#20222B] p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                              <Clock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                              <span>
                                {aiTimerState?.phase === 'loading_page'
                                  ? 'انتظار اكتمال تحميل الصفحة...'
                                  : active && aiTimerState?.phase === 'searching'
                                    ? 'جاري التمرير والبحث في الصفحة...'
                                    : active && aiTimerState?.phase === 'deleting'
                                      ? `مؤقت الحذف (${aiTimerState.pendingCount})`
                                      : active && aiTimerState?.phase === 'paginating'
                                        ? `مؤقت الانتقال (${aiTimerState.targetDirection === 'prev' ? 'السابق' : 'التالي'})`
                                        : aiAutoCleanEnabled
                                          ? 'المراقبة التلقائية نشطة'
                                          : 'مؤقت التنظيف'}
                              </span>
                            </span>
                            <span
                              dir="ltr"
                              className="font-mono text-[11px] font-bold text-emerald-300 tabular-nums"
                            >
                              {active && aiTimerState
                                ? formatCountdownSeconds(aiTimerState.remainingMs)
                                : formatCountdownSeconds(getAiDeleteIntervalMs(aiDeleteSpeed))}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                            <div
                              className={`h-full rounded-full transition-all duration-100 ${
                                aiTimerState?.phase === 'loading_page'
                                  ? 'bg-cyan-400'
                                  : aiTimerState?.phase === 'paginating'
                                    ? 'bg-[#3B82F6]'
                                    : 'bg-emerald-400'
                              }`}
                              style={{ width: `${active ? pct : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}

                    {onToggleAiAutoClean && (
                      <button
                        type="button"
                        data-testid="ai-cleaner-panel-toggle"
                        onClick={onToggleAiAutoClean}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                          aiAutoCleanEnabled
                            ? 'bg-rose-600 text-white hover:bg-rose-500'
                            : 'bg-emerald-600 text-white hover:bg-emerald-500'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {aiAutoCleanEnabled ? 'إيقاف التلقائي AI' : 'تفعيل التلقائي AI'}
                        </span>
                      </button>
                    )}

                    {onChangeAiDeleteSpeed && (() => {
                      const deleteMs = clampAiDeleteSpeedMs(aiDeleteSpeed);
                      return (
                        <div className="space-y-1.5 border-t border-zinc-700/60 pt-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-300">
                              <Gauge className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                              <span>التحكم بسرعة الحذف:</span>
                            </span>
                            <span
                              data-testid="menu-ai-delete-speed-value"
                              className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300 tabular-nums"
                            >
                              <span>{getAiSpeedLabelAr(deleteMs)}</span>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" className="font-mono">{formatCountdownSeconds(deleteMs)}</span>
                            </span>
                          </div>
                          <input
                            type="range"
                            data-testid="menu-ai-delete-speed-slider"
                            aria-label="سرعة حذف المحذوفات"
                            min={AI_DELETE_SPEED_MIN_MS}
                            max={AI_DELETE_SPEED_MAX_MS}
                            step={AI_DELETE_SPEED_STEP_MS}
                            value={deleteMs}
                            onChange={(e) => onChangeAiDeleteSpeed(Number(e.target.value))}
                            className="h-2 w-full cursor-pointer accent-amber-400"
                          />
                          <div className="flex items-center justify-between text-[10px] text-zinc-400">
                            <span>سريع ({formatCountdownSeconds(AI_DELETE_SPEED_MIN_MS)})</span>
                            <span>بطيء ({formatCountdownSeconds(AI_DELETE_SPEED_MAX_MS)})</span>
                          </div>
                        </div>
                      );
                    })()}

                    {onChangeAiPageDirection && (
                      <div className="space-y-1.5 border-t border-zinc-700/60 pt-2.5">
                        <p className="text-[11px] font-semibold text-zinc-300">
                          الانتقال التلقائي بعد تنظيف الصفحة:
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            data-testid="menu-ai-page-prev"
                            onClick={() => onChangeAiPageDirection('prev')}
                            className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors ${
                              aiPageDirection === 'prev'
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-[#232530] text-zinc-300 hover:bg-zinc-700'
                            }`}
                          >
                            السابق
                          </button>
                          <button
                            type="button"
                            data-testid="menu-ai-page-off"
                            onClick={() => onChangeAiPageDirection('off')}
                            className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors ${
                              aiPageDirection === 'off'
                                ? 'bg-zinc-600 text-white'
                                : 'bg-[#232530] text-zinc-300 hover:bg-zinc-700'
                            }`}
                          >
                            بدون تنقل
                          </button>
                          <button
                            type="button"
                            data-testid="menu-ai-page-next"
                            onClick={() => onChangeAiPageDirection('next')}
                            className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors ${
                              aiPageDirection === 'next'
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-[#232530] text-zinc-300 hover:bg-zinc-700'
                            }`}
                          >
                            التالي
                          </button>
                        </div>

                        {onChangeAiPageSpeed && (() => {
                          const pageMs = clampAiPageSpeedMs(aiPageSpeed);
                          return (
                            <div className="space-y-1 pt-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-semibold text-zinc-400">
                                  سرعة التنقل بين الصفحات:
                                </span>
                                <span
                                  data-testid="menu-ai-page-speed-value"
                                  className="inline-flex items-center gap-1 rounded-md bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-300 tabular-nums"
                                >
                                  <span>{getAiSpeedLabelAr(pageMs)}</span>
                                  <span aria-hidden="true">·</span>
                                  <span dir="ltr" className="font-mono">{formatCountdownSeconds(pageMs)}</span>
                                </span>
                              </div>
                              <input
                                type="range"
                                data-testid="menu-ai-page-speed-slider"
                                aria-label="سرعة التنقل التلقائي بين الصفحات"
                                min={AI_PAGE_SPEED_MIN_MS}
                                max={AI_PAGE_SPEED_MAX_MS}
                                step={AI_PAGE_SPEED_STEP_MS}
                                value={pageMs}
                                onChange={(e) => onChangeAiPageSpeed(Number(e.target.value))}
                                className="h-2 w-full cursor-pointer accent-[#3B82F6]"
                              />
                              <div className="flex items-center justify-between text-[10px] text-zinc-500">
                                <span>سريع ({formatCountdownSeconds(AI_PAGE_SPEED_MIN_MS)})</span>
                                <span>بطيء ({formatCountdownSeconds(AI_PAGE_SPEED_MAX_MS)})</span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {onScanSavedBookmarksAi && (
                    <button
                      type="button"
                      data-testid="ai-scan-bookmarks-btn"
                      disabled={aiScanBusy}
                      onClick={handleRunBookmarksScan}
                      className="flex w-full items-center justify-between rounded-xl bg-[#2563EB] px-3.5 py-2.5 font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
                    >
                      <span>فحص وإزالة المحذوفات من إشاراتي ({bookmarks.length})</span>
                      <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  )}

                  <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-zinc-700 bg-[#2E303B] px-3.5 py-2.5 font-semibold text-zinc-100 hover:bg-[#383B49]">
                    <span>فحص لقطة شاشة المفضلة عبر Gemini AI</span>
                    <Upload className="h-4 w-4 text-[#A8C7FA]" aria-hidden="true" />
                    <input
                      type="file"
                      accept="image/*"
                      data-testid="ai-screenshot-input"
                      onChange={handleAnalyzeScreenshot}
                      className="sr-only"
                    />
                  </label>

                  {aiScanBusy && (
                    <p className="rounded-xl bg-zinc-800 px-3 py-2 text-center text-[11px] text-zinc-300">
                      جاري الفحص الذكي بالذكاء الاصطناعي...
                    </p>
                  )}

                  {aiScanResult && (
                    <p
                      data-testid="ai-cleaner-scan-result"
                      className="rounded-xl border border-emerald-500/30 bg-emerald-950/35 px-3 py-2 text-[11px] leading-relaxed text-emerald-200"
                    >
                      {aiScanResult}
                    </p>
                  )}

                  {aiCleanedLog.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-bold text-zinc-400">
                        سجل العناصر المنظفة ({aiCleanedLog.length})
                      </p>
                      {aiCleanedLog.slice(0, 6).map((item) => (
                        <div
                          key={`${item.id}-${item.cleanedAt}`}
                          className="rounded-lg bg-[#2E303B] px-3 py-2"
                        >
                          <p className="truncate text-[11px] font-semibold text-white">
                            {item.title}
                          </p>
                          <p className="truncate text-[10px] text-emerald-300">
                            {item.reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
