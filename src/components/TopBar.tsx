import React from 'react';
import {
  Bookmark,
  Download,
  ExternalLink,
  EyeOff,
  Globe,
  RefreshCw,
  Search,
  Settings,
  Smartphone,
  Sparkles,
  Square,
} from 'lucide-react';
import type { GoogleMode } from '../types/gallery';

interface TopBarProps {
  mode: GoogleMode;
  queryInput: string;
  externalUrl: string;
  isWebsite: boolean;
  isIncognito: boolean;
  isBookmarked: boolean;
  canScanImages: boolean;
  hasScannedImages: boolean;
  imageCount: number;
  scanning: boolean;
  isInstallable?: boolean;
  liveTaskLabel?: string | null;
  liveTaskProgressPct?: number | null;
  onStopLiveTask?: () => void;
  onQueryChange: (nextValue: string) => void;
  onPasteUrl: (pastedUrl: string) => void;
  onSubmitSearch: (e: React.FormEvent) => void;
  onSelectMode: (mode: GoogleMode) => void;
  onReload: () => void;
  onToggleBookmark: () => void;
  onOpenSelection: () => void;
  onOpenMobileApp: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  mode,
  queryInput,
  externalUrl,
  isWebsite,
  isIncognito,
  isBookmarked,
  canScanImages,
  hasScannedImages,
  imageCount,
  scanning,
  isInstallable = false,
  liveTaskLabel = null,
  liveTaskProgressPct = null,
  onStopLiveTask,
  onQueryChange,
  onPasteUrl,
  onSubmitSearch,
  onSelectMode,
  onReload,
  onToggleBookmark,
  onOpenSelection,
  onOpenMobileApp,
  onOpenSettings,
}) => {
  const canOpenSelection = !scanning && canScanImages;

  return (
    <header
      className={`shrink-0 border-b transition-colors ${
        isIncognito
          ? 'border-indigo-500/20 bg-[#141622] text-zinc-100'
          : 'border-white/10 bg-[#12141C] text-zinc-100'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-1.5 px-2 py-1 sm:gap-4 sm:px-5 sm:py-2">
        {/* Zone 1: Compact App Brand (single-line wordmark) */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectMode('web');
          }}
          className="font-display hidden shrink-0 items-center gap-2 whitespace-nowrap text-base font-bold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6] md:inline-flex"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-xs font-extrabold text-white shadow-sm shadow-blue-600/30"
          >
            أ
          </span>
          <span>أفق للصور</span>
        </a>

        {/* Zone 2: Native App Capsule Address Bar + Inline Mode Switch + Bookmark/Reload */}
        <form
          onSubmit={onSubmitSearch}
          role="search"
          aria-label="فتح موقع أو البحث في جوجل"
          className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2"
        >
          <button
            type="button"
            onClick={onReload}
            aria-label="تحديث الصفحة"
            title="تحديث الصفحة"
            data-testid="topbar-reload-btn"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white active:scale-95 sm:h-10 sm:w-10"
          >
            <RefreshCw
              className={`h-4 w-4 ${scanning ? 'animate-spin text-sky-400' : ''}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'إزالة من الإشارات المرجعية' : 'حفظ في الإشارات المرجعية'}
            title={isBookmarked ? 'إزالة من الإشارات' : 'إضافة إشارة مرجعية'}
            data-testid="topbar-bookmark-btn"
            className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors sm:inline-flex ${
              isBookmarked
                ? 'bg-[#2563EB]/20 text-sky-400'
                : 'text-zinc-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>

          {/* Capsule URL / Search Input (matches Android top address capsule) */}
          <div
            className={`relative flex min-w-0 flex-1 items-center rounded-full border px-2 transition-colors ${
              isIncognito
                ? 'border-indigo-400/35 bg-[#1D2030] focus-within:border-indigo-400'
                : 'border-white/10 bg-[#1B1E29] focus-within:border-[#3B82F6] focus-within:bg-[#202432]'
            }`}
          >
            <label htmlFor="google-search-input" className="sr-only">
              أدخل رابط موقع أو ابحث في جوجل
            </label>

            <span className="pointer-events-none flex h-8 w-6 shrink-0 items-center justify-center sm:h-9 sm:w-7">
              {isIncognito ? (
                <EyeOff className="h-3.5 w-3.5 text-indigo-300 sm:h-4 sm:w-4" aria-hidden="true" />
              ) : isWebsite ? (
                <Globe className="h-3.5 w-3.5 text-sky-400 sm:h-4 sm:w-4" aria-hidden="true" />
              ) : (
                <Search className="h-3.5 w-3.5 text-zinc-400 sm:h-4 sm:w-4" aria-hidden="true" />
              )}
            </span>

            <input
              id="google-search-input"
              type="search"
              value={queryInput}
              onChange={(e) => onQueryChange(e.target.value)}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData('text').trim();
                if (pasted) {
                  onPasteUrl(pasted);
                }
              }}
              placeholder={
                isIncognito
                  ? 'تصفّح متخفي — ابحث أو أدخل رابطاً...'
                  : 'ابحث أو أدخل رابط الموقع...'
              }
              className="h-8 min-w-0 flex-1 bg-transparent px-1 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none sm:h-9 sm:px-1.5 sm:text-sm"
            />

            {/* Segmented Mode Control (الكل / الصور) */}
            <div className="hidden shrink-0 items-center rounded-full bg-[#12141C] p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => onSelectMode('web')}
                className={`min-h-[28px] whitespace-nowrap rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                  mode === 'web'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                الكل
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('images')}
                className={`min-h-[28px] whitespace-nowrap rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                  mode === 'images'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                الصور
              </button>
            </div>

            <button
              type="submit"
              className="mr-1 inline-flex h-7 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#2563EB] px-3 text-[11px] font-bold text-white transition-colors hover:bg-[#1D4ED8] active:scale-95"
            >
              فتح
            </button>
          </div>
        </form>

        {/* Zone 3: App Actions & Primary CTA */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="فتح في متصفح خارجي"
            title="فتح خارجي"
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onOpenMobileApp}
            data-testid="topbar-mobile-app-btn"
            aria-label={isInstallable ? 'تثبيت التطبيق' : 'تطبيق الهاتف (APK)'}
            title={isInstallable ? 'تثبيت التطبيق' : 'تطبيق الهاتف والأندرويد APK'}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-[#1B1E29] px-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-[#252A38] hover:text-white sm:h-10 sm:px-3"
          >
            <Smartphone
              className={`h-4 w-4 shrink-0 ${isInstallable ? 'text-sky-400' : 'text-zinc-300'}`}
              aria-hidden="true"
            />
            <span className="hidden md:inline">
              {isInstallable ? 'تثبيت التطبيق' : 'تطبيق الهاتف'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            data-testid="topbar-settings-btn"
            aria-label="الإعدادات ومعلومات التطبيق"
            title="الإعدادات ومعلومات التطبيق"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1B1E29] text-zinc-200 transition-colors hover:bg-[#252A38] hover:text-white sm:h-10 sm:w-10"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenSelection}
            disabled={!canOpenSelection}
            data-testid="topbar-open-images-btn"
            className="hidden min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-blue-600/30 transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] disabled:cursor-not-allowed disabled:bg-[#1B1E29] disabled:text-zinc-500 sm:inline-flex"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {hasScannedImages && imageCount > 0 ? (
                <>
                  عرض الصور (<span className="tabular-nums">{imageCount}</span>)
                </>
              ) : (
                'عرض الصور'
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Manus-Style Live Task Strip (appears only when an AI / scan / cursor task is active) */}
      {liveTaskLabel && (
        <div
          role="status"
          data-testid="manus-live-task-strip"
          className="border-t border-sky-500/20 bg-[#141A29] px-3 py-1.5"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-xs">
            <div className="flex min-w-0 items-center gap-2 text-sky-100">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
              <span className="truncate font-semibold">{liveTaskLabel}</span>
            </div>

            {onStopLiveTask && (
              <button
                type="button"
                onClick={onStopLiveTask}
                data-testid="manus-stop-task-btn"
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-rose-500/80"
              >
                <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                <span>إيقاف</span>
              </button>
            )}
          </div>
          {typeof liveTaskProgressPct === 'number' && (
            <div className="mx-auto mt-1 h-1 max-w-7xl overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8] transition-all duration-150"
                style={{ width: `${Math.max(4, Math.min(100, liveTaskProgressPct))}%` }}
              />
            </div>
          )}
        </div>
      )}
    </header>
  );
};
