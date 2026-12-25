import React, { useEffect, useRef, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';

interface FloatingDownloadTriggerProps {
  visible: boolean;
  scanning: boolean;
  hasScannedImages: boolean;
  imageCount: number;
  onOpenSelection: () => void;
}

export const FloatingDownloadTrigger: React.FC<FloatingDownloadTriggerProps> = ({
  visible,
  scanning,
  hasScannedImages,
  imageCount,
  onOpenSelection,
}) => {
  const prevCountRef = useRef(0);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    if (hasScannedImages && imageCount > 0 && imageCount !== prevCountRef.current) {
      setPulseKey((k) => k + 1);
    }
    prevCountRef.current = imageCount;
  }, [hasScannedImages, imageCount]);

  if (!visible && !scanning) {
    return null;
  }

  const showBadge = hasScannedImages && imageCount > 0;
  const badgeText = imageCount > 99 ? '99+' : String(imageCount);

  return (
    <div className="fixed bottom-16 right-4 z-30 sm:bottom-[68px] sm:right-5">
      {scanning ? (
        <div
          role="status"
          aria-label="جاري تحميل الصفحة"
          data-testid="scanning-images-indicator"
          className="animate-fab-enter relative inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-200 bg-white/95 text-[#2563EB] shadow-lg"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#2563EB]/45 animate-ping"
          />
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </div>
      ) : (
        <div className="animate-fab-enter relative inline-flex">
          {showBadge && (
            <span
              key={`ripple-${pulseKey}`}
              aria-hidden="true"
              className="animate-fab-ripple pointer-events-none absolute inset-0 rounded-2xl bg-[#4F46E5]"
            />
          )}

          <button
            type="button"
            data-testid="floating-download-btn"
            aria-label={
              showBadge
                ? `عرض الصور المكتشفة للتحميل (${imageCount})`
                : 'البحث عن الصور في هذه الصفحة'
            }
            title={
              showBadge
                ? `عرض الصور المكتشفة (${imageCount})`
                : 'البحث عن الصور في هذه الصفحة'
            }
            onClick={onOpenSelection}
            className="relative inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-white shadow-xl shadow-indigo-600/30 ring-2 ring-white/95 transition-all duration-150 hover:scale-105 hover:shadow-indigo-600/45 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <span className="animate-icon-float inline-flex" aria-hidden="true">
              <Download className="h-6 w-6" />
            </span>

            {/* Counter Badge only appears after user taps Download to scan */}
            {showBadge && (
              <span
                key={`count-${imageCount}`}
                data-testid="floating-download-count"
                aria-hidden="true"
                className="animate-badge-pop absolute -left-2 -top-2 inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-zinc-900 px-1.5 text-[11px] font-bold text-white tabular-nums shadow-md ring-2 ring-white"
              >
                {badgeText}
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
