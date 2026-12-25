import { useCallback, useRef } from 'react';
import type React from 'react';

interface LongPressOptions {
  delayMs?: number;
  moveThresholdPx?: number;
}

export function useLongPressHandlers<T>(
  onTrigger: (payload: T) => void,
  options: LongPressOptions = {},
) {
  const delayMs = options.delayMs ?? 480;
  const moveThresholdPx = options.moveThresholdPx ?? 10;

  const timerRef = useRef<number | null>(null);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);
  const firedRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const bind = useCallback(
    (payload: T) => ({
      onTouchStart: (e: React.TouchEvent) => {
        if (e.touches.length !== 1) return;
        firedRef.current = false;
        const touch = e.touches[0];
        startPointRef.current = { x: touch.clientX, y: touch.clientY };
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          firedRef.current = true;
          onTrigger(payload);
        }, delayMs);
      },
      onTouchMove: (e: React.TouchEvent) => {
        if (!startPointRef.current || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const dx = Math.abs(touch.clientX - startPointRef.current.x);
        const dy = Math.abs(touch.clientY - startPointRef.current.y);
        if (dx > moveThresholdPx || dy > moveThresholdPx) {
          clearTimer();
        }
      },
      onTouchEnd: () => {
        clearTimer();
      },
      onTouchCancel: () => {
        clearTimer();
      },
      onContextMenu: (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        clearTimer();
        firedRef.current = true;
        onTrigger(payload);
      },
      onClickCapture: (e: React.MouseEvent) => {
        if (firedRef.current) {
          e.preventDefault();
          e.stopPropagation();
          firedRef.current = false;
        }
      },
    }),
    [clearTimer, delayMs, moveThresholdPx, onTrigger],
  );

  return bind;
}
