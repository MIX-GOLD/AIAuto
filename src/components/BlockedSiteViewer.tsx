import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  ExternalLink,
  FileQuestion,
  Gauge,
  Heart,
  Home,
  Images,
  Layers,
  Loader2,
  LogIn,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import type { ExtractedImageItem, SiteViewerData } from '../types/gallery';
import {
  buildProxyImageUrl,
  downloadExtractedImage,
} from '../utils/imageDownload';
import {
  AI_DELETE_SPEED_MAX_MS,
  AI_DELETE_SPEED_MIN_MS,
  AI_DELETE_SPEED_STEP_MS,
  AI_PAGE_SPEED_MAX_MS,
  AI_PAGE_SPEED_MIN_MS,
  AI_PAGE_SPEED_STEP_MS,
  buildPixivBookmarksPageUrl,
  buildPixivPageNumberUrl,
  clampAiDeleteSpeedMs,
  clampAiPageSpeedMs,
  computeSlowScrollCheckpoints,
  evaluateFeedPageLoadReadiness,
  formatCountdownSeconds,
  getAiDeleteIntervalMs,
  getAiHumanSearchStepMs,
  getAiPageIntervalMs,
  getAiPageLoadMaxWaitMs,
  getAiPageLoadSettleMs,
  getAiPreDeleteApproachMs,
  getAiSpeedLabelAr,
  getPixivPageNumber,
  getVisiblePaginationWindow,
  isPixivFeedCardDeleted,
  type AiAutoPageDirection,
  type AiLiveTimerState,
  type AiSpeedValue,
} from '../utils/pixivBookmarksCleaner';
import { useLongPressHandlers } from '../hooks/useLongPress';
import type { ContextMenuTarget } from './ContextActionMenu';
import {
  humanClickElement,
  humanMoveToElement,
  resetHumanCursor,
  scheduleHideHumanCursor,
} from '../utils/aiHumanActor';

interface BlockedSiteViewerProps {
  pageUrl: string;
  pageTitle: string;
  images: ExtractedImageItem[];
  hasScannedImages?: boolean;
  siteViewer?: SiteViewerData;
  isPageLoading?: boolean;
  findQuery?: string;
  aiAutoCleanEnabled?: boolean;
  aiPageDirection?: AiAutoPageDirection;
  aiDeleteSpeed?: AiSpeedValue;
  aiPageSpeed?: AiSpeedValue;
  aiTimerState?: AiLiveTimerState;
  onToggleAiAutoClean?: () => void;
  onChangeAiPageDirection?: (dir: AiAutoPageDirection) => void;
  onChangeAiDeleteSpeed?: (speedMs: number) => void;
  onChangeAiPageSpeed?: (speedMs: number) => void;
  onAiTimerChange?: (state: AiLiveTimerState) => void;
  onAiCleanedItem?: (record: {
    id: string;
    title: string;
    url: string;
    reason: string;
  }) => void;
  onOpenSelection: () => void;
  onNavigateUrl: (url: string) => void;
  onOpenContextMenu?: (target: ContextMenuTarget) => void;
}

const PixivNavHeader: React.FC<{
  activeSection:
    | 'home'
    | 'illustrations'
    | 'manga'
    | 'discovery'
    | 'search'
    | 'bookmarks'
    | 'artwork'
    | 'login';
  initialSearch?: string;
  onNavigateUrl: (url: string) => void;
}> = ({ activeSection, initialSearch = '', onNavigateUrl }) => {
  const [pixivSearch, setPixivSearch] = useState(initialSearch);

  return (
    <div className="border-b border-zinc-800 bg-[#18181B] px-4 py-2.5 text-zinc-100 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateUrl('https://www.pixiv.net/')}
            className="font-display text-lg font-extrabold tracking-tight text-[#0096FA]"
          >
            pixiv
          </button>

          <nav className="flex flex-wrap items-center gap-1 text-xs font-medium">
            <button
              type="button"
              data-testid="pixiv-nav-home"
              onClick={() => onNavigateUrl('https://www.pixiv.net/')}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 transition-colors ${
                activeSection === 'home'
                  ? 'bg-[#0096FA] text-white'
                  : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>الرئيسية</span>
            </button>

            <button
              type="button"
              data-testid="pixiv-nav-illustrations"
              onClick={() => onNavigateUrl('https://www.pixiv.net/illustration')}
              className={`inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 transition-colors ${
                activeSection === 'illustrations'
                  ? 'bg-[#0096FA] text-white'
                  : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              <span>Illustrations</span>
            </button>

            <button
              type="button"
              data-testid="pixiv-nav-manga"
              onClick={() => onNavigateUrl('https://www.pixiv.net/manga')}
              className={`inline-flex min-h-[34px] shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 transition-colors ${
                activeSection === 'manga'
                  ? 'bg-[#0096FA] text-white'
                  : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              <span>Manga</span>
            </button>

            <button
              type="button"
              data-testid="pixiv-nav-discovery"
              onClick={() =>
                onNavigateUrl('https://www.pixiv.net/discovery?mode=all')
              }
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 transition-colors ${
                activeSection === 'discovery'
                  ? 'bg-[#0096FA] text-white'
                  : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Discovery</span>
            </button>
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 sm:max-w-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = pixivSearch.trim();
              if (!q) return;
              onNavigateUrl(
                `https://www.pixiv.net/en/tags/${encodeURIComponent(q)}/artworks`,
              );
            }}
            className="flex flex-1 items-center gap-1.5"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={pixivSearch}
                onChange={(e) => setPixivSearch(e.target.value)}
                placeholder="ابحث داخل Pixiv..."
                className="h-8 w-full rounded-lg border border-zinc-700 bg-zinc-900 pl-2.5 pr-8 text-xs text-white placeholder:text-zinc-500 focus:border-[#0096FA] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-8 shrink-0 items-center rounded-lg bg-zinc-800 px-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              بحث
            </button>
          </form>

          <a
            href="https://accounts.pixiv.net/login"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="pixiv-login-external-link"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0096FA] px-3 text-xs font-semibold text-white hover:bg-[#0082D9]"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>تسجيل الدخول</span>
          </a>
        </div>
      </div>
    </div>
  );
};

const PixivPaginationStrip: React.FC<{
  pageUrl: string;
  onNavigateUrl: (url: string) => void;
  pressingArrow?: 'prev' | 'next' | null;
  innerRef?: React.Ref<HTMLElement>;
}> = ({ pageUrl, onNavigateUrl, pressingArrow = null, innerRef }) => {
  const currentPage = getPixivPageNumber(pageUrl);
  const prevUrl = buildPixivBookmarksPageUrl(pageUrl, 'prev');
  const nextUrl = buildPixivBookmarksPageUrl(pageUrl, 'next');
  if (!prevUrl && !nextUrl) return null;

  const pageNumbers = getVisiblePaginationWindow(currentPage, 5);

  return (
    <nav
      ref={innerRef}
      dir="ltr"
      aria-label="التنقل بين صفحات Pixiv في أسفل الصفحة"
      data-testid="pixiv-pagination-bar-bottom"
      className="flex h-11 w-full flex-row items-center justify-between overflow-hidden rounded-xl border border-zinc-700/80 bg-[#232632] px-1 text-white shadow-sm [direction:ltr]"
    >
      <button
        type="button"
        data-testid="pixiv-page-prev-btn"
        data-ai-pressing={pressingArrow === 'prev' ? 'true' : 'false'}
        disabled={!prevUrl}
        onClick={() => prevUrl && onNavigateUrl(prevUrl)}
        aria-label="الصفحة السابقة"
        title="الصفحة السابقة"
        className={`inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border-r border-zinc-700/60 transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
          pressingArrow === 'prev'
            ? 'scale-105 bg-[#0096FA] text-white ring-2 ring-[#60A5FA] shadow-lg'
            : 'text-zinc-200 hover:bg-zinc-700/70 hover:text-white'
        }`}
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>

      <div
        dir="ltr"
        className="flex flex-1 flex-row items-center justify-center gap-2 px-2 [direction:ltr] sm:gap-4"
      >
        {pageNumbers.map((num) => {
          const isCurrent = num === currentPage;
          const targetUrl = buildPixivPageNumberUrl(pageUrl, num);
          return (
            <button
              key={num}
              type="button"
              data-testid={`pixiv-page-num-${num}`}
              aria-label={`صفحة ${num}`}
              aria-current={isCurrent ? 'page' : undefined}
              disabled={!targetUrl}
              onClick={() => targetUrl && onNavigateUrl(targetUrl)}
              className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-full px-2 font-mono text-sm font-bold tabular-nums transition-colors ${
                isCurrent
                  ? 'bg-white text-zinc-950 shadow-xs'
                  : 'text-zinc-200 hover:bg-zinc-700/70 hover:text-white'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        data-testid="pixiv-page-next-btn"
        data-ai-pressing={pressingArrow === 'next' ? 'true' : 'false'}
        disabled={!nextUrl}
        onClick={() => nextUrl && onNavigateUrl(nextUrl)}
        aria-label="الصفحة التالية"
        title="الصفحة التالية"
        className={`inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border-l border-zinc-700/60 transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
          pressingArrow === 'next'
            ? 'scale-105 bg-[#0096FA] text-white ring-2 ring-[#60A5FA] shadow-lg'
            : 'text-zinc-200 hover:bg-zinc-700/70 hover:text-white'
        }`}
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </nav>
  );
};

export const BlockedSiteViewer: React.FC<BlockedSiteViewerProps> = ({
  pageUrl,
  pageTitle,
  images,
  hasScannedImages = false,
  siteViewer,
  isPageLoading = false,
  findQuery = '',
  aiAutoCleanEnabled = false,
  aiPageDirection = 'off',
  aiDeleteSpeed = 'normal',
  aiPageSpeed = 'normal',
  aiTimerState,
  onToggleAiAutoClean,
  onChangeAiPageDirection,
  onChangeAiPageSpeed,
  onChangeAiDeleteSpeed,
  onAiTimerChange,
  onAiCleanedItem,
  onOpenSelection,
  onNavigateUrl,
  onOpenContextMenu,
}) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [unheartedIds, setUnheartedIds] = useState<Record<string, boolean>>({});
  const [aiCleaningNote, setAiCleaningNote] = useState<string | null>(null);
  const [aiActiveCardId, setAiActiveCardId] = useState<string | null>(null);
  const [aiPressingArrow, setAiPressingArrow] = useState<'prev' | 'next' | null>(null);
  const [scannedPageKey, setScannedPageKey] = useState<string | null>(null);
  const [preDeleteBrowseKey, setPreDeleteBrowseKey] = useState<string | null>(null);
  const [pageLoadReadyKey, setPageLoadReadyKey] = useState<string | null>(null);
  const [localTimer, setLocalTimer] = useState<AiLiveTimerState>({
    phase: 'idle',
    remainingMs: 0,
    totalMs: 0,
    pendingCount: 0,
  });

  const feedScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomPagerRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const heartBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const settledThumbIdsRef = useRef<Set<string>>(new Set());
  const pageArrivedAtRef = useRef<number>(Date.now());
  const settledThumbCountRef = useRef<number>(0);

  const onNavigateUrlRef = useRef(onNavigateUrl);
  onNavigateUrlRef.current = onNavigateUrl;
  const onAiCleanedItemRef = useRef(onAiCleanedItem);
  onAiCleanedItemRef.current = onAiCleanedItem;
  const onAiTimerChangeRef = useRef(onAiTimerChange);
  onAiTimerChangeRef.current = onAiTimerChange;

  useEffect(() => {
    return () => {
      onAiTimerChangeRef.current?.({
        phase: 'idle',
        remainingMs: 0,
        totalMs: 0,
        pendingCount: 0,
      });
    };
  }, []);

  const bindLongPress = useLongPressHandlers<ContextMenuTarget>((target) => {
    onOpenContextMenu?.(target);
  });

  const cleanFind = findQuery.trim().toLowerCase();

  const deletedFeedItems = useMemo(() => {
    if (siteViewer?.kind !== 'pixiv-feed') return [];
    return siteViewer.items.filter((item) =>
      isPixivFeedCardDeleted({
        id: item.id,
        title: item.title,
        thumbUrl: item.thumbUrl,
        pageCount: item.pageCount,
        isDeletedOrPrivate: item.isDeletedOrPrivate,
      }),
    );
  }, [siteViewer]);

  const deletedFeedIdSet = useMemo(
    () => new Set(deletedFeedItems.map((item) => item.id)),
    [deletedFeedItems],
  );

  const currentFeedKey = useMemo(() => {
    if (siteViewer?.kind !== 'pixiv-feed') return pageUrl;
    const headIds = siteViewer.items
      .slice(0, 6)
      .map((item) => item.id)
      .join(',');
    return `${pageUrl}::${headIds}`;
  }, [pageUrl, siteViewer]);

  const expectedInitialThumbs = useMemo(() => {
    if (siteViewer?.kind !== 'pixiv-feed') return 0;
    const validCount = siteViewer.items.filter(
      (item) => !deletedFeedIdSet.has(item.id) && Boolean(item.thumbUrl),
    ).length;
    return Math.min(16, validCount);
  }, [deletedFeedIdSet, siteViewer]);

  const markThumbSettled = (thumbKey: string) => {
    if (settledThumbIdsRef.current.has(thumbKey)) return;
    settledThumbIdsRef.current.add(thumbKey);
    settledThumbCountRef.current = settledThumbIdsRef.current.size;
  };

  useEffect(() => {
    setUnheartedIds({});
    setAiCleaningNote(null);
    setAiActiveCardId(null);
    setAiPressingArrow(null);
    setScannedPageKey(null);
    setPreDeleteBrowseKey(null);
    setPageLoadReadyKey(null);
    settledThumbIdsRef.current.clear();
    settledThumbCountRef.current = 0;
    pageArrivedAtRef.current = Date.now();
  }, [currentFeedKey]);

  useEffect(() => {
    const emitTimer = (state: AiLiveTimerState) => {
      setLocalTimer(state);
      onAiTimerChangeRef.current?.(state);
    };

    if (!aiAutoCleanEnabled) {
      setAiCleaningNote(null);
      setAiActiveCardId(null);
      setAiPressingArrow(null);
      setScannedPageKey(null);
      setPreDeleteBrowseKey(null);
      resetHumanCursor();
      emitTimer({ phase: 'idle', remainingMs: 0, totalMs: 0, pendingCount: 0 });
      return;
    }

    // Step 0: Wait until the page and its thumbnails finish loading + human settle pause BEFORE scanning or deleting anything
    if (
      siteViewer?.kind === 'pixiv-feed' &&
      (isPageLoading || pageLoadReadyKey !== currentFeedKey)
    ) {
      let cancelledWait = false;
      const settleMs = getAiPageLoadSettleMs(aiPageSpeed);
      const maxWaitMs = getAiPageLoadMaxWaitMs(aiPageSpeed);

      setAiPressingArrow(null);
      setAiActiveCardId(null);

      const evaluateAndEmit = (): boolean => {
        const elapsed = Date.now() - pageArrivedAtRef.current;
        const readiness = evaluateFeedPageLoadReadiness({
          isExternalPageLoading: isPageLoading,
          expectedImageCount: expectedInitialThumbs,
          settledImageCount: settledThumbCountRef.current,
          elapsedSinceNavMs: elapsed,
          settleMs,
          maxWaitMs,
        });

        if (readiness.ready) {
          setPageLoadReadyKey(currentFeedKey);
          return true;
        }

        const imgsPending =
          expectedInitialThumbs > 0 &&
          settledThumbCountRef.current < expectedInitialThumbs;
        setAiCleaningNote(
          isPageLoading
            ? 'جاري تحميل الصفحة الجديدة — لن يتم فحص أو حذف أي صورة قبل الاكتمال...'
            : imgsPending
              ? `جاري انتظار تحميل صور الصفحة (${Math.min(settledThumbCountRef.current, expectedInitialThumbs)}/${expectedInitialThumbs})...`
              : 'اكتمل تحميل الصفحة — جاري الاستعداد للفحص كالبشر...',
        );
        emitTimer({
          phase: 'loading_page',
          remainingMs: readiness.remainingMs,
          totalMs: readiness.totalMs,
          pendingCount: deletedFeedItems.length,
        });
        return false;
      };

      if (evaluateAndEmit()) {
        return;
      }

      const waitInterval = window.setInterval(() => {
        if (cancelledWait) return;
        if (evaluateAndEmit()) {
          window.clearInterval(waitInterval);
        }
      }, 100);

      return () => {
        cancelledWait = true;
        window.clearInterval(waitInterval);
      };
    }

    const pending = deletedFeedItems.filter((item) => !unheartedIds[item.id]);

    // Step 1: ALWAYS perform a slow human-like downward browsing scroll BEFORE touching or deleting ANY deleted image
    if (
      siteViewer?.kind === 'pixiv-feed' &&
      siteViewer.items.length > 0 &&
      preDeleteBrowseKey !== currentFeedKey
    ) {
      let cancelledBrowse = false;
      const items = siteViewer.items;
      const stepMs = getAiHumanSearchStepMs(aiPageSpeed);
      const scroller = feedScrollContainerRef.current;
      const maxTop = scroller
        ? Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        : 0;

      // Scroll smoothly down from top: at least ~45% of page (or first deleted card position) when deleted items exist, or full 100% otherwise
      let targetScrollTop = maxTop;
      if (pending.length > 0 && scroller) {
        const firstCardEl = cardRefs.current[pending[0].id];
        const firstCardTop = firstCardEl
          ? Math.max(
              0,
              firstCardEl.offsetTop - Math.round(scroller.clientHeight * 0.25),
            )
          : 0;
        targetScrollTop = Math.min(
          maxTop,
          Math.max(Math.round(maxTop * 0.42), firstCardTop),
        );
      }

      const numSteps = pending.length > 0 ? 6 : 8;
      const scrollPositions = computeSlowScrollCheckpoints(
        0,
        targetScrollTop,
        numSteps,
      );
      const searchTotalMs = numSteps * stepMs;
      const startedAt = Date.now();

      setAiPressingArrow(null);
      setAiCleaningNote(
        pending.length > 0
          ? 'جاري النزول ببطء وتصفح الصفحة للبحث عن الصور المحذوفة كالبشر...'
          : 'جاري النزول ببطء عبر الصفحة للبحث عن أي صورة محذوفة...',
      );
      emitTimer({
        phase: 'searching',
        remainingMs: searchTotalMs,
        totalMs: searchTotalMs,
        pendingCount: pending.length,
      });

      const scrollStepTimers: number[] = [];
      scrollPositions.forEach((posTop, idx) => {
        const t = window.setTimeout(() => {
          if (cancelledBrowse) return;
          const activeScroller = feedScrollContainerRef.current;
          if (activeScroller) {
            try {
              activeScroller.scrollTo({ top: posTop, behavior: 'smooth' });
            } catch {
              activeScroller.scrollTop = posTop;
            }
          }
          const ratio = (idx + 1) / numSteps;
          const sampleIdx = Math.min(
            items.length - 1,
            Math.floor(items.length * Math.min(0.92, ratio * (pending.length > 0 ? 0.55 : 0.95))),
          );
          if (items[sampleIdx]) {
            const sampleId = items[sampleIdx].id;
            setAiActiveCardId(sampleId);
            const sampleEl = cardRefs.current[sampleId];
            if (sampleEl) {
              void humanMoveToElement(sampleEl, {
                label: 'تصفح وفحص البطاقات...',
                durationMs: Math.min(280, Math.max(140, Math.round(stepMs * 0.6))),
                phase: 'moving',
                scrollIntoView: false,
                isCancelled: () => cancelledBrowse,
              });
            }
          }
        }, idx * stepMs);
        scrollStepTimers.push(t);
      });

      const tickInterval = window.setInterval(() => {
        if (cancelledBrowse) return;
        const rem = Math.max(0, searchTotalMs - (Date.now() - startedAt));
        emitTimer({
          phase: 'searching',
          remainingMs: rem,
          totalMs: searchTotalMs,
          pendingCount: pending.length,
        });
      }, 100);

      const finishTimer = window.setTimeout(() => {
        if (cancelledBrowse) return;
        setAiActiveCardId(null);
        setPreDeleteBrowseKey(currentFeedKey);
        if (pending.length === 0) {
          setScannedPageKey(pageUrl);
        }
      }, searchTotalMs);

      return () => {
        cancelledBrowse = true;
        scrollStepTimers.forEach((id) => window.clearTimeout(id));
        window.clearInterval(tickInterval);
        window.clearTimeout(finishTimer);
      };
    }

    // Step 2: Slowly approach each pending deleted item in multiple gentle scroll steps, focus it, and unheart
    if (pending.length > 0) {
      let cancelled = false;
      const target = pending[0];
      const approachMs = getAiPreDeleteApproachMs(aiDeleteSpeed);
      const deleteDelayMs = getAiDeleteIntervalMs(aiDeleteSpeed);
      const totalCardMs = approachMs + deleteDelayMs;
      const startedAt = Date.now();

      setAiPressingArrow(null);
      setAiActiveCardId(null);

      const scroller = feedScrollContainerRef.current;
      const targetCardEl = cardRefs.current[target.id];
      const startTop = scroller ? scroller.scrollTop : 0;
      const maxTop = scroller
        ? Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        : 0;
      const targetTop =
        scroller && targetCardEl
          ? Math.min(
              maxTop,
              Math.max(
                0,
                targetCardEl.offsetTop - Math.round(scroller.clientHeight * 0.3),
              ),
            )
          : startTop;

      const approachCheckpoints = computeSlowScrollCheckpoints(
        startTop,
        targetTop,
        5,
      );
      const approachStepMs = Math.floor(approachMs / approachCheckpoints.length);
      const approachTimers: number[] = [];

      approachCheckpoints.forEach((posTop, idx) => {
        const t = window.setTimeout(() => {
          if (cancelled) return;
          const activeScroller = feedScrollContainerRef.current;
          if (activeScroller) {
            try {
              activeScroller.scrollTo({ top: posTop, behavior: 'smooth' });
            } catch {
              activeScroller.scrollTop = posTop;
            }
          }
        }, idx * approachStepMs);
        approachTimers.push(t);
      });

      const focusTimer = window.setTimeout(() => {
        if (cancelled) return;
        setAiActiveCardId(target.id);
        if (targetCardEl) {
          try {
            targetCardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } catch {
            // ignore scroll fallback
          }
          void humanMoveToElement(heartBtnRefs.current[target.id] ?? targetCardEl, {
            label: 'تحديد زر القلب للعمل المحذوف...',
            durationMs: Math.min(320, Math.max(180, Math.round(deleteDelayMs * 0.4))),
            phase: 'hovering',
            scrollIntoView: false,
            isCancelled: () => cancelled,
          });
        }
        setAiCleaningNote(
          `تم العثور على الصورة المحذوفة — جاري النقر على زر القلب كالبشر (${pending.length} متبقٍ)...`,
        );
      }, approachMs);

      emitTimer({
        phase: 'deleting',
        remainingMs: totalCardMs,
        totalMs: totalCardMs,
        pendingCount: pending.length,
      });
      setAiCleaningNote(
        `جاري النزول ببطء نحو الصورة المحذوفة (${pending.length} متبقٍ · ${getAiSpeedLabelAr(aiDeleteSpeed)})...`,
      );

      const tickInterval = window.setInterval(() => {
        if (cancelled) return;
        const rem = Math.max(0, totalCardMs - (Date.now() - startedAt));
        emitTimer({
          phase: 'deleting',
          remainingMs: rem,
          totalMs: totalCardMs,
          pendingCount: pending.length,
        });
      }, 100);

      const clickLeadMs = Math.min(340, Math.max(180, Math.round(deleteDelayMs * 0.35)));
      const timer = window.setTimeout(() => {
        if (cancelled) return;
        void (async () => {
          const heartBtn = heartBtnRefs.current[target.id];
          let clickedRealBtn = false;
          if (heartBtn && heartBtn.isConnected) {
            clickedRealBtn = await humanClickElement(heartBtn, {
              label: 'نقر لإزالة القلب',
              moveDurationMs: 180,
              pressDurationMs: 140,
              scrollIntoView: false,
              isCancelled: () => cancelled,
            });
          }
          if (cancelled) return;
          setAiActiveCardId(null);
          if (!clickedRealBtn) {
            setUnheartedIds((prev) => {
              if (prev[target.id]) return prev;
              return { ...prev, [target.id]: true };
            });
          }
          onAiCleanedItemRef.current?.({
            id: target.id,
            title: target.title || `عمل ${target.id}`,
            url: target.artworkUrl,
            reason:
              'تم العثور على بطاقة محذوفة أو خاصة (削除済み もしくは 非公開) والنقر على زر القلب',
          });
        })();
      }, Math.max(approachMs + 120, totalCardMs - clickLeadMs));

      return () => {
        cancelled = true;
        approachTimers.forEach((id) => window.clearTimeout(id));
        window.clearTimeout(focusTimer);
        window.clearInterval(tickInterval);
        window.clearTimeout(timer);
      };
    }

    // Step 3: After cleaning deleted cards, slowly finish scrolling down to the bottom of the page like a human
    if (
      siteViewer?.kind === 'pixiv-feed' &&
      siteViewer.items.length > 0 &&
      scannedPageKey !== pageUrl
    ) {
      let cancelledTail = false;
      const scroller = feedScrollContainerRef.current;
      const startTop = scroller ? scroller.scrollTop : 0;
      const maxTop = scroller
        ? Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        : 0;
      const stepMs = getAiHumanSearchStepMs(aiPageSpeed);
      const tailSteps = 4;
      const tailCheckpoints = computeSlowScrollCheckpoints(
        startTop,
        maxTop,
        tailSteps,
      );
      const tailTotalMs = tailSteps * stepMs;
      const startedAt = Date.now();

      setAiPressingArrow(null);
      setAiCleaningNote(
        'جاري إكمال النزول ببطء لأسفل الصفحة للتأكد من عدم وجود صور محذوفة أخرى...',
      );
      emitTimer({
        phase: 'searching',
        remainingMs: tailTotalMs,
        totalMs: tailTotalMs,
        pendingCount: 0,
      });

      const scrollStepTimers: number[] = [];
      tailCheckpoints.forEach((posTop, idx) => {
        const t = window.setTimeout(() => {
          if (cancelledTail) return;
          const activeScroller = feedScrollContainerRef.current;
          if (activeScroller) {
            try {
              activeScroller.scrollTo({ top: posTop, behavior: 'smooth' });
            } catch {
              activeScroller.scrollTop = posTop;
            }
          }
        }, idx * stepMs);
        scrollStepTimers.push(t);
      });

      const tickInterval = window.setInterval(() => {
        if (cancelledTail) return;
        const rem = Math.max(0, tailTotalMs - (Date.now() - startedAt));
        emitTimer({
          phase: 'searching',
          remainingMs: rem,
          totalMs: tailTotalMs,
          pendingCount: 0,
        });
      }, 100);

      const finishTimer = window.setTimeout(() => {
        if (cancelledTail) return;
        setAiActiveCardId(null);
        setScannedPageKey(pageUrl);
      }, tailTotalMs);

      return () => {
        cancelledTail = true;
        scrollStepTimers.forEach((id) => window.clearTimeout(id));
        window.clearInterval(tickInterval);
        window.clearTimeout(finishTimer);
      };
    }

    // Step 3: Scroll down to the bottom of the page and press the bottom pagination arrow if auto-pagination is enabled
    const canAutoPaginate =
      siteViewer?.kind === 'pixiv-feed' && aiPageDirection !== 'off';
    if (canAutoPaginate) {
      const nextUrl = buildPixivBookmarksPageUrl(pageUrl, aiPageDirection);
      if (!nextUrl) {
        setAiCleaningNote('تم الوصول إلى الصفحة الأولى — توقف التنقل التلقائي.');
        emitTimer({ phase: 'idle', remainingMs: 0, totalMs: 0, pendingCount: 0 });
        return;
      }

      let cancelledNav = false;
      const pageDelayMs = getAiPageIntervalMs(aiPageSpeed);
      const startedAt = Date.now();
      const pressLeadMs = Math.min(480, Math.max(220, Math.floor(pageDelayMs * 0.35)));

      const scroller = feedScrollContainerRef.current;
      if (scroller) {
        try {
          scroller.scrollTo({
            top: scroller.scrollHeight,
            behavior: 'smooth',
          });
        } catch {
          scroller.scrollTop = scroller.scrollHeight;
        }
      }
      if (bottomPagerRef.current) {
        try {
          bottomPagerRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'end',
          });
        } catch {
          // ignore
        }
      }

      emitTimer({
        phase: 'paginating',
        remainingMs: pageDelayMs,
        totalMs: pageDelayMs,
        pendingCount: 0,
        targetDirection: aiPageDirection,
      });
      setAiCleaningNote(
        aiPageDirection === 'next'
          ? 'تم النزول لأسفل الصفحة — جاري الضغط على سهم الصفحة التالية...'
          : 'تم النزول لأسفل الصفحة — جاري الضغط على سهم الصفحة السابقة...',
      );

      const tickInterval = window.setInterval(() => {
        if (cancelledNav) return;
        const rem = Math.max(0, pageDelayMs - (Date.now() - startedAt));
        emitTimer({
          phase: 'paginating',
          remainingMs: rem,
          totalMs: pageDelayMs,
          pendingCount: 0,
          targetDirection: aiPageDirection,
        });
      }, 100);

      const pressTimer = window.setTimeout(() => {
        if (!cancelledNav) {
          setAiPressingArrow(aiPageDirection);
          const btnTestId =
            aiPageDirection === 'next'
              ? '[data-testid="pixiv-page-next-btn"]'
              : '[data-testid="pixiv-page-prev-btn"]';
          const arrowBtn = bottomPagerRef.current?.querySelector(btnTestId) ?? null;
          if (arrowBtn) {
            void humanMoveToElement(arrowBtn, {
              label:
                aiPageDirection === 'next'
                  ? 'التوجه لسهم الصفحة التالية...'
                  : 'التوجه لسهم الصفحة السابقة...',
              durationMs: Math.min(280, Math.max(140, pressLeadMs - 60)),
              phase: 'hovering',
              scrollIntoView: false,
              isCancelled: () => cancelledNav,
            });
          }
        }
      }, Math.max(0, pageDelayMs - pressLeadMs));

      const navTimer = window.setTimeout(() => {
        if (cancelledNav) return;
        void (async () => {
          const btnTestId =
            aiPageDirection === 'next'
              ? '[data-testid="pixiv-page-next-btn"]'
              : '[data-testid="pixiv-page-prev-btn"]';
          const arrowBtn = bottomPagerRef.current?.querySelector(btnTestId) ?? null;
          let clickedArrow = false;
          if (arrowBtn && !(arrowBtn as HTMLButtonElement).disabled) {
            clickedArrow = await humanClickElement(arrowBtn, {
              label:
                aiPageDirection === 'next'
                  ? 'نقر الصفحة التالية'
                  : 'نقر الصفحة السابقة',
              moveDurationMs: 140,
              pressDurationMs: 140,
              scrollIntoView: false,
              hideAfterMs: 450,
              isCancelled: () => cancelledNav,
            });
          }
          if (cancelledNav) return;
          setAiPressingArrow(null);
          emitTimer({ phase: 'idle', remainingMs: 0, totalMs: 0, pendingCount: 0 });
          if (!clickedArrow) {
            onNavigateUrlRef.current(nextUrl);
          }
        })();
      }, pageDelayMs);

      return () => {
        cancelledNav = true;
        window.clearInterval(tickInterval);
        window.clearTimeout(pressTimer);
        window.clearTimeout(navTimer);
      };
    }

    scheduleHideHumanCursor(650);
    emitTimer({ phase: 'idle', remainingMs: 0, totalMs: 0, pendingCount: 0 });
    if (deletedFeedItems.length > 0) {
      setAiCleaningNote(
        `تم تنظيف ${deletedFeedItems.length} عمل محذوف/خاص والنقر على زر القلب بالكامل.`,
      );
    } else {
      setAiCleaningNote(
        'تم فحص الصفحة بالكامل — المفضلة نظيفة ولا توجد صور محذوفة.',
      );
    }
  }, [
    aiAutoCleanEnabled,
    aiDeleteSpeed,
    aiPageDirection,
    aiPageSpeed,
    currentFeedKey,
    deletedFeedItems,
    expectedInitialThumbs,
    isPageLoading,
    pageLoadReadyKey,
    pageUrl,
    preDeleteBrowseKey,
    scannedPageKey,
    siteViewer,
    unheartedIds,
  ]);

  const effectiveTimer = aiTimerState ?? localTimer;
  const timerProgressPct =
    effectiveTimer.totalMs > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((effectiveTimer.totalMs - effectiveTimer.remainingMs) /
                effectiveTimer.totalMs) *
                100,
            ),
          ),
        )
      : 0;

  const handleQuickDownload = async (item: ExtractedImageItem) => {
    if (downloadingId) return;
    setDownloadingId(item.id);
    setDownloadFeedback(null);
    try {
      await downloadExtractedImage(item, 'original', pageUrl);
      setDownloadFeedback(`تم تحميل ${item.alt}`);
    } catch {
      setDownloadFeedback('تعذر تحميل الصورة. حاول مرة أخرى.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (siteViewer?.kind === 'pixiv-login') {
    return (
      <div
        data-testid="pixiv-login-viewer"
        className="flex h-full w-full flex-col bg-[#18181B] text-zinc-100"
      >
        <PixivNavHeader activeSection="login" onNavigateUrl={onNavigateUrl} />
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-center shadow-xl">
            <p className="font-display text-2xl font-extrabold text-[#0096FA]">
              pixiv
            </p>
            <h1 className="mt-2 text-base font-bold text-white">
              تسجيل الدخول الرسمي إلى Pixiv
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              تمنع منصة Pixiv فتح صفحة تسجيل الدخول داخل إطار خارجي لحماية
              حسابات المستخدمين. يمكنك فتح صفحة الدخول الرسمية مباشرةً في متصفحك،
              كما يمكنك تصفح الرئيسية و Discovery والصور هنا دون تسجيل دخول.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://accounts.pixiv.net/login"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0096FA] px-4 text-xs font-semibold text-white hover:bg-[#0082D9]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>فتح صفحة تسجيل الدخول الرسمية</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() =>
                  onNavigateUrl('https://www.pixiv.net/discovery?mode=all')
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>تصفح Discovery</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (siteViewer?.kind === 'pixiv-feed') {
    return (
      <div
        data-testid="pixiv-feed-viewer"
        className="flex h-full w-full flex-col bg-[#18181B] text-zinc-100"
      >
        <PixivNavHeader
          activeSection={siteViewer.section}
          initialSearch={siteViewer.searchQuery}
          onNavigateUrl={onNavigateUrl}
        />

        <div
          ref={feedScrollContainerRef}
          data-testid="pixiv-feed-scroll-container"
          className="flex-1 overflow-y-auto px-4 py-5 sm:px-6"
        >
          <div className="mx-auto max-w-6xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-base font-bold text-white sm:text-lg">
                  {siteViewer.heading}
                </h1>
                <p className="text-xs text-zinc-400">
                  اضغط على أي عمل فني لفتحه وعرض جميع صوره بدقتها الكاملة
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenSelection}
                  className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <Images className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {hasScannedImages && images.length > 0
                      ? `تحميل المصغّرات (${images.length})`
                      : 'تحميل المصغّرات'}
                  </span>
                </button>
                <a
                  href={pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  <span>فتح خارجي</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {(siteViewer.section === 'bookmarks' ||
              aiAutoCleanEnabled ||
              deletedFeedItems.length > 0) && (
              <div
                data-testid="viewer-ai-cleaner-bar"
                className={`flex flex-col gap-2.5 rounded-xl border px-3.5 py-3 text-xs ${
                  aiAutoCleanEnabled
                    ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-100'
                    : 'border-zinc-800 bg-zinc-900/90 text-zinc-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles
                      className={`h-4 w-4 shrink-0 ${
                        aiAutoCleanEnabled
                          ? 'text-emerald-400 animate-pulse'
                          : 'text-zinc-400'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-bold">
                        {aiAutoCleanEnabled
                          ? 'التنظيف التلقائي بالذكاء الاصطناعي (AI) مفعّل'
                          : 'التنظيف التلقائي بالذكاء الاصطناعي (AI) متوقف'}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {aiCleaningNote ??
                          `تم رصد ${deletedFeedItems.length} عمل محذوف/خاص — فعّل التلقائي لإزالة زر القلب بهدوء.`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {onToggleAiAutoClean && (
                      <button
                        type="button"
                        data-testid="viewer-ai-auto-toggle"
                        onClick={onToggleAiAutoClean}
                        className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
                          aiAutoCleanEnabled
                            ? 'bg-rose-600 text-white hover:bg-rose-500'
                            : 'bg-emerald-600 text-white hover:bg-emerald-500'
                        }`}
                      >
                        <span>
                          {aiAutoCleanEnabled ? 'إيقاف التلقائي' : 'تفعيل التلقائي AI'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Visual Speed & Countdown Progress Meter */}
                <div
                  data-testid="viewer-ai-timer-bar"
                  className="rounded-lg border border-zinc-800/90 bg-zinc-950/60 px-3 py-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                      <Clock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>
                        {effectiveTimer.phase === 'loading_page'
                          ? 'انتظار اكتمال تحميل الصفحة...'
                          : effectiveTimer.phase === 'searching'
                            ? 'جاري البحث والتمرير في الصفحة...'
                            : effectiveTimer.phase === 'deleting'
                              ? `مؤقت الحذف (${effectiveTimer.pendingCount} متبقٍ)`
                              : effectiveTimer.phase === 'paginating'
                                ? `مؤقت الانتقال (${effectiveTimer.targetDirection === 'prev' ? 'السابق' : 'التالي'})`
                                : aiAutoCleanEnabled
                                  ? 'في وضع المراقبة التلقائية'
                                  : `السرعة المضبوطة: الحذف ${getAiSpeedLabelAr(aiDeleteSpeed)} · الصفحات ${getAiSpeedLabelAr(aiPageSpeed)}`}
                      </span>
                    </span>
                    <span
                      dir="ltr"
                      data-testid="viewer-ai-countdown-value"
                      className="font-mono text-[11px] font-bold text-emerald-300 tabular-nums"
                    >
                      {effectiveTimer.phase !== 'idle'
                        ? formatCountdownSeconds(effectiveTimer.remainingMs)
                        : formatCountdownSeconds(getAiDeleteIntervalMs(aiDeleteSpeed))}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-100 ${
                        effectiveTimer.phase === 'loading_page'
                          ? 'bg-cyan-400'
                          : effectiveTimer.phase === 'paginating'
                            ? 'bg-[#3B82F6]'
                            : effectiveTimer.phase === 'searching'
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                      }`}
                      style={{
                        width: `${
                          effectiveTimer.phase !== 'idle' ? timerProgressPct : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* Auto-Pagination Direction Selector + Range Sliders for Delete & Page Speed */}
                <div className="flex flex-col gap-2.5 border-t border-zinc-800/80 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    {onChangeAiPageDirection && (
                      <div
                        role="group"
                        aria-label="اختيار الانتقال التلقائي للصفحات"
                        className="flex flex-wrap items-center gap-1"
                      >
                        <span className="ml-1 text-[11px] font-semibold text-zinc-400">
                          تلقائي الصفحة:
                        </span>
                        <button
                          type="button"
                          data-testid="viewer-ai-page-prev"
                          onClick={() => onChangeAiPageDirection('prev')}
                          className={`inline-flex min-h-[30px] items-center rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
                            aiPageDirection === 'prev'
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }`}
                        >
                          السابق
                        </button>
                        <button
                          type="button"
                          data-testid="viewer-ai-page-off"
                          onClick={() => onChangeAiPageDirection('off')}
                          className={`inline-flex min-h-[30px] items-center rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
                            aiPageDirection === 'off'
                              ? 'bg-zinc-600 text-white'
                              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }`}
                        >
                          متوقف
                        </button>
                        <button
                          type="button"
                          data-testid="viewer-ai-page-next"
                          onClick={() => onChangeAiPageDirection('next')}
                          className={`inline-flex min-h-[30px] items-center rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
                            aiPageDirection === 'next'
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }`}
                        >
                          التالي
                        </button>
                      </div>
                    )}
                  </div>

                  {(onChangeAiDeleteSpeed || onChangeAiPageSpeed) && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {onChangeAiDeleteSpeed && (() => {
                        const deleteMs = clampAiDeleteSpeedMs(aiDeleteSpeed);
                        return (
                          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-2">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="inline-flex items-center gap-1 font-semibold text-zinc-300">
                                <Gauge className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                                <span>سرعة حذف المحذوفات:</span>
                              </span>
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 tabular-nums">
                                <span>{getAiSpeedLabelAr(deleteMs)}</span>
                                <span aria-hidden="true">·</span>
                                <span dir="ltr" className="font-mono">{formatCountdownSeconds(deleteMs)}</span>
                              </span>
                            </div>
                            <input
                              type="range"
                              data-testid="viewer-ai-delete-speed-slider"
                              aria-label="سرعة حذف الصور المحذوفة"
                              min={AI_DELETE_SPEED_MIN_MS}
                              max={AI_DELETE_SPEED_MAX_MS}
                              step={AI_DELETE_SPEED_STEP_MS}
                              value={deleteMs}
                              onChange={(e) => onChangeAiDeleteSpeed(Number(e.target.value))}
                              className="mt-1.5 h-2 w-full cursor-pointer accent-amber-400"
                            />
                          </div>
                        );
                      })()}

                      {onChangeAiPageSpeed && (() => {
                        const pageMs = clampAiPageSpeedMs(aiPageSpeed);
                        return (
                          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-2">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-semibold text-zinc-300">
                                سرعة التنقل بين الصفحات:
                              </span>
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-300 tabular-nums">
                                <span>{getAiSpeedLabelAr(pageMs)}</span>
                                <span aria-hidden="true">·</span>
                                <span dir="ltr" className="font-mono">{formatCountdownSeconds(pageMs)}</span>
                              </span>
                            </div>
                            <input
                              type="range"
                              data-testid="viewer-ai-page-speed-slider"
                              aria-label="سرعة التنقل التلقائي بين الصفحات"
                              min={AI_PAGE_SPEED_MIN_MS}
                              max={AI_PAGE_SPEED_MAX_MS}
                              step={AI_PAGE_SPEED_STEP_MS}
                              value={pageMs}
                              onChange={(e) => onChangeAiPageSpeed(Number(e.target.value))}
                              className="mt-1.5 h-2 w-full cursor-pointer accent-[#3B82F6]"
                            />
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            )}

            {siteViewer.items.length === 0 ? (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-10 text-center text-sm text-zinc-400">
                {siteViewer.section === 'bookmarks'
                  ? 'هذه المفضلة خاصة أو تتطلب تسجيل دخول — في تطبيق أندرويد يعمل التنظيف التلقائي مباشرة على صفحتك المسجّلة.'
                  : 'لم يتم العثور على أعمال فنية مطابقة. جرّب كلمة أخرى أو افتح '}
                {siteViewer.section !== 'bookmarks' && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateUrl('https://www.pixiv.net/discovery?mode=all')
                    }
                    className="font-semibold text-[#0096FA] hover:underline"
                  >
                    Discovery
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {siteViewer.items
                  .filter(
                    (item) =>
                      !cleanFind ||
                      item.title.toLowerCase().includes(cleanFind) ||
                      item.author.toLowerCase().includes(cleanFind),
                  )
                  .map((item, idx) => {
                    const isDeleted = deletedFeedIdSet.has(item.id);
                    const isUnhearted = Boolean(unheartedIds[item.id]);
                    const showHeart =
                      (Boolean(item.isBookmarked) || isDeleted) && !isUnhearted;

                    const isFocusedByAi = aiActiveCardId === item.id;

                    return (
                      <div
                        key={item.id}
                        ref={(el) => {
                          cardRefs.current[item.id] = el;
                        }}
                        role="button"
                        tabIndex={0}
                        data-testid={`pixiv-feed-card-${idx}`}
                        data-ai-focused={isFocusedByAi ? 'true' : 'false'}
                        onClick={() => onNavigateUrl(item.artworkUrl)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onNavigateUrl(item.artworkUrl);
                          }
                        }}
                        {...bindLongPress({
                          title: item.title,
                          linkUrl: item.artworkUrl,
                          imageUrl: item.thumbUrl,
                          previewImageUrl: item.thumbUrl,
                          refererUrl: pageUrl,
                          requiresProxy: true,
                        })}
                        className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border text-right transition-all hover:border-[#0096FA] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0096FA] ${
                          isFocusedByAi
                            ? 'ring-2 ring-[#0096FA] border-[#0096FA] shadow-xl scale-[1.01]'
                            : ''
                        } ${
                          isDeleted && isUnhearted
                            ? 'border-emerald-500/40 bg-zinc-900/50 opacity-50'
                            : isDeleted
                              ? 'border-rose-500/50 bg-zinc-200 text-zinc-700'
                              : 'border-zinc-800 bg-zinc-900'
                        }`}
                      >
                        <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-950">
                          {isDeleted ? (
                            <div className="flex h-full w-full flex-col items-center justify-center bg-[#E4E4E7] px-2 text-center text-zinc-600">
                              <FileQuestion className="h-12 w-12 text-zinc-400" aria-hidden="true" />
                              <span className="mt-2 text-xs font-extrabold">
                                削除済み
                              </span>
                              <span className="text-[10px] font-bold">
                                もしくは 非公開
                              </span>
                              {isUnhearted && (
                                <span className="mt-2 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                  تمت إزالة القلب ✓
                                </span>
                              )}
                            </div>
                          ) : (
                            <img
                              ref={(imgEl) => {
                                if (imgEl && imgEl.complete && idx < 18) {
                                  markThumbSettled(`${currentFeedKey}::${item.id}`);
                                }
                              }}
                              src={buildProxyImageUrl(item.thumbUrl, pageUrl)}
                              alt={item.title}
                              loading={idx < 18 ? 'eager' : 'lazy'}
                              onLoad={() => {
                                if (idx < 18) {
                                  markThumbSettled(`${currentFeedKey}::${item.id}`);
                                }
                              }}
                              onError={() => {
                                if (idx < 18) {
                                  markThumbSettled(`${currentFeedKey}::${item.id}`);
                                }
                              }}
                              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                          )}

                          {item.pageCount > 1 && !isDeleted && (
                            <span
                              dir="ltr"
                              className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white tabular-nums"
                            >
                              <Layers className="h-3 w-3" aria-hidden="true" />
                              {item.pageCount}
                            </span>
                          )}

                          {(Boolean(item.isBookmarked) || isDeleted) && (
                            <button
                              type="button"
                              ref={(el) => {
                                heartBtnRefs.current[item.id] = el;
                              }}
                              data-testid={`pixiv-card-heart-${idx}`}
                              aria-label={
                                showHeart
                                  ? 'إزالة من المفضلة'
                                  : 'تمت إزالة القلب'
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                setUnheartedIds((prev) => ({
                                  ...prev,
                                  [item.id]: !prev[item.id],
                                }));
                              }}
                              className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/45 backdrop-blur-xs transition-transform hover:scale-110"
                            >
                              <Heart
                                className={`h-4 w-4 ${
                                  showHeart
                                    ? 'fill-rose-500 text-rose-500'
                                    : 'text-zinc-300'
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          )}
                        </div>
                        <div className="px-2.5 py-2">
                          <p
                            className={`truncate text-xs font-semibold ${
                              isDeleted && !isUnhearted ? 'text-zinc-800' : 'text-zinc-100'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                            {item.author}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            <PixivPaginationStrip
              pageUrl={pageUrl}
              onNavigateUrl={onNavigateUrl}
              pressingArrow={aiPressingArrow}
              innerRef={bottomPagerRef}
            />
          </div>
        </div>
      </div>
    );
  }

  if (siteViewer?.kind === 'pixiv-artwork') {
    return (
      <div
        data-testid="pixiv-artwork-viewer"
        className="flex h-full w-full flex-col bg-[#18181B] text-zinc-100"
      >
        <PixivNavHeader activeSection="artwork" onNavigateUrl={onNavigateUrl} />

        <div className="flex-1 overflow-y-auto">
          {/* Artwork Header */}
          <div className="border-b border-zinc-800 bg-[#18181B]/95 px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-base font-bold text-white sm:text-lg">
                    {siteViewer.title}
                  </h1>
                  <span className="shrink-0 text-xs text-zinc-400 tabular-nums">
                    ({siteViewer.totalPages} صور)
                  </span>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
                  <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{siteViewer.author}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenSelection}
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <Images className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {hasScannedImages && images.length > 0
                      ? `اختيار وتحميل (${images.length})`
                      : 'اختيار وتحميل'}
                  </span>
                </button>

                <a
                  href={pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  <span>فتح في Pixiv</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {downloadFeedback && (
              <p
                role="status"
                className="mx-auto mt-2 max-w-4xl text-xs font-medium text-emerald-400"
              >
                {downloadFeedback}
              </p>
            )}
          </div>

          {/* Full-Resolution Artwork Pages */}
          <div className="mx-auto max-w-3xl space-y-5 px-4 py-5 sm:px-6">
            {images.map((item, idx) => {
              const imgSrc = buildProxyImageUrl(
                item.previewUrl ?? item.url,
                pageUrl,
              );
              const isDownloading = downloadingId === item.id;

              return (
                <figure
                  key={item.id}
                  data-testid={`pixiv-page-figure-${idx}`}
                  {...bindLongPress({
                    title: item.alt || siteViewer.title,
                    linkUrl: pageUrl,
                    imageUrl: item.url,
                    previewImageUrl: item.previewUrl ?? item.url,
                    refererUrl: pageUrl,
                    requiresProxy: true,
                  })}
                  className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-xl"
                >
                  <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2 text-xs text-zinc-400">
                    <span dir="ltr" className="font-mono tabular-nums">
                      {idx + 1} / {images.length}
                      {item.initialWidth && item.initialHeight
                        ? ` · ${item.initialWidth}×${item.initialHeight}`
                        : ''}
                    </span>
                    <button
                      type="button"
                      disabled={Boolean(downloadingId)}
                      onClick={() => void handleQuickDownload(item)}
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-zinc-800 px-2.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:opacity-50"
                    >
                      {isDownloading ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>تحميل</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-center bg-black/40">
                    <img
                      src={imgSrc}
                      alt={item.alt}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      className="max-h-[78vh] w-auto max-w-full object-contain"
                    />
                  </div>
                </figure>
              );
            })}

            {siteViewer.tags.length > 0 && (
              <p className="pb-14 text-center text-xs text-zinc-400">
                {siteViewer.tags.map((tag) => `#${tag}`).join(' · ')}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Fallback clean in-app page summary for any other site with X-Frame-Options
  return (
    <div
      data-testid="blocked-site-summary"
      className="h-full w-full overflow-y-auto bg-[#FAFAFA] px-4 py-6 sm:px-6"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="font-display truncate text-lg font-bold text-zinc-900">
                {pageTitle || 'معاينة الصفحة'}
              </h1>
              <p
                dir="ltr"
                className="mt-1 truncate font-mono text-xs text-zinc-500"
              >
                {pageUrl}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenSelection}
                className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <Images className="h-4 w-4" aria-hidden="true" />
                <span>
                  {hasScannedImages && images.length > 0
                    ? `عرض واختيار الصور (${images.length})`
                    : 'عرض واختيار الصور'}
                </span>
              </button>

              <a
                href={pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                <span>فتح الموقع الأصلي</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images
              .filter(
                (img) =>
                  !cleanFind ||
                  img.alt.toLowerCase().includes(cleanFind) ||
                  img.url.toLowerCase().includes(cleanFind),
              )
              .slice(0, 8)
              .map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  data-testid={`blocked-site-image-card-${idx}`}
                  onClick={onOpenSelection}
                  {...bindLongPress({
                    title: img.alt || pageTitle || 'صورة',
                    linkUrl: img.url,
                    imageUrl: img.url,
                    previewImageUrl: img.previewUrl ?? img.url,
                    refererUrl: pageUrl,
                    requiresProxy: Boolean(img.requiresProxyPreview),
                  })}
                  className="group overflow-hidden rounded-xl border border-zinc-200 bg-white text-right transition-shadow hover:shadow-md"
                >
                <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                  <img
                    src={
                      img.requiresProxyPreview
                        ? buildProxyImageUrl(img.previewUrl ?? img.url, pageUrl)
                        : img.url
                    }
                    alt={img.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <p className="truncate px-2.5 py-2 text-xs text-zinc-700">
                  {img.alt}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
