export interface HumanPoint {
  x: number;
  y: number;
}

export interface HumanCursorState {
  active: boolean;
  x: number;
  y: number;
  pressing: boolean;
  rippleNonce: number;
  actionLabel: string;
  phase: 'idle' | 'moving' | 'hovering' | 'clicking' | 'selecting' | 'typing';
}

export const INITIAL_HUMAN_CURSOR_STATE: HumanCursorState = {
  active: false,
  x: 0,
  y: 0,
  pressing: false,
  rippleNonce: 0,
  actionLabel: '',
  phase: 'idle',
};

/**
 * Deterministic ease-in-out cubic curve so human pointer travel starts gently,
 * accelerates across the screen, and slows precisely onto the target control.
 */
export function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/**
 * Computes a deterministic natural human arc (quadratic Bezier) between two screen points.
 * Uses zero randomness so trajectories are smooth, human-like, and 100% reproducible.
 */
export function computeDeterministicHumanPath(
  from: HumanPoint,
  to: HumanPoint,
  steps = 14,
  curveDirection: 1 | -1 = 1,
): HumanPoint[] {
  const safeSteps = Math.max(2, Math.min(40, Math.floor(steps)));
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 1) {
    return [{ x: Math.round(to.x), y: Math.round(to.y) }];
  }

  // Slight perpendicular arc proportional to travel distance, clamped for precision
  const arcOffset = Math.min(42, Math.max(8, distance * 0.12)) * curveDirection;
  const nx = -dy / distance;
  const ny = dx / distance;
  const control: HumanPoint = {
    x: (from.x + to.x) / 2 + nx * arcOffset,
    y: (from.y + to.y) / 2 + ny * arcOffset,
  };

  const points: HumanPoint[] = [];
  for (let i = 1; i <= safeSteps; i++) {
    const t = easeInOutCubic(i / safeSteps);
    const inv = 1 - t;
    const x = inv * inv * from.x + 2 * inv * t * control.x + t * t * to.x;
    const y = inv * inv * from.y + 2 * inv * t * control.y + t * t * to.y;
    points.push({ x: Math.round(x), y: Math.round(y) });
  }

  // Ensure the final point lands deterministically on the exact target coordinates
  points[points.length - 1] = { x: Math.round(to.x), y: Math.round(to.y) };
  return points;
}

/**
 * Computes deterministic human-like per-character keystroke delays in milliseconds.
 * Adds slight natural pauses for spaces and punctuation without any randomness.
 */
export function computeDeterministicKeystrokeDelays(
  text: string,
  baseMs = 42,
): number[] {
  const safeBase = Math.max(16, Math.min(180, Math.round(baseMs)));
  const delays: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') {
      delays.push(Math.round(safeBase * 1.45));
    } else if (/[.,:;!?/\\\-_・、。]/.test(ch)) {
      delays.push(Math.round(safeBase * 1.65));
    } else {
      // Deterministic micro-cadence wave (+/- 18% of baseMs)
      const wave = ((i % 4) - 1.5) * 0.12;
      delays.push(Math.max(18, Math.round(safeBase * (1 + wave))));
    }
  }
  return delays;
}

type CursorListener = (state: HumanCursorState) => void;

const listeners = new Set<CursorListener>();
let currentCursorState: HumanCursorState = { ...INITIAL_HUMAN_CURSOR_STATE };
let hideTimer: number | null = null;
let pathDirectionToggle: 1 | -1 = 1;
let activeActionToken = 0;

function emitCursorState(next: HumanCursorState): void {
  currentCursorState = next;
  listeners.forEach((listener) => {
    try {
      listener(next);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function subscribeHumanCursor(listener: CursorListener): () => void {
  listeners.add(listener);
  listener(currentCursorState);
  return () => {
    listeners.delete(listener);
  };
}

export function getHumanCursorState(): HumanCursorState {
  return currentCursorState;
}

export function resetHumanCursor(): void {
  activeActionToken += 1;
  if (hideTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
  emitCursorState({ ...INITIAL_HUMAN_CURSOR_STATE });
}

export function scheduleHideHumanCursor(delayMs = 850): void {
  if (typeof window === 'undefined') return;
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
  }
  hideTimer = window.setTimeout(() => {
    hideTimer = null;
    emitCursorState({ ...INITIAL_HUMAN_CURSOR_STATE });
  }, Math.max(120, delayMs));
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined') {
      window.setTimeout(resolve, Math.max(0, ms));
    } else {
      setTimeout(resolve, Math.max(0, ms));
    }
  });
}

function getElementCenter(el: Element): HumanPoint | null {
  if (typeof el.getBoundingClientRect !== 'function') return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    x: Math.round(rect.left + rect.width / 2),
    y: Math.round(rect.top + rect.height / 2),
  };
}

function getDefaultStartPoint(): HumanPoint {
  if (currentCursorState.active && (currentCursorState.x > 0 || currentCursorState.y > 0)) {
    return { x: currentCursorState.x, y: currentCursorState.y };
  }
  if (typeof window !== 'undefined') {
    return {
      x: Math.round(window.innerWidth * 0.5),
      y: Math.round(window.innerHeight * 0.78),
    };
  }
  return { x: 320, y: 480 };
}

function applyTemporaryHighlight(el: Element, durationMs: number): void {
  if (!(el instanceof HTMLElement)) return;
  const prevOutline = el.style.outline;
  const prevOutlineOffset = el.style.outlineOffset;
  const prevBoxShadow = el.style.boxShadow;
  el.style.outline = '2px solid #38BDF8';
  el.style.outlineOffset = '2px';
  el.style.boxShadow = '0 0 0 4px rgba(56, 189, 248, 0.28)';
  window.setTimeout(() => {
    if (el.isConnected) {
      el.style.outline = prevOutline;
      el.style.outlineOffset = prevOutlineOffset;
      el.style.boxShadow = prevBoxShadow;
    }
  }, Math.max(180, durationMs));
}

/**
 * Dispatches realistic human pointer + mouse + click events at the target's exact center.
 */
export function dispatchHumanDomClick(el: Element, point?: HumanPoint): void {
  const center = point ?? getElementCenter(el) ?? { x: 0, y: 0 };
  const commonMouseInit: MouseEventInit = {
    bubbles: true,
    cancelable: true,
    view: typeof window !== 'undefined' ? window : undefined,
    clientX: center.x,
    clientY: center.y,
    button: 0,
    buttons: 1,
  };

  try {
    if (typeof PointerEvent === 'function') {
      el.dispatchEvent(
        new PointerEvent('pointerover', { ...commonMouseInit, pointerId: 1, isPrimary: true }),
      );
      el.dispatchEvent(
        new PointerEvent('pointerenter', { ...commonMouseInit, bubbles: false, pointerId: 1, isPrimary: true }),
      );
      el.dispatchEvent(
        new PointerEvent('pointermove', { ...commonMouseInit, pointerId: 1, isPrimary: true }),
      );
      el.dispatchEvent(
        new PointerEvent('pointerdown', { ...commonMouseInit, pointerId: 1, isPrimary: true }),
      );
    }
    el.dispatchEvent(new MouseEvent('mouseover', commonMouseInit));
    el.dispatchEvent(new MouseEvent('mousedown', commonMouseInit));
    if (el instanceof HTMLElement && typeof el.focus === 'function') {
      el.focus({ preventScroll: true });
    }
    if (typeof PointerEvent === 'function') {
      el.dispatchEvent(
        new PointerEvent('pointerup', { ...commonMouseInit, buttons: 0, pointerId: 1, isPrimary: true }),
      );
    }
    el.dispatchEvent(new MouseEvent('mouseup', { ...commonMouseInit, buttons: 0 }));
  } catch {
    // Fallback to native click below
  }

  if (el instanceof HTMLElement && typeof el.click === 'function') {
    el.click();
  } else {
    el.dispatchEvent(new MouseEvent('click', { ...commonMouseInit, buttons: 0 }));
  }
}

export interface HumanMoveOptions {
  label?: string;
  durationMs?: number;
  phase?: HumanCursorState['phase'];
  scrollIntoView?: boolean;
  isCancelled?: () => boolean;
}

/**
 * Moves the visible human pointer smoothly along a deterministic curved arc onto an element.
 */
export async function humanMoveToElement(
  el: Element | null,
  options: HumanMoveOptions = {},
): Promise<HumanPoint | null> {
  if (!el || typeof window === 'undefined') return null;
  if (options.isCancelled?.()) return null;

  const token = ++activeActionToken;
  const isAborted = () => Boolean(options.isCancelled?.()) || token !== activeActionToken;

  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }

  if (options.scrollIntoView !== false && typeof el.scrollIntoView === 'function') {
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    } catch {
      // Ignore scroll fallback
    }
    await sleep(110);
    if (isAborted()) return null;
  }

  const target = getElementCenter(el);
  if (!target) return null;

  const start = getDefaultStartPoint();
  const durationMs = Math.max(120, Math.min(700, options.durationMs ?? 280));
  const steps = Math.max(6, Math.min(20, Math.round(durationMs / 22)));
  const direction = pathDirectionToggle;
  pathDirectionToggle = pathDirectionToggle === 1 ? -1 : 1;
  const path = computeDeterministicHumanPath(start, target, steps, direction);
  const stepDelay = Math.max(14, Math.floor(durationMs / path.length));

  for (let i = 0; i < path.length; i++) {
    if (isAborted()) return null;
    emitCursorState({
      active: true,
      x: path[i].x,
      y: path[i].y,
      pressing: false,
      rippleNonce: currentCursorState.rippleNonce,
      actionLabel: options.label ?? currentCursorState.actionLabel,
      phase: i === path.length - 1 ? (options.phase ?? 'hovering') : 'moving',
    });
    await sleep(stepDelay);
  }

  return isAborted() ? null : target;
}

export interface HumanClickOptions {
  label?: string;
  moveDurationMs?: number;
  pressDurationMs?: number;
  scrollIntoView?: boolean;
  dispatchClick?: boolean;
  hideAfterMs?: number;
  isCancelled?: () => boolean;
}

/**
 * Moves the human pointer to an element, visually highlights and presses it with ripple,
 * and deterministically triggers its real click event.
 */
export async function humanClickElement(
  el: Element | null,
  options: HumanClickOptions = {},
): Promise<boolean> {
  if (!el || typeof window === 'undefined') return false;
  if (options.isCancelled?.()) return false;

  const label = options.label ?? 'نقر تلقائي...';
  const point = await humanMoveToElement(el, {
    label,
    durationMs: options.moveDurationMs ?? 280,
    phase: 'hovering',
    scrollIntoView: options.scrollIntoView,
    isCancelled: options.isCancelled,
  });
  if (options.isCancelled?.() || !point) return false;

  const clickToken = activeActionToken;
  const pressMs = Math.max(90, Math.min(350, options.pressDurationMs ?? 150));

  applyTemporaryHighlight(el, pressMs + 280);

  emitCursorState({
    active: true,
    x: point.x,
    y: point.y,
    pressing: true,
    rippleNonce: currentCursorState.rippleNonce + 1,
    actionLabel: label,
    phase: 'clicking',
  });

  await sleep(pressMs);
  if (options.isCancelled?.() || clickToken !== activeActionToken) return false;

  if (options.dispatchClick !== false) {
    dispatchHumanDomClick(el, point);
  }

  emitCursorState({
    active: true,
    x: point.x,
    y: point.y,
    pressing: false,
    rippleNonce: currentCursorState.rippleNonce,
    actionLabel: label,
    phase: 'hovering',
  });

  if (typeof options.hideAfterMs === 'number') {
    scheduleHideHumanCursor(options.hideAfterMs);
  }

  return true;
}

/**
 * Visually focuses/selects an element (such as a card, option, or input) like a human user.
 */
export async function humanSelectElement(
  el: Element | null,
  options: {
    label?: string;
    moveDurationMs?: number;
    holdMs?: number;
    scrollIntoView?: boolean;
    hideAfterMs?: number;
    isCancelled?: () => boolean;
  } = {},
): Promise<boolean> {
  if (!el || typeof window === 'undefined') return false;
  if (options.isCancelled?.()) return false;

  const label = options.label ?? 'تحديد العنصر...';
  const point = await humanMoveToElement(el, {
    label,
    durationMs: options.moveDurationMs ?? 240,
    phase: 'selecting',
    scrollIntoView: options.scrollIntoView,
    isCancelled: options.isCancelled,
  });
  if (options.isCancelled?.() || !point) return false;

  const selectToken = activeActionToken;
  const holdMs = Math.max(80, Math.min(500, options.holdMs ?? 160));
  applyTemporaryHighlight(el, holdMs + 240);

  if (selectToken === activeActionToken) {
    emitCursorState({
      active: true,
      x: point.x,
      y: point.y,
      pressing: true,
      rippleNonce: currentCursorState.rippleNonce + 1,
      actionLabel: label,
      phase: 'selecting',
    });
  }

  if (el instanceof HTMLElement && typeof el.focus === 'function') {
    try {
      el.focus({ preventScroll: true });
    } catch {
      // Ignore non-focusable element
    }
  }

  await sleep(holdMs);
  if (options.isCancelled?.()) return false;

  if (point) {
    emitCursorState({
      active: true,
      x: point.x,
      y: point.y,
      pressing: false,
      rippleNonce: currentCursorState.rippleNonce,
      actionLabel: label,
      phase: 'selecting',
    });
  }

  if (typeof options.hideAfterMs === 'number') {
    scheduleHideHumanCursor(options.hideAfterMs);
  }

  return true;
}

/**
 * Runs a non-destructive Manus-style visual pointer tour across the main app controls
 * so the user can watch the AI cursor glide, hover, lock targets, and tap cleanly.
 */
export async function runManusCursorTour(
  onStep?: (label: string, progressPct: number) => void,
  isCancelled?: () => boolean,
): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const stops: Array<{ selector: string; label: string }> = [
    { selector: '#google-search-input', label: 'فحص شريط العنوان والبحث الذكي...' },
    { selector: '[data-testid="dock-files-btn"]', label: 'مراجعة مجلد الصور والوسوم الإنجليزية...' },
    { selector: '[data-testid="dock-imgbb-btn"]', label: 'تجهيز الرفع السحابي إلى ImgBB...' },
    { selector: '[data-testid="floating-download-btn"]', label: 'توجيه المؤشر إلى زر التحميل الرئيسي...' },
  ];

  for (let i = 0; i < stops.length; i++) {
    if (isCancelled?.()) return;
    const stop = stops[i];
    const el = document.querySelector(stop.selector);
    const pct = Math.round(((i + 1) / stops.length) * 100);
    onStep?.(stop.label, pct);
    if (el) {
      await humanClickElement(el, {
        label: stop.label,
        moveDurationMs: 360,
        pressDurationMs: 170,
        scrollIntoView: false,
        dispatchClick: false,
        isCancelled,
      });
    }
    await sleep(180);
  }

  if (!isCancelled?.()) {
    scheduleHideHumanCursor(750);
  }
}

