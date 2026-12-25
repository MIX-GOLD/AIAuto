import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  Play,
  RotateCcw,
  Square,
  Sparkles,
} from 'lucide-react';
import {
  summarizeImgbbBatchProgress,
  type ImgbbBatchItem,
} from '../utils/imgbbClient';

interface ImgbbBatchUploadPanelProps {
  folderTitle: string;
  albumTitle?: string;
  queue: ImgbbBatchItem[];
  running: boolean;
  serverConfigWarning: string | null;
  copiedAll: boolean;
  onStart: () => void;
  onStop: () => void;
  onRetryFailed: () => void;
  onCopyUploadedLinks: () => void;
  onOpenImgbbAccount?: () => void;
}

export const ImgbbBatchUploadPanel: React.FC<ImgbbBatchUploadPanelProps> = ({
  folderTitle,
  albumTitle,
  queue,
  running,
  serverConfigWarning,
  copiedAll,
  onStart,
  onStop,
  onRetryFailed,
  onCopyUploadedLinks,
  onOpenImgbbAccount,
}) => {
  const summary = summarizeImgbbBatchProgress(queue);

  if (queue.length === 0) return null;

  const readyLinksCount = summary.uploaded + summary.skipped;
  const statusHeadline = running
    ? `جاري رفع صور المجلد تلقائياً (${summary.completed} / ${summary.total})...`
    : summary.isFinished && summary.failed === 0
      ? summary.skipped > 0 && summary.uploaded === 0
        ? `جميع الصور (${summary.skipped} / ${summary.total}) مرفوعة مسبقاً على ImgBB — تم منع التكرار!`
        : summary.skipped > 0
          ? `تم رفع ${summary.uploaded} صورة جديدة وتخطي ${summary.skipped} مرفوعة مسبقاً!`
          : `اكتمل رفع جميع الصور (${summary.uploaded} / ${summary.total}) بنجاح!`
      : summary.uploaded > 0 || summary.skipped > 0 || summary.failed > 0
        ? `تم رفع ${summary.uploaded} · مرفوعة مسبقاً ${summary.skipped}${summary.failed > 0 ? ` · فشل ${summary.failed}` : ''}`
        : `جاهز لرفع ${summary.total} صورة تلقائياً إلى الألبوم`;

  return (
    <section
      aria-label="شريط تقدم رفع صور المجلد تلقائياً إلى ImgBB"
      data-testid="imgbb-batch-upload-panel"
      className="space-y-3 rounded-xl border border-blue-500/35 bg-[#1A2030] p-3.5 text-zinc-100"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Sparkles
              className="h-4 w-4 shrink-0 text-sky-400"
              aria-hidden="true"
            />
            <h4 className="text-xs font-bold text-white">
              رفع المجلد تلقائياً إلى ألبوم ImgBB
            </h4>
            <span
              data-testid="imgbb-batch-percent-badge"
              className="rounded-md bg-blue-500/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-sky-300"
            >
              {summary.percent}%
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-zinc-400">
            المجلد: <span className="font-semibold text-zinc-200">{folderTitle}</span>
            {albumTitle ? (
              <>
                {' · '}الألبوم:{' '}
                <span className="font-semibold text-sky-300">{albumTitle}</span>
              </>
            ) : null}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {running ? (
            <button
              type="button"
              data-testid="imgbb-batch-stop-btn"
              onClick={onStop}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/60 px-2.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/70"
            >
              <Square className="h-3 w-3" aria-hidden="true" />
              <span>إيقاف الرفع</span>
            </button>
          ) : (
            <>
              {summary.pending > 0 && (
                <button
                  type="button"
                  data-testid="imgbb-batch-start-btn"
                  onClick={onStart}
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#2563EB] px-3 text-[11px] font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {summary.completed > 0
                      ? `متابعة الرفع (${summary.pending})`
                      : `رفع الكل (${summary.total})`}
                  </span>
                </button>
              )}
              {summary.failed > 0 && (
                <button
                  type="button"
                  data-testid="imgbb-batch-retry-btn"
                  onClick={onRetryFailed}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/50 px-2.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-900/60"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>إعادة محاولة الفاشل ({summary.failed})</span>
                </button>
              )}
            </>
          )}

          {readyLinksCount > 0 && (
            <button
              type="button"
              data-testid="imgbb-batch-copy-all-btn"
              onClick={onCopyUploadedLinks}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-2.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/60"
            >
              {copiedAll ? (
                <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3 w-3" aria-hidden="true" />
              )}
              <span>
                {copiedAll
                  ? 'تم النسخ'
                  : `نسخ الروابط (${readyLinksCount})`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span
            data-testid="imgbb-batch-status-text"
            className="min-w-0 font-medium text-zinc-200"
          >
            {statusHeadline}
          </span>
          <span className="shrink-0 whitespace-nowrap font-mono text-zinc-400">
            {summary.uploaded} جديد
            {summary.skipped > 0 ? ` · ${summary.skipped} مكرر` : ''}
            {summary.failed > 0 ? ` · ${summary.failed} فشل` : ''}
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={summary.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="نسبة اكتمال رفع صور المجلد إلى ImgBB"
          data-testid="imgbb-batch-progressbar"
          className="h-2.5 w-full overflow-hidden rounded-full bg-[#101218] ring-1 ring-zinc-800"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              summary.failed > 0 && summary.uploaded === 0
                ? 'bg-rose-500'
                : summary.isFinished && summary.failed === 0
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-l from-[#2563EB] to-sky-400'
            }`}
            style={{ width: `${Math.max(running ? 6 : 0, summary.percent)}%` }}
          />
        </div>
      </div>

      {/* Missing Server API Key Helpful Banner */}
      {serverConfigWarning && (
        <div
          role="alert"
          data-testid="imgbb-batch-config-warning"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-950/40 px-3 py-2 text-[11px] text-amber-200"
        >
          <span className="min-w-0 flex-1 leading-relaxed">
            {serverConfigWarning}
          </span>
          {onOpenImgbbAccount && (
            <button
              type="button"
              onClick={onOpenImgbbAccount}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-[#2563EB] px-2.5 text-[11px] font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              <span>فتح حسابي في ImgBB</span>
            </button>
          )}
        </div>
      )}

      {/* Per-Image Queue Strip */}
      <div
        data-testid="imgbb-batch-items-grid"
        className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-3"
      >
        {queue.map((item) => (
          <div
            key={item.id}
            data-testid={`imgbb-batch-item-${item.id}`}
            className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-[11px] ${
              item.status === 'uploaded'
                ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200'
                : item.status === 'skipped'
                  ? 'border-sky-500/35 bg-sky-950/30 text-sky-200'
                  : item.status === 'failed'
                    ? 'border-rose-500/35 bg-rose-950/30 text-rose-200'
                    : item.status === 'uploading'
                      ? 'border-blue-500/50 bg-blue-950/40 text-sky-200'
                      : 'border-zinc-800 bg-[#14161D] text-zinc-400'
            }`}
          >
            <img
              src={item.result?.thumbUrl || item.previewUrl || item.sourceUrl}
              alt={item.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const imgEl = e.currentTarget;
                if (
                  item.previewUrl &&
                  imgEl.getAttribute('data-fallback-applied') !== '1'
                ) {
                  imgEl.setAttribute('data-fallback-applied', '1');
                  imgEl.src = item.previewUrl;
                }
              }}
              className="h-8 w-8 shrink-0 rounded border border-zinc-700/70 bg-[#0E1015] object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-zinc-100">{item.title}</p>
              <p className="truncate text-[10px] opacity-85">
                {item.status === 'uploaded'
                  ? 'تم الرفع للألبوم'
                  : item.status === 'skipped'
                    ? item.skippedReason || 'مرفوعة مسبقاً (تم التخطي)'
                    : item.status === 'uploading'
                      ? 'جاري الرفع...'
                      : item.status === 'failed'
                        ? item.error || 'فشل الرفع'
                        : 'في الانتظار'}
              </p>
            </div>
            <span className="shrink-0">
              {item.status === 'uploaded' ? (
                <CheckCircle2
                  className="h-3.5 w-3.5 text-emerald-400"
                  aria-hidden="true"
                />
              ) : item.status === 'skipped' ? (
                <CheckCircle2
                  className="h-3.5 w-3.5 text-sky-400"
                  aria-hidden="true"
                />
              ) : item.status === 'uploading' ? (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin text-sky-400"
                  aria-hidden="true"
                />
              ) : item.status === 'failed' ? (
                <AlertCircle
                  className="h-3.5 w-3.5 text-rose-400"
                  aria-hidden="true"
                />
              ) : (
                <Clock className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
              )}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
