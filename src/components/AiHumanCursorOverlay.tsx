import React, { useEffect, useState } from 'react';
import {
  INITIAL_HUMAN_CURSOR_STATE,
  subscribeHumanCursor,
  type HumanCursorState,
} from '../utils/aiHumanActor';

const PHASE_LABELS_AR: Record<HumanCursorState['phase'], string> = {
  idle: 'جاهز',
  moving: 'توجيه',
  hovering: 'تحديد الهدف',
  clicking: 'نقر',
  selecting: 'اختيار',
  typing: 'كتابة',
};

/**
 * Manus-style smart AI cursor overlay with target ring, click ripple,
 * and floating Arabic action capsule shown while AI operates the app.
 */
export const AiHumanCursorOverlay: React.FC = () => {
  const [cursor, setCursor] = useState<HumanCursorState>(
    INITIAL_HUMAN_CURSOR_STATE,
  );

  useEffect(() => subscribeHumanCursor(setCursor), []);

  if (!cursor.active) return null;

  const isClickOrSelect =
    cursor.pressing || cursor.phase === 'clicking' || cursor.phase === 'selecting';

  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const flipLeft = cursor.x > viewportW - 250;
  const flipTop = cursor.y > viewportH - 84;

  return (
    <div
      data-testid="ai-human-cursor-overlay"
      data-phase={cursor.phase}
      data-pressing={cursor.pressing ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      <div
        className="absolute left-0 top-0 will-change-transform transition-transform duration-75 ease-linear"
        style={{
          transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
        }}
      >
        {/* Subtle Manus target reticle ring around pointer tip */}
        <span
          className={`absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full border transition-all duration-150 ${
            isClickOrSelect
              ? 'scale-110 border-emerald-400/80 bg-emerald-400/15'
              : 'scale-100 border-sky-400/45 bg-sky-400/10'
          }`}
        />

        {/* Expanding tap shockwave ripple on click/select */}
        {cursor.rippleNonce > 0 && (
          <span
            key={cursor.rippleNonce}
            className="animate-ping absolute -left-6 -top-6 h-12 w-12 rounded-full border-2 border-sky-400/90 bg-sky-400/20"
          />
        )}

        {/* Crisp Manus-inspired pointer head */}
        <div
          className={`relative -left-1 -top-1 transition-transform duration-100 ${
            cursor.pressing ? 'scale-90' : 'scale-100'
          }`}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
            className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
          >
            <path
              d="M4.5 3.5L21 12.2L13.4 14.3L10.1 21.8L4.5 3.5Z"
              fill={cursor.pressing ? '#10B981' : '#38BDF8'}
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Sleek Manus-style floating action capsule (auto-flips near viewport edges) */}
        {cursor.actionLabel && (
          <div
            dir="rtl"
            data-testid="ai-human-cursor-label"
            className={`absolute flex max-w-[240px] items-center gap-1.5 rounded-xl border border-sky-400/35 bg-[#101420]/95 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-100 shadow-2xl backdrop-blur-md ${
              flipLeft ? 'right-3' : 'left-6'
            } ${flipTop ? 'bottom-4' : 'top-5'}`}
          >
            <span className="shrink-0 font-mono text-[10px] font-bold text-sky-400">
              {PHASE_LABELS_AR[cursor.phase]}
            </span>
            <span aria-hidden="true" className="shrink-0 text-zinc-600">
              ·
            </span>
            <span className="truncate">{cursor.actionLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
};
