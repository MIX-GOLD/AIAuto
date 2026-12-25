import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  EyeOff,
  FolderOpen,
  FolderPlus,
  Gauge,
  Home,
  ImagePlus,
  Loader2,
  MoreVertical,
  MousePointerClick,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  TAB_GROUP_COLORS,
  getFaviconUrlForTab,
  getTabMonogram,
  type BrowserTab,
  type BrowserTabGroup,
} from '../utils/browserTabs';
import {
  AI_DELETE_SPEED_MAX_MS,
  AI_DELETE_SPEED_MIN_MS,
  AI_DELETE_SPEED_STEP_MS,
  AI_PAGE_SPEED_MAX_MS,
  AI_PAGE_SPEED_MIN_MS,
  AI_PAGE_SPEED_STEP_MS,
  buildQuickStepPageUrl,
  clampAiDeleteSpeedMs,
  clampAiPageSpeedMs,
  formatCountdownSeconds,
  getAiDeleteIntervalMs,
  getAiSpeedLabelAr,
  getPixivPageNumber,
  type AiAutoPageDirection,
  type AiLiveTimerState,
  type AiSpeedValue,
} from '../utils/pixivBookmarksCleaner';
import type { AiAutoMode } from '../utils/pixivAutoFolder';
import { getAutomationChainStatus } from '../utils/aiAutomationPipeline';

interface BottomTabBarProps {
  tabs: BrowserTab[];
  groups: BrowserTabGroup[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onNewTab: (groupId?: string | null) => void;
  onCloseTab: (tabId: string) => void;
  onToggleGroupCollapsed: (groupId: string) => void;
  onOpenGroupModal: (targetTabId?: string) => void;
  onOpenTabSwitcher: () => void;
  onOpenBrowserMenu: () => void;
  // Android App Action Dock props
  canScanImages?: boolean;
  hasScannedImages?: boolean;
  imageCount?: number;
  scanning?: boolean;
  canGoBack?: boolean;
  canGoForward?: boolean;
  onOpenSelection?: () => void;
  onGoHome?: () => void;
  onGoBack?: () => void;
  onGoForward?: () => void;
  onOpenImgbbModal?: () => void;
  onRunManusCursorTour?: () => void;
  // AI automation props
  aiAutoMode?: AiAutoMode;
  onChangeAiAutoMode?: (mode: AiAutoMode) => void;
  aiAutoFolderEnabled?: boolean;
  onToggleAiAutoFolder?: () => void;
  aiAutoImgbbAlbumEnabled?: boolean;
  onToggleAiAutoImgbbAlbum?: () => void;
  imgbbProfileUrl?: string;
  onChangeImgbbProfileUrl?: (url: string) => void;
  onRunAiCreatePixivFolderNow?: () => void;
  onOpenPixivFilesModal?: () => void;
  pixivFoldersCount?: number;
  canCreateFolderFromCurrentPage?: boolean;
  aiAutoCleanEnabled?: boolean;
  aiCleanedCount?: number;
  aiPageDirection?: AiAutoPageDirection;
  aiDeleteSpeed?: AiSpeedValue;
  aiPageSpeed?: AiSpeedValue;
  aiTimerState?: AiLiveTimerState;
  currentUrl?: string;
  onToggleAiAutoClean?: () => void;
  onToggleAllAiLinked?: () => void;
  onChangeAiPageDirection?: (dir: AiAutoPageDirection) => void;
  onChangeAiDeleteSpeed?: (speedMs: number) => void;
  onChangeAiPageSpeed?: (speedMs: number) => void;
  onNavigateUrl?: (url: string) => void;
}

interface CircularTabButtonProps {
  tab: BrowserTab;
  isActive: boolean;
  ringColorHex?: string;
  onSelect: () => void;
  onClose: () => void;
  innerRef?: React.Ref<HTMLDivElement>;
}

const CircularTabButton: React.FC<CircularTabButtonProps> = ({
  tab,
  isActive,
  ringColorHex,
  onSelect,
  onClose,
  innerRef,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const faviconUrl = getFaviconUrlForTab(tab);
  const monogram = getTabMonogram(tab);

  useEffect(() => {
    setImgFailed(false);
  }, [faviconUrl]);

  const activeRingColor = ringColorHex || '#60A5FA';

  return (
    <div
      ref={innerRef}
      data-testid={`bottom-tab-${tab.id}`}
      data-active={isActive ? 'true' : 'false'}
      className="relative inline-flex shrink-0 items-center justify-center"
    >
      <button
        type="button"
        onClick={onSelect}
        aria-label={tab.title}
        title={tab.title}
        style={
          isActive
            ? {
                boxShadow: `0 0 0 2px ${activeRingColor}`,
              }
            : undefined
        }
        className={`relative inline-flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] sm:h-9 sm:w-9 ${
          isActive
            ? 'bg-[#2B2E3B] ring-1 ring-white/20'
            : 'bg-[#222530] hover:bg-[#313440]'
        }`}
      >
        <span className="inline-flex h-4.5 w-4.5 items-center justify-center overflow-hidden rounded-full bg-white shadow-xs sm:h-6 sm:w-6">
          {faviconUrl && !imgFailed ? (
            <img
              src={faviconUrl}
              alt=""
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-3.5 w-3.5 rounded-sm object-contain sm:h-4 sm:w-4"
            />
          ) : (
            <span className="text-[10px] font-extrabold text-zinc-900 sm:text-[11px]">
              {monogram}
            </span>
          )}
        </span>
      </button>

      {tab.incognito && !isActive && (
        <span
          title="تصفح متخفي"
          className="pointer-events-none absolute -bottom-0.5 -right-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#101219] bg-zinc-900 text-zinc-200"
        >
          <EyeOff className="h-2.5 w-2.5" aria-hidden="true" />
        </span>
      )}

      {isActive && (
        <button
          type="button"
          data-testid={`close-tab-${tab.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label={`إغلاق تبويب ${tab.title}`}
          title={`إغلاق: ${tab.title}`}
          className="absolute -right-1 -top-1 z-10 inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#101219] bg-white text-zinc-900 shadow-sm transition-transform hover:scale-110 hover:bg-rose-500 hover:text-white"
        >
          <X className="h-2.5 w-2.5 stroke-[2.75]" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  tabs,
  groups,
  activeTabId,
  onSelectTab,
  onNewTab,
  onCloseTab,
  onToggleGroupCollapsed,
  onOpenGroupModal,
  onOpenTabSwitcher,
  onOpenBrowserMenu,
  canScanImages = false,
  hasScannedImages = false,
  imageCount = 0,
  scanning = false,
  canGoBack = false,
  canGoForward = false,
  onOpenSelection,
  onGoHome,
  onGoBack,
  onGoForward,
  onOpenImgbbModal,
  onRunManusCursorTour,
  aiAutoMode = 'create_folder',
  onChangeAiAutoMode,
  aiAutoFolderEnabled = false,
  aiAutoImgbbAlbumEnabled = false,
  imgbbProfileUrl = '',
  onChangeImgbbProfileUrl,
  onRunAiCreatePixivFolderNow,
  onOpenPixivFilesModal,
  pixivFoldersCount = 0,
  canCreateFolderFromCurrentPage = false,
  aiAutoCleanEnabled = false,
  aiCleanedCount = 0,
  aiPageDirection = 'off',
  aiDeleteSpeed = 'normal',
  aiPageSpeed = 'normal',
  aiTimerState,
  currentUrl = '',
  onToggleAiAutoClean,
  onToggleAllAiLinked,
  onChangeAiPageDirection,
  onChangeAiDeleteSpeed,
  onChangeAiPageSpeed,
  onNavigateUrl,
}) => {
  const activeTabRef = useRef<HTMLDivElement | null>(null);
  const aiPopoverRef = useRef<HTMLDivElement | null>(null);
  const [aiPopoverOpen, setAiPopoverOpen] = useState(false);
  const [localAiMode, setLocalAiMode] = useState<AiAutoMode>(aiAutoMode);

  useEffect(() => {
    setLocalAiMode(aiAutoMode);
  }, [aiAutoMode]);

  const effectiveAiMode: AiAutoMode = onChangeAiAutoMode ? aiAutoMode : localAiMode;
  const chainStatus = getAutomationChainStatus({
    aiAutoCleanEnabled,
    aiAutoFolderEnabled,
    aiAutoImgbbAlbumEnabled,
    aiAutoMode: effectiveAiMode,
    aiPageDirection,
  });
  const anyAiActive = chainStatus.isAnyActive;

  const timerActive = Boolean(aiTimerState && aiTimerState.phase !== 'idle');
  const timerProgressPct =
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

  const groupMap = new Map<string, BrowserTabGroup>();
  for (const g of groups) {
    groupMap.set(g.id, g);
  }

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const activeGroup =
    activeTab?.groupId ? groupMap.get(activeTab.groupId) : undefined;

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [activeTabId, tabs.length, groups.length, activeTab?.groupId]);

  useEffect(() => {
    if (!aiPopoverOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        aiPopoverRef.current &&
        !aiPopoverRef.current.contains(e.target as Node)
      ) {
        setAiPopoverOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAiPopoverOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [aiPopoverOpen]);

  const segments: Array<
    | { type: 'group'; group: BrowserTabGroup; groupTabs: BrowserTab[] }
    | { type: 'ungrouped'; tab: BrowserTab }
  > = [];
  const emittedGroupIds = new Set<string>();

  for (const tab of tabs) {
    if (tab.groupId && groupMap.has(tab.groupId)) {
      const grp = groupMap.get(tab.groupId)!;
      if (!emittedGroupIds.has(grp.id)) {
        emittedGroupIds.add(grp.id);
        segments.push({
          type: 'group',
          group: grp,
          groupTabs: tabs.filter((t) => t.groupId === grp.id),
        });
      }
    } else {
      segments.push({ type: 'ungrouped', tab });
    }
  }

  const tabCountDisplay = tabs.length > 99 ? '99' : String(tabs.length);
  const showDownloadBadge = hasScannedImages && imageCount > 0;
  const badgeText = imageCount > 99 ? '99+' : String(imageCount);

  return (
    <div
      data-testid="bottom-app-dock"
      className="shrink-0 border-t border-white/10 bg-[#12141C] text-white"
    >
      {/* Tier 1: Native Android App Action Bar (Download + تلقائي AI + Gallery + ImgBB + Shield + Home + Forward/Back) */}
      <div className="border-b border-white/5 bg-[#151822] px-2 py-0.5 sm:px-5 sm:py-1.5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1 sm:gap-2">
          {/* Right/Start Cluster (RTL): Blue Download Button + تلقائي AI + Files + ImgBB + Shield */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Primary Blue Gradient Download Trigger (matches Android app corner blue icon) */}
            <button
              type="button"
              data-testid="floating-download-btn"
              disabled={scanning || !canScanImages}
              onClick={onOpenSelection}
              aria-label={
                scanning
                  ? 'جاري فحص الصور في الصفحة'
                  : showDownloadBadge
                    ? `عرض الصور المكتشفة للتحميل (${imageCount})`
                    : canScanImages
                      ? 'عرض وتحميل صور الصفحة'
                      : 'افتح موقعاً أو صفحة صور أولاً'
              }
              title={
                canScanImages
                  ? 'عرض وتحميل الصور من هذه الصفحة'
                  : 'افتح موقعاً لاستخراج صوره'
              }
              className={`relative inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-150 active:scale-95 sm:h-10 sm:w-12 ${
                scanning
                  ? 'bg-[#2563EB]/75 text-white shadow-md shadow-blue-600/20'
                  : canScanImages
                    ? 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white shadow-md shadow-blue-600/35 hover:brightness-110'
                    : 'bg-[#222634] text-zinc-500'
              }`}
            >
              {scanning ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
              )}

              {showDownloadBadge && !scanning && (
                <span
                  data-testid="floating-download-count"
                  aria-hidden="true"
                  className="absolute -left-1.5 -top-1.5 inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full border border-[#151822] bg-sky-400 px-1 text-[10px] font-extrabold text-zinc-950 tabular-nums"
                >
                  {badgeText}
                </span>
              )}
            </button>

            {/* تلقائي AI Button + Manus-Style Control Popover */}
            {onToggleAiAutoClean && (
              <div ref={aiPopoverRef} className="relative shrink-0">
                <button
                  type="button"
                  data-testid="ai-auto-clean-toggle-btn"
                  onClick={() => setAiPopoverOpen((prev) => !prev)}
                  aria-expanded={aiPopoverOpen}
                  aria-haspopup="true"
                  aria-label={
                    anyAiActive
                      ? 'إعدادات الذكاء التلقائي AI (مفعّل)'
                      : 'إعدادات الذكاء التلقائي AI'
                  }
                  title="زر تلقائي AI — الأتمتة الشاملة والمؤشر الذكي"
                  className={`relative inline-flex h-8 shrink-0 items-center justify-center gap-1 overflow-hidden rounded-xl border px-2 text-[11px] font-bold transition-colors sm:h-10 sm:gap-1.5 sm:px-3 sm:text-xs ${
                    anyAiActive
                      ? aiAutoFolderEnabled && !aiAutoCleanEnabled
                        ? 'border-[#3B82F6]/60 bg-[#2563EB]/25 text-sky-200 hover:bg-[#2563EB]/35'
                        : 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                      : 'border-white/10 bg-[#222532] text-zinc-200 hover:bg-[#2C3040] hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                  <span className="whitespace-nowrap">{chainStatus.buttonLabelAr}</span>
                  {timerActive && aiTimerState && (
                    <span
                      dir="ltr"
                      data-testid="ai-button-timer-badge"
                      className="inline-flex rounded bg-emerald-500/30 px-1 py-0.5 font-mono text-[9px] text-emerald-100 tabular-nums"
                    >
                      {aiTimerState.phase === 'loading_page' && aiTimerState.totalMs <= 0
                        ? 'تحميل'
                        : formatCountdownSeconds(aiTimerState.remainingMs).replace(' ', '')}
                    </span>
                  )}
                  {aiCleanedCount > 0 && (
                    <span
                      dir="ltr"
                      className="hidden md:inline-flex rounded bg-black/35 px-1.5 py-0.5 text-[10px] tabular-nums"
                    >
                      {aiCleanedCount}
                    </span>
                  )}
                  <ChevronUp
                    className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform ${
                      aiPopoverOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                  {timerActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-black/30"
                    >
                      <span
                        className={`block h-full transition-all duration-100 ${
                          aiTimerState?.phase === 'loading_page'
                            ? 'bg-cyan-400'
                            : aiTimerState?.phase === 'paginating'
                              ? 'bg-[#60A5FA]'
                              : aiTimerState?.phase === 'searching'
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                        }`}
                        style={{ width: `${timerProgressPct}%` }}
                      />
                    </span>
                  )}
                </button>

                {aiPopoverOpen && (
                  <div
                    data-testid="ai-button-popover"
                    role="dialog"
                    aria-label="خيارات زر AI التلقائي"
                    className="fixed inset-x-3 bottom-[92px] z-50 max-h-[calc(100vh-118px)] overflow-y-auto rounded-2xl border border-white/10 bg-[#1B1E29] p-3 text-xs text-zinc-100 shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-full sm:right-0 sm:mb-2 sm:w-80"
                  >
                    <div data-testid="ai-unified-panel" className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white">
                          الأتمتة الشاملة AI
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            chainStatus.isFullyLinked
                              ? 'text-emerald-400'
                              : anyAiActive
                                ? 'text-sky-400'
                                : 'text-zinc-400'
                          }`}
                        >
                          {chainStatus.isFullyLinked ? 'مفعّل' : anyAiActive ? 'جزئي' : 'متوقف'}
                        </span>
                      </div>

                      <p className="rounded-xl border border-white/10 bg-[#13151E] px-2.5 py-2 text-[10.5px] leading-relaxed text-zinc-300">
                        زر واحد يربط: تنظيف المحذوفات ← فتح زر التحميل وعرض الصور ← تحديد الكل ← خيارات التحميل (ترتيب الصور · مخصص · أصلي) ← ألبوم ImgBB ووسوم إنجليزية ← التالي.
                      </p>

                      <button
                        type="button"
                        data-testid="ai-toggle-all-linked-btn"
                        onClick={onToggleAllAiLinked ?? onToggleAiAutoClean}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-colors ${
                          chainStatus.isFullyLinked || anyAiActive
                            ? 'bg-rose-600 text-white hover:bg-rose-500'
                            : 'bg-emerald-600 text-white hover:bg-emerald-500'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {chainStatus.isFullyLinked || anyAiActive
                            ? 'إيقاف الأتمتة الشاملة AI'
                            : 'تفعيل الأتمتة الشاملة AI'}
                        </span>
                      </button>

                      {onRunManusCursorTour && (
                        <button
                          type="button"
                          data-testid="ai-manus-tour-btn"
                          onClick={() => {
                            setAiPopoverOpen(false);
                            onRunManusCursorTour();
                          }}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/15 px-3 py-2 text-[11px] font-bold text-sky-200 transition-colors hover:bg-sky-500/25"
                        >
                          <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                          <span>معاينة حركة الماوس الذكي (Manus)</span>
                        </button>
                      )}

                      {onRunAiCreatePixivFolderNow && (
                        <button
                          type="button"
                          data-testid="ai-run-folder-now-btn"
                          onClick={() => {
                            setAiPopoverOpen(false);
                            onRunAiCreatePixivFolderNow();
                          }}
                          className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold transition-colors ${
                            canCreateFolderFromCurrentPage
                              ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                              : 'bg-[#2A2E3D] text-zinc-200 hover:bg-[#34394B]'
                          }`}
                        >
                          <FolderPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>إنشاء مجلد إنجليزي وحفظ الصور الآن</span>
                        </button>
                      )}

                      {onChangeImgbbProfileUrl && (
                        <input
                          type="url"
                          dir="ltr"
                          data-testid="ai-imgbb-profile-input"
                          value={imgbbProfileUrl}
                          onChange={(e) => onChangeImgbbProfileUrl(e.target.value)}
                          placeholder="https://username.imgbb.com/"
                          aria-label="رابط حسابك الشخصي على ImgBB"
                          className="h-9 w-full rounded-xl border border-white/10 bg-[#12131A] px-2.5 text-[11px] text-zinc-100 placeholder:text-zinc-500 focus:border-sky-500 focus:outline-none"
                        />
                      )}

                      {onOpenPixivFilesModal && (
                        <button
                          type="button"
                          data-testid="ai-open-files-btn"
                          onClick={() => {
                            setAiPopoverOpen(false);
                            onOpenPixivFilesModal();
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#151822] px-3 py-2 text-[11px] font-semibold text-zinc-200 transition-colors hover:bg-[#222634]"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <FolderOpen className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                            <span>فتح مجلد الصور والملفات</span>
                          </span>
                          <span
                            dir="ltr"
                            className="text-[11px] font-bold text-[#93C5FD] tabular-nums"
                          >
                            {pixivFoldersCount}
                          </span>
                        </button>
                      )}

                      <div
                        data-testid="ai-popover-timer-meter"
                        className="rounded-xl border border-white/10 bg-[#151822] p-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                            <Clock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span>
                              {aiTimerState?.phase === 'loading_page'
                                ? 'انتظار اكتمال تحميل الصفحة...'
                                : timerActive && aiTimerState?.phase === 'searching'
                                  ? 'جاري التمرير والبحث في الصفحة...'
                                  : timerActive && aiTimerState?.phase === 'deleting'
                                    ? `حذف خلال (${aiTimerState.pendingCount})`
                                    : timerActive && aiTimerState?.phase === 'paginating'
                                      ? `الانتقال (${aiTimerState.targetDirection === 'prev' ? 'السابق' : 'التالي'})`
                                      : aiAutoCleanEnabled
                                        ? 'مراقبة تلقائية نشطة'
                                        : 'المؤقت جاهز'}
                            </span>
                          </span>
                          <span
                            dir="ltr"
                            data-testid="ai-popover-countdown-text"
                            className="font-mono text-[11px] font-bold text-emerald-300 tabular-nums"
                          >
                            {timerActive && aiTimerState
                              ? formatCountdownSeconds(aiTimerState.remainingMs)
                              : formatCountdownSeconds(getAiDeleteIntervalMs(aiDeleteSpeed))}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                          <div
                            data-testid="ai-popover-timer-progress"
                            className={`h-full rounded-full transition-all duration-100 ${
                              aiTimerState?.phase === 'loading_page'
                                ? 'bg-cyan-400'
                                : aiTimerState?.phase === 'paginating'
                                  ? 'bg-[#3B82F6]'
                                  : aiTimerState?.phase === 'searching'
                                    ? 'bg-amber-400'
                                    : 'bg-emerald-400'
                            }`}
                            style={{ width: `${timerActive ? timerProgressPct : 0}%` }}
                          />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-400">
                          <span>الحذف: {getAiSpeedLabelAr(aiDeleteSpeed)}</span>
                          <span>الصفحات: {getAiSpeedLabelAr(aiPageSpeed)}</span>
                        </div>
                      </div>
                    </div>

                    {onChangeAiDeleteSpeed && (() => {
                      const deleteMs = clampAiDeleteSpeedMs(aiDeleteSpeed);
                      return (
                        <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-300">
                              <Gauge className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                              <span>سرعة حذف المحذوفات:</span>
                            </span>
                            <span
                              data-testid="ai-popover-delete-speed-value"
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 tabular-nums"
                            >
                              <span>{getAiSpeedLabelAr(deleteMs)}</span>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" className="font-mono">{formatCountdownSeconds(deleteMs)}</span>
                            </span>
                          </div>
                          <input
                            type="range"
                            data-testid="ai-popover-delete-speed-slider"
                            aria-label="سرعة حذف الصور المحذوفة"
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
                      <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2.5">
                        <p className="text-[11px] font-semibold text-zinc-300">
                          اختيار الصفحة التلقائي:
                        </p>
                        <div className="grid grid-cols-3 gap-1">
                          <button
                            type="button"
                            data-testid="ai-popover-page-prev"
                            onClick={() => onChangeAiPageDirection('prev')}
                            className={`inline-flex min-h-[30px] items-center justify-center rounded-lg px-2 text-[11px] font-bold transition-colors ${
                              aiPageDirection === 'prev'
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-[#2A2E3D] text-zinc-300 hover:bg-[#353A4C]'
                            }`}
                          >
                            السابق
                          </button>
                          <button
                            type="button"
                            data-testid="ai-popover-page-off"
                            onClick={() => onChangeAiPageDirection('off')}
                            className={`inline-flex min-h-[30px] items-center justify-center rounded-lg px-2 text-[11px] font-bold transition-colors ${
                              aiPageDirection === 'off'
                                ? 'bg-zinc-600 text-white'
                                : 'bg-[#2A2E3D] text-zinc-300 hover:bg-[#353A4C]'
                            }`}
                          >
                            متوقف
                          </button>
                          <button
                            type="button"
                            data-testid="ai-popover-page-next"
                            onClick={() => onChangeAiPageDirection('next')}
                            className={`inline-flex min-h-[30px] items-center justify-center rounded-lg px-2 text-[11px] font-bold transition-colors ${
                              aiPageDirection === 'next'
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-[#2A2E3D] text-zinc-300 hover:bg-[#353A4C]'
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
                                  سرعة التنقل (السابق / التالي):
                                </span>
                                <span
                                  data-testid="ai-popover-page-speed-value"
                                  className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-300 tabular-nums"
                                >
                                  <span>{getAiSpeedLabelAr(pageMs)}</span>
                                  <span aria-hidden="true">·</span>
                                  <span dir="ltr" className="font-mono">{formatCountdownSeconds(pageMs)}</span>
                                </span>
                              </div>
                              <input
                                type="range"
                                data-testid="ai-popover-page-speed-slider"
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

                    {onNavigateUrl &&
                      (() => {
                        const prevUrl = buildQuickStepPageUrl(currentUrl, 'prev');
                        const nextUrl = buildQuickStepPageUrl(currentUrl, 'next');
                        if (!prevUrl && !nextUrl) return null;
                        const pageNum = getPixivPageNumber(currentUrl);
                        return (
                          <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-white/10 pt-2.5">
                            <button
                              type="button"
                              data-testid="ai-popover-step-prev"
                              disabled={!prevUrl}
                              onClick={() => {
                                if (prevUrl) {
                                  onNavigateUrl(prevUrl);
                                  setAiPopoverOpen(false);
                                }
                              }}
                              className="inline-flex flex-1 min-h-[30px] items-center justify-center gap-1 rounded-lg bg-[#2A2E3D] px-2 text-[11px] font-semibold text-zinc-200 hover:bg-[#353A4C] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>السابق</span>
                            </button>
                            <span className="px-1 font-mono text-[10px] text-zinc-400 tabular-nums">
                              ص {pageNum}
                            </span>
                            <button
                              type="button"
                              data-testid="ai-popover-step-next"
                              disabled={!nextUrl}
                              onClick={() => {
                                if (nextUrl) {
                                  onNavigateUrl(nextUrl);
                                  setAiPopoverOpen(false);
                                }
                              }}
                              className="inline-flex flex-1 min-h-[30px] items-center justify-center gap-1 rounded-lg bg-[#2A2E3D] px-2 text-[11px] font-semibold text-zinc-200 hover:bg-[#353A4C] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <span>التالي</span>
                              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })()}
                  </div>
                )}
              </div>
            )}

            {/* Gallery / Folders Button */}
            {onOpenPixivFilesModal && (
              <button
                type="button"
                data-testid="dock-files-btn"
                onClick={onOpenPixivFilesModal}
                aria-label="مجلد الصور والملفات"
                title="مجلد الصور والملفات ووسوم Pixiv"
                className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-white/10 hover:text-white sm:h-10 sm:w-auto sm:gap-1.5 sm:px-2.5"
              >
                <FolderOpen className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span className="hidden text-xs font-semibold md:inline">مجلد الصور</span>
                {pixivFoldersCount > 0 && (
                  <span
                    dir="ltr"
                    className="inline-flex min-w-[14px] items-center justify-center text-[10px] font-bold text-sky-300 tabular-nums"
                  >
                    {pixivFoldersCount}
                  </span>
                )}
              </button>
            )}

            {/* ImgBB Cloud Upload Button */}
            {onOpenImgbbModal && (
              <button
                type="button"
                data-testid="dock-imgbb-btn"
                onClick={onOpenImgbbModal}
                aria-label="رفع ومشاركة الصور عبر ImgBB"
                title="استوديو ImgBB"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-white/10 hover:text-white sm:h-10 sm:w-auto sm:gap-1.5 sm:px-2.5"
              >
                <ImagePlus className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span className="hidden text-xs font-semibold md:inline">ImgBB</span>
              </button>
            )}

            {/* Shield / Auto-Clean Quick Toggle (matches blue shield icon in Android dock) */}
            {onToggleAiAutoClean && (
              <button
                type="button"
                data-testid="dock-shield-btn"
                onClick={onToggleAiAutoClean}
                aria-pressed={aiAutoCleanEnabled}
                aria-label={aiAutoCleanEnabled ? 'إيقاف الحماية والتنظيف التلقائي' : 'تفعيل الحماية والتنظيف التلقائي'}
                title={aiAutoCleanEnabled ? 'الحماية والتنظيف التلقائي: مفعّل' : 'تفعيل الحماية والتنظيف التلقائي'}
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors sm:h-10 sm:w-10 ${
                  aiAutoCleanEnabled
                    ? 'bg-sky-500/20 text-sky-400'
                    : 'text-sky-400/80 hover:bg-white/10 hover:text-sky-300'
                }`}
              >
                <ShieldCheck className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Left/End Cluster (RTL): Home + Forward + Back */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            {onGoHome && (
              <button
                type="button"
                data-testid="dock-home-btn"
                onClick={onGoHome}
                aria-label="الصفحة الرئيسية (بحث جوجل)"
                title="الرئيسية"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-white/10 hover:text-white sm:h-10 sm:w-10"
              >
                <Home className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
              </button>
            )}

            {onGoForward && (
              <button
                type="button"
                data-testid="dock-forward-btn"
                disabled={!canGoForward}
                onClick={onGoForward}
                aria-label="الأمام"
                title="تقدم للأمام"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:text-zinc-600 sm:h-10 sm:w-10"
              >
                <ArrowRight className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
              </button>
            )}

            {onGoBack && (
              <button
                type="button"
                data-testid="dock-back-btn"
                disabled={!canGoBack}
                onClick={onGoBack}
                aria-label="رجوع"
                title="رجوع للخلف"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:text-zinc-600 sm:h-10 sm:w-10"
              >
                <ArrowLeft className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tier 2: Chrome/Android Circular Tab Strip & Menu */}
      <nav
        aria-label="شريط التبويبات والمجموعات"
        data-testid="bottom-tab-bar"
        className="bg-[#101219] px-2 py-0.5 sm:px-5 sm:py-1.5"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 sm:gap-2">
          {/* Menu + Tab Switcher + Add Group Controls (Start in RTL matches Android layout) */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              data-testid="bottom-browser-menu-btn"
              onClick={onOpenBrowserMenu}
              aria-label="قائمة المتصفح"
              title="قائمة المتصفح"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-white/10 hover:text-white sm:h-9 sm:w-9"
            >
              <MoreVertical className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="bottom-tab-groups-btn"
              onClick={onOpenTabSwitcher}
              aria-label={`التبويبات والمجموعات المفتوحة (${tabs.length})`}
              title="عرض بطاقات التبويبات والمجموعات"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-white/10 hover:text-white sm:h-9 sm:w-9"
            >
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[5px] border-2 border-zinc-300 px-1 text-[10px] font-bold leading-none tabular-nums">
                {tabCountDisplay}
              </span>
            </button>

            <button
              type="button"
              data-testid="active-tab-add-to-group-btn"
              onClick={() => onOpenGroupModal(activeTab?.id)}
              aria-label="إضافة علامة التبويب إلى مجموعة"
              title={`إضافة "${activeTab?.title ?? 'التبويب'}" إلى مجموعة`}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-xl bg-[#1D202C] px-2 text-xs font-semibold text-zinc-200 transition-colors hover:bg-[#282C3C] hover:text-white sm:h-9 sm:px-2.5"
            >
              {activeGroup ? (
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${TAB_GROUP_COLORS[activeGroup.color].dotClass}`}
                  aria-hidden="true"
                />
              ) : null}
              <FolderPlus
                className={`h-4 w-4 shrink-0 text-[#60A5FA] ${activeGroup ? 'sm:hidden' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline whitespace-nowrap">
                {activeGroup ? activeGroup.name : 'إضافة لمجموعة'}
              </span>
            </button>
          </div>

          {/* Horizontal Scrollable Circular Tab Icons & Group Capsules */}
          <div
            className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 py-0.5"
            style={{ scrollbarWidth: 'none' }}
          >
            <button
              type="button"
              data-testid="bottom-new-tab-btn"
              onClick={() => onNewTab(activeTab?.groupId ?? null)}
              aria-label="إضافة تبويب جديد"
              title="إضافة تبويب جديد"
              className="inline-flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full bg-[#222530] text-zinc-200 transition-colors hover:bg-[#313440] hover:text-white active:scale-95 sm:h-9 sm:w-9"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>

            {segments.map((seg) => {
              if (seg.type === 'group') {
                const { group, groupTabs } = seg;
                const meta = TAB_GROUP_COLORS[group.color];

                return (
                  <div
                    key={`grp-${group.id}`}
                    style={{ borderColor: `${meta.hex}66` }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-[#1B1E28] px-1.5 py-0.5"
                  >
                    <button
                      type="button"
                      data-testid={`tab-group-header-${group.id}`}
                      onClick={() => onToggleGroupCollapsed(group.id)}
                      title={
                        group.collapsed
                          ? `توسيع مجموعة ${group.name}`
                          : `طي مجموعة ${group.name}`
                      }
                      className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-[#262936] px-2 text-xs font-semibold text-zinc-100 transition-colors hover:bg-[#323647]"
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
                        aria-hidden="true"
                      />
                      <span dir="auto" className="max-w-[78px] truncate">
                        {group.name}
                      </span>
                      <span className="text-[11px] font-normal text-zinc-400 tabular-nums">
                        ({groupTabs.length})
                      </span>
                      {group.collapsed ? (
                        <ChevronLeft className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                      )}
                    </button>

                    {groupTabs
                      .filter((t) => !group.collapsed || t.id === activeTabId)
                      .map((tab) => (
                        <CircularTabButton
                          key={tab.id}
                          tab={tab}
                          isActive={tab.id === activeTabId}
                          ringColorHex={meta.hex}
                          innerRef={tab.id === activeTabId ? activeTabRef : undefined}
                          onSelect={() => onSelectTab(tab.id)}
                          onClose={() => onCloseTab(tab.id)}
                        />
                      ))}

                    {!group.collapsed && (
                      <button
                        type="button"
                        data-testid={`group-add-tab-${group.id}`}
                        onClick={() => onNewTab(group.id)}
                        aria-label={`تبويب جديد داخل ${group.name}`}
                        title={`تبويب جديد داخل ${group.name}`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#262936] text-zinc-200 transition-colors hover:bg-[#363A4B] hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              }

              const { tab } = seg;
              const isActive = tab.id === activeTabId;
              return (
                <CircularTabButton
                  key={tab.id}
                  tab={tab}
                  isActive={isActive}
                  ringColorHex="#60A5FA"
                  innerRef={isActive ? activeTabRef : undefined}
                  onSelect={() => onSelectTab(tab.id)}
                  onClose={() => onCloseTab(tab.id)}
                />
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
};
