export interface PixivBookmarkCandidate {
  id: string;
  title?: string;
  author?: string;
  thumbUrl?: string;
  artworkUrl?: string;
  isBookmarkable?: boolean;
  restrict?: number;
  pageCount?: number;
  statusText?: string;
}

export interface PixivBookmarkClassification {
  id: string;
  isDeletedOrPrivate: boolean;
  reason: string;
}

const DELETED_TEXT_PATTERNS = [
  '削除済み',
  '非公開',
  'もしくは非公開',
  'deleted or private',
  'has been deleted',
  'no longer available',
  'private artwork',
  '-----',
];

const PLACEHOLDER_URL_PATTERNS = [
  'limit_unknown',
  'common/images/unknown',
  'no_profile',
  'no_image',
  '/images/limit_',
];

export function isPixivDeletedOrPrivateEntry(
  candidate: PixivBookmarkCandidate,
): PixivBookmarkClassification {
  if (candidate.isBookmarkable === false) {
    return {
      id: candidate.id,
      isDeletedOrPrivate: true,
      reason: 'العمل محذوف أو غير متاح (isBookmarkable=false)',
    };
  }

  const combinedText = `${candidate.title ?? ''} ${candidate.statusText ?? ''}`
    .trim()
    .toLowerCase();

  for (const pattern of DELETED_TEXT_PATTERNS) {
    if (
      pattern === '-----'
        ? (candidate.title ?? '').trim() === '-----'
        : combinedText.includes(pattern.toLowerCase())
    ) {
      return {
        id: candidate.id,
        isDeletedOrPrivate: true,
        reason: 'العمل يظهر كـ "محذوف أو خاص" (削除済み / 非公開)',
      };
    }
  }

  const thumb = (candidate.thumbUrl ?? '').trim().toLowerCase();
  if (!thumb) {
    return {
      id: candidate.id,
      isDeletedOrPrivate: true,
      reason: 'لا توجد صورة معاينة متاحة للعمل المحفوظ',
    };
  }

  for (const urlPat of PLACEHOLDER_URL_PATTERNS) {
    if (thumb.includes(urlPat)) {
      return {
        id: candidate.id,
        isDeletedOrPrivate: true,
        reason: 'تظهر صورة بديلة لعلامة الحذف أو الخصوصية',
      };
    }
  }

  if (typeof candidate.pageCount === 'number' && candidate.pageCount <= 0) {
    return {
      id: candidate.id,
      isDeletedOrPrivate: true,
      reason: 'عدد صفحات العمل يساوي صفر',
    };
  }

  return {
    id: candidate.id,
    isDeletedOrPrivate: false,
    reason: 'عمل متاح وصالح',
  };
}

export function findDeletedBookmarkIds(
  candidates: PixivBookmarkCandidate[],
): PixivBookmarkClassification[] {
  return candidates
    .map((c) => isPixivDeletedOrPrivateEntry(c))
    .filter((res) => res.isDeletedOrPrivate);
}

export function isPixivFeedCardDeleted(
  item: PixivBookmarkCandidate & { isDeletedOrPrivate?: boolean },
): boolean {
  if (item.isDeletedOrPrivate === true) return true;
  if (item.isDeletedOrPrivate === false) return false;
  return isPixivDeletedOrPrivateEntry(item).isDeletedOrPrivate;
}

export type AiAutoPageDirection = 'off' | 'next' | 'prev';

export type AiCleanSpeedPreset = 'slow' | 'normal' | 'fast';

export type AiSpeedValue = AiCleanSpeedPreset | number;

export const AI_DELETE_SPEED_MIN_MS = 400;
export const AI_DELETE_SPEED_MAX_MS = 5000;
export const AI_DELETE_SPEED_STEP_MS = 100;

export const AI_PAGE_SPEED_MIN_MS = 500;
export const AI_PAGE_SPEED_MAX_MS = 6000;
export const AI_PAGE_SPEED_STEP_MS = 100;

export interface AiLiveTimerState {
  phase: 'idle' | 'loading_page' | 'searching' | 'deleting' | 'paginating';
  remainingMs: number;
  totalMs: number;
  pendingCount: number;
  targetDirection?: AiAutoPageDirection;
}

export const AI_DELETE_INTERVAL_MS: Record<AiCleanSpeedPreset, number> = {
  slow: 3200,
  normal: 1850,
  fast: 900,
};

export const AI_PAGE_INTERVAL_MS: Record<AiCleanSpeedPreset, number> = {
  slow: 4000,
  normal: 2200,
  fast: 1000,
};

export const AI_PAGE_LOAD_SETTLE_MS: Record<AiCleanSpeedPreset, number> = {
  slow: 3500,
  normal: 2500,
  fast: 1500,
};

export const AI_PAGE_LOAD_MAX_WAIT_MS: Record<AiCleanSpeedPreset, number> = {
  slow: 12000,
  normal: 9000,
  fast: 6000,
};

export const AI_HUMAN_SCROLL_STEP_MS: Record<AiCleanSpeedPreset, number> = {
  slow: 950,
  normal: 680,
  fast: 420,
};

export const AI_PRE_DELETE_APPROACH_MS: Record<AiCleanSpeedPreset, number> = {
  slow: 2400,
  normal: 1650,
  fast: 950,
};

export function sanitizeAiSpeedPreset(raw: unknown): AiCleanSpeedPreset {
  if (raw === 'slow' || raw === 'normal' || raw === 'fast') {
    return raw;
  }
  return 'normal';
}

export function clampAiDeleteSpeedMs(raw: unknown): number {
  if (raw === 'slow' || raw === 'normal' || raw === 'fast') {
    return AI_DELETE_INTERVAL_MS[raw];
  }
  if (raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '')) {
    return AI_DELETE_INTERVAL_MS.normal;
  }
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (Number.isFinite(num) && num > 0) {
    const snapped = Math.round(num / AI_DELETE_SPEED_STEP_MS) * AI_DELETE_SPEED_STEP_MS;
    return Math.min(AI_DELETE_SPEED_MAX_MS, Math.max(AI_DELETE_SPEED_MIN_MS, snapped));
  }
  return AI_DELETE_INTERVAL_MS.normal;
}

export function clampAiPageSpeedMs(raw: unknown): number {
  if (raw === 'slow' || raw === 'normal' || raw === 'fast') {
    return AI_PAGE_INTERVAL_MS[raw];
  }
  if (raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '')) {
    return AI_PAGE_INTERVAL_MS.normal;
  }
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (Number.isFinite(num) && num > 0) {
    const snapped = Math.round(num / AI_PAGE_SPEED_STEP_MS) * AI_PAGE_SPEED_STEP_MS;
    return Math.min(AI_PAGE_SPEED_MAX_MS, Math.max(AI_PAGE_SPEED_MIN_MS, snapped));
  }
  return AI_PAGE_INTERVAL_MS.normal;
}

export function getAiDeleteIntervalMs(speed: AiSpeedValue): number {
  return clampAiDeleteSpeedMs(speed);
}

export function getAiPageIntervalMs(speed: AiSpeedValue): number {
  return clampAiPageSpeedMs(speed);
}

function interpolateSpeedMs(
  ms: number,
  fastAnchorMs: number,
  slowAnchorMs: number,
  outFast: number,
  outSlow: number,
): number {
  const ratio = Math.min(
    1,
    Math.max(0, (ms - fastAnchorMs) / Math.max(1, slowAnchorMs - fastAnchorMs)),
  );
  return Math.round(outFast + (outSlow - outFast) * ratio);
}

export function getAiPageLoadSettleMs(speed: AiSpeedValue): number {
  if (typeof speed === 'string') {
    return AI_PAGE_LOAD_SETTLE_MS[speed] ?? AI_PAGE_LOAD_SETTLE_MS.normal;
  }
  const clamped = clampAiPageSpeedMs(speed);
  return clamped <= AI_PAGE_INTERVAL_MS.normal
    ? interpolateSpeedMs(
        clamped,
        AI_PAGE_INTERVAL_MS.fast,
        AI_PAGE_INTERVAL_MS.normal,
        AI_PAGE_LOAD_SETTLE_MS.fast,
        AI_PAGE_LOAD_SETTLE_MS.normal,
      )
    : interpolateSpeedMs(
        clamped,
        AI_PAGE_INTERVAL_MS.normal,
        AI_PAGE_INTERVAL_MS.slow,
        AI_PAGE_LOAD_SETTLE_MS.normal,
        AI_PAGE_LOAD_SETTLE_MS.slow,
      );
}

export function getAiPageLoadMaxWaitMs(speed: AiSpeedValue): number {
  if (typeof speed === 'string') {
    return AI_PAGE_LOAD_MAX_WAIT_MS[speed] ?? AI_PAGE_LOAD_MAX_WAIT_MS.normal;
  }
  const clamped = clampAiPageSpeedMs(speed);
  return clamped <= AI_PAGE_INTERVAL_MS.normal
    ? interpolateSpeedMs(
        clamped,
        AI_PAGE_INTERVAL_MS.fast,
        AI_PAGE_INTERVAL_MS.normal,
        AI_PAGE_LOAD_MAX_WAIT_MS.fast,
        AI_PAGE_LOAD_MAX_WAIT_MS.normal,
      )
    : interpolateSpeedMs(
        clamped,
        AI_PAGE_INTERVAL_MS.normal,
        AI_PAGE_INTERVAL_MS.slow,
        AI_PAGE_LOAD_MAX_WAIT_MS.normal,
        AI_PAGE_LOAD_MAX_WAIT_MS.slow,
      );
}

export function getAiHumanSearchStepMs(speed: AiSpeedValue): number {
  if (typeof speed === 'string') {
    return AI_HUMAN_SCROLL_STEP_MS[speed] ?? AI_HUMAN_SCROLL_STEP_MS.normal;
  }
  const clamped = clampAiPageSpeedMs(speed);
  return clamped <= AI_PAGE_INTERVAL_MS.normal
    ? interpolateSpeedMs(
        clamped,
        AI_PAGE_INTERVAL_MS.fast,
        AI_PAGE_INTERVAL_MS.normal,
        AI_HUMAN_SCROLL_STEP_MS.fast,
        AI_HUMAN_SCROLL_STEP_MS.normal,
      )
    : interpolateSpeedMs(
        clamped,
        AI_PAGE_INTERVAL_MS.normal,
        AI_PAGE_INTERVAL_MS.slow,
        AI_HUMAN_SCROLL_STEP_MS.normal,
        AI_HUMAN_SCROLL_STEP_MS.slow,
      );
}

export function getAiPreDeleteApproachMs(speed: AiSpeedValue): number {
  if (typeof speed === 'string') {
    return AI_PRE_DELETE_APPROACH_MS[speed] ?? AI_PRE_DELETE_APPROACH_MS.normal;
  }
  const clamped = clampAiDeleteSpeedMs(speed);
  return clamped <= AI_DELETE_INTERVAL_MS.normal
    ? interpolateSpeedMs(
        clamped,
        AI_DELETE_INTERVAL_MS.fast,
        AI_DELETE_INTERVAL_MS.normal,
        AI_PRE_DELETE_APPROACH_MS.fast,
        AI_PRE_DELETE_APPROACH_MS.normal,
      )
    : interpolateSpeedMs(
        clamped,
        AI_DELETE_INTERVAL_MS.normal,
        AI_DELETE_INTERVAL_MS.slow,
        AI_PRE_DELETE_APPROACH_MS.normal,
        AI_PRE_DELETE_APPROACH_MS.slow,
      );
}

export function computeSlowScrollCheckpoints(
  startTop: number,
  targetTop: number,
  steps = 6,
): number[] {
  const safeStart = Math.max(0, Math.round(startTop));
  const safeTarget = Math.max(0, Math.round(targetTop));
  const count = Math.max(1, Math.min(12, Math.floor(steps)));
  const delta = safeTarget - safeStart;
  return Array.from({ length: count }, (_, idx) => {
    const progress = (idx + 1) / count;
    // Slight ease-in-out curve for natural human scrolling feel
    const eased =
      progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    return Math.max(0, Math.round(safeStart + delta * eased));
  });
}

export interface FeedPageLoadReadinessInput {
  isExternalPageLoading?: boolean;
  expectedImageCount: number;
  settledImageCount: number;
  elapsedSinceNavMs: number;
  settleMs: number;
  maxWaitMs: number;
}

export interface FeedPageLoadReadinessResult {
  ready: boolean;
  remainingMs: number;
  totalMs: number;
}

export function evaluateFeedPageLoadReadiness(
  input: FeedPageLoadReadinessInput,
): FeedPageLoadReadinessResult {
  const safeSettle = Math.max(250, input.settleMs);
  const safeMaxWait = Math.max(safeSettle, input.maxWaitMs);
  const safeElapsed = Math.max(0, input.elapsedSinceNavMs);

  if (input.isExternalPageLoading) {
    return {
      ready: false,
      remainingMs: safeSettle,
      totalMs: safeSettle,
    };
  }

  const imagesAllSettled =
    input.expectedImageCount <= 0 ||
    input.settledImageCount >= input.expectedImageCount;

  if (imagesAllSettled) {
    const remainingSettle = Math.max(0, safeSettle - safeElapsed);
    return {
      ready: remainingSettle === 0,
      remainingMs: remainingSettle,
      totalMs: safeSettle,
    };
  }

  // Wait until initial images load/settle OR maxWaitMs safety timeout is reached
  const remainingWait = Math.max(0, safeMaxWait - safeElapsed);
  return {
    ready: remainingWait === 0,
    remainingMs: remainingWait,
    totalMs: safeMaxWait,
  };
}

export function cycleAiSpeedPreset(
  speed: AiCleanSpeedPreset,
): AiCleanSpeedPreset {
  if (speed === 'slow') return 'normal';
  if (speed === 'normal') return 'fast';
  return 'slow';
}

export function getAiSpeedLabelAr(speed: AiSpeedValue): string {
  if (speed === 'slow') return 'بطيء';
  if (speed === 'fast') return 'سريع';
  if (speed === 'normal') return 'متوسط';
  const num = Number(speed);
  if (!Number.isFinite(num)) return 'متوسط';
  if (num <= 1250) return 'سريع';
  if (num >= 2700) return 'بطيء';
  return 'متوسط';
}

export function formatCountdownSeconds(remainingMs: number): string {
  const safeMs = Math.max(0, remainingMs);
  const secs = safeMs / 1000;
  return `${secs.toFixed(1)} ث`;
}

export function getPixivPageNumber(currentUrl: string): number {
  try {
    const parsed = new URL(currentUrl);
    const raw = parsed.searchParams.get('p');
    const n = raw ? Number.parseInt(raw, 10) : 1;
    return Number.isFinite(n) && n >= 1 ? n : 1;
  } catch {
    return 1;
  }
}

export function buildPixivPageNumberUrl(
  currentUrl: string,
  targetPage: number,
): string | null {
  const safePage = Math.floor(targetPage);
  if (!Number.isFinite(safePage) || safePage < 1) {
    return null;
  }
  try {
    const parsed = new URL(currentUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (host !== 'pixiv.net' && !host.endsWith('.pixiv.net')) {
      return null;
    }
    parsed.searchParams.set('p', String(safePage));
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getVisiblePaginationWindow(
  currentPage: number,
  windowSize = 5,
): number[] {
  const safePage =
    Number.isFinite(currentPage) && currentPage >= 1
      ? Math.floor(currentPage)
      : 1;
  const count = Math.max(1, Math.min(9, Math.floor(windowSize)));
  const half = Math.floor(count / 2);
  const start = Math.max(1, safePage - half);
  return Array.from({ length: count }, (_, idx) => start + idx);
}

export function buildPixivBookmarksPageUrl(
  currentUrl: string,
  direction: AiAutoPageDirection,
): string | null {
  if (direction === 'off') return null;
  const currentPage = getPixivPageNumber(currentUrl);
  const nextPage = direction === 'prev' ? currentPage - 1 : currentPage + 1;
  return buildPixivPageNumberUrl(currentUrl, nextPage);
}

export function buildQuickStepPageUrl(
  currentUrl: string,
  direction: 'prev' | 'next',
): string | null {
  const pixivUrl = buildPixivBookmarksPageUrl(currentUrl, direction);
  if (pixivUrl) return pixivUrl;
  try {
    const parsed = new URL(currentUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    for (const key of ['page', 'p']) {
      const raw = parsed.searchParams.get(key);
      if (raw !== null && /^\d+$/.test(raw)) {
        const cur = Math.max(1, Number.parseInt(raw, 10));
        const next = direction === 'prev' ? cur - 1 : cur + 1;
        if (next < 1) return null;
        parsed.searchParams.set(key, String(next));
        return parsed.toString();
      }
    }
    return null;
  } catch {
    return null;
  }
}
