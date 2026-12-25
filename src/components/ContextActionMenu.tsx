import React, { useEffect, useState } from 'react';
import {
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderPlus,
  Globe,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  Loader2,
  PlusSquare,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { buildProxyImageUrl } from '../utils/imageDownload';

export interface ContextMenuTarget {
  title: string;
  linkUrl?: string;
  imageUrl?: string;
  previewImageUrl?: string;
  refererUrl?: string;
  requiresProxy?: boolean;
}

interface ContextActionMenuProps {
  target: ContextMenuTarget;
  hasActiveGroup: boolean;
  onOpenInNewTab: (url: string, options?: { inGroup?: boolean; incognito?: boolean; title?: string }) => void;
  onDownloadUrl: (url: string, imageUrl?: string, refererUrl?: string, title?: string) => void;
  onUploadToImgbb: (imageUrl: string) => void;
  onSearchGoogleLens: (imageUrl: string) => void;
  onNotify: (message: string) => void;
  onClose: () => void;
}

export const ContextActionMenu: React.FC<ContextActionMenuProps> = ({
  target,
  hasActiveGroup,
  onOpenInNewTab,
  onDownloadUrl,
  onUploadToImgbb,
  onSearchGoogleLens,
  onNotify,
  onClose,
}) => {
  const [subPreviewMode, setSubPreviewMode] = useState<'menu' | 'page' | 'image'>('menu');
  const [thumbFailed, setThumbFailed] = useState(false);
  const [pagePreviewLoading, setPagePreviewLoading] = useState(false);
  const [pagePreviewData, setPagePreviewData] = useState<{
    pageTitle: string;
    images: string[];
  } | null>(null);

  const displayUrl = target.linkUrl || target.imageUrl || '';
  const rawThumb = target.previewImageUrl || target.imageUrl;
  const resolvedThumbSrc = rawThumb
    ? target.requiresProxy
      ? buildProxyImageUrl(rawThumb, target.refererUrl || target.linkUrl)
      : rawThumb
    : undefined;

  const resolvedFullImageSrc = target.imageUrl
    ? target.requiresProxy
      ? buildProxyImageUrl(target.imageUrl, target.refererUrl || target.linkUrl)
      : target.imageUrl
    : resolvedThumbSrc;

  useEffect(() => {
    setThumbFailed(false);
    setSubPreviewMode('menu');
    setPagePreviewData(null);
  }, [target]);

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(label);
    } catch {
      onNotify('تعذر النسخ التلقائي');
    }
    onClose();
  };

  const shareTarget = async (url: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: target.title,
          url,
        });
        onClose();
        return;
      }
    } catch {
      // Fall back to clipboard copy
    }
    await copyText(url, 'تم نسخ الرابط للمشاركة');
  };

  const handlePreviewPage = async () => {
    if (!target.linkUrl) return;
    setSubPreviewMode('page');
    setPagePreviewLoading(true);
    try {
      const res = await fetch(
        `/api/extract-images?url=${encodeURIComponent(target.linkUrl)}`,
      );
      if (res.ok) {
        const data = (await res.json()) as {
          pageTitle?: string;
          images?: Array<{ url: string; previewUrl?: string; requiresProxyPreview?: boolean }>;
        };
        setPagePreviewData({
          pageTitle: data.pageTitle || target.title,
          images: (data.images || []).slice(0, 6).map((img) =>
            img.requiresProxyPreview
              ? buildProxyImageUrl(img.previewUrl || img.url, target.linkUrl)
              : img.previewUrl || img.url,
          ),
        });
      }
    } catch {
      // Leave graceful fallback
    } finally {
      setPagePreviewLoading(false);
    }
  };

  return (
    <div
      data-testid="long-press-context-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="قائمة خيارات الرابط والصورة"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      {subPreviewMode === 'image' && resolvedFullImageSrc ? (
        <div
          data-testid="context-image-preview-modal"
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-zinc-700 bg-[#1D1F27] text-zinc-100 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
            <span className="truncate text-xs font-bold text-white">
              معاينة الصورة — {target.title}
            </span>
            <button
              type="button"
              onClick={() => setSubPreviewMode('menu')}
              className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
            >
              رجوع للقائمة
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center bg-black/50 p-3">
            <img
              src={resolvedFullImageSrc}
              alt={target.title}
              referrerPolicy="no-referrer"
              className="max-h-[64vh] w-auto max-w-full rounded-xl object-contain"
            />
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-zinc-800 px-4 py-3">
            <button
              type="button"
              onClick={() => {
                onDownloadUrl(
                  target.linkUrl || target.imageUrl || '',
                  target.imageUrl,
                  target.refererUrl,
                  target.title,
                );
                onClose();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تنزيل الصورة</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (target.imageUrl) onUploadToImgbb(target.imageUrl);
                onClose();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-800 px-3.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-700"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#A8C7FA]" aria-hidden="true" />
              <span>ImgBB</span>
            </button>
          </div>
        </div>
      ) : subPreviewMode === 'page' && target.linkUrl ? (
        <div
          data-testid="context-page-preview-modal"
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-zinc-700 bg-[#252730] text-zinc-100 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-zinc-700/70 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {pagePreviewData?.pageTitle || target.title}
              </p>
              <p dir="ltr" className="truncate text-[11px] text-zinc-400">
                {target.linkUrl}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubPreviewMode('menu')}
              aria-label="رجوع"
              className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
            >
              رجوع
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {pagePreviewLoading ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-xs text-zinc-400">
                <Loader2 className="h-6 w-6 animate-spin text-[#A8C7FA]" aria-hidden="true" />
                <span>جاري معاينة محتوى الصفحة...</span>
              </div>
            ) : pagePreviewData && pagePreviewData.images.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5">
                {pagePreviewData.images.map((src, i) => (
                  <div
                    key={i}
                    className="aspect-square overflow-hidden rounded-xl bg-zinc-900"
                  >
                    <img
                      src={src}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-zinc-400">
                معاينة سريعة للرابط جاهزة — يمكنك فتحه الآن في تبويب جديد.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-zinc-700/70 px-4 py-3">
            <button
              type="button"
              onClick={() => {
                onOpenInNewTab(target.linkUrl!, { title: target.title });
                onClose();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#A8C7FA] px-4 text-xs font-bold text-[#041E49]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>فتح الصفحة</span>
            </button>
          </div>
        </div>
      ) : (
        /* Main Chrome Android Context Menu Sheet */
        <div
          data-testid="long-press-context-menu"
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-[86vh] w-full max-w-[330px] flex-col overflow-hidden rounded-3xl border border-zinc-700/70 bg-[#282A33] text-zinc-100 shadow-2xl"
        >
          {/* Header Preview Card (Screenshot 2 exact pattern) */}
          <div className="flex items-center gap-3 border-b border-zinc-700/70 px-4 py-3.5">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#1A1B22]">
              {resolvedThumbSrc && !thumbFailed ? (
                <img
                  src={resolvedThumbSrc}
                  alt={target.title}
                  referrerPolicy="no-referrer"
                  onError={() => setThumbFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-zinc-400">
                  {target.imageUrl ? (
                    <ImageIcon className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Globe className="h-6 w-6" aria-hidden="true" />
                  )}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 text-right">
              <p className="line-clamp-2 text-xs font-bold leading-snug text-white">
                {target.title || 'عنصر صفحة'}
              </p>
              <p dir="ltr" className="mt-1 truncate text-[11px] text-zinc-400">
                {displayUrl}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق القائمة"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Actions */}
          <div className="flex-1 overflow-y-auto py-1.5 text-sm">
            {target.linkUrl && (
              <>
                <button
                  type="button"
                  data-testid="ctx-open-new-tab"
                  onClick={() => {
                    onOpenInNewTab(target.linkUrl!, { title: target.title });
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">الفتح في علامة تبويب جديدة</span>
                  <PlusSquare className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-open-in-group"
                  onClick={() => {
                    onOpenInNewTab(target.linkUrl!, {
                      inGroup: true,
                      title: target.title,
                    });
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">
                    {hasActiveGroup
                      ? 'الفتح في علامة تبويب جديدة في مجموعة'
                      : 'الفتح في علامة تبويب جديدة بمجموعة'}
                  </span>
                  <FolderPlus className="h-4.5 w-4.5 shrink-0 text-[#A8C7FA]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-open-incognito"
                  onClick={() => {
                    onOpenInNewTab(target.linkUrl!, {
                      incognito: true,
                      title: target.title,
                    });
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">فتح في علامة تبويب تصفّح متخفي</span>
                  <EyeOff className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-preview-page"
                  onClick={() => void handlePreviewPage()}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">معاينة الصفحة</span>
                  <Layers className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-copy-link"
                  onClick={() => void copyText(target.linkUrl!, 'تم نسخ عنوان الرابط')}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">نسخ عنوان الرابط</span>
                  <Copy className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-download-link"
                  onClick={() => {
                    onDownloadUrl(
                      target.linkUrl!,
                      target.imageUrl,
                      target.refererUrl,
                      target.title,
                    );
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">تنزيل الرابط</span>
                  <Download className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-share-link"
                  onClick={() => void shareTarget(target.linkUrl!)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">مشاركة الرابط</span>
                  <Share2 className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>
              </>
            )}

            {target.linkUrl && target.imageUrl && (
              <div className="my-1.5 border-t border-zinc-700/70" />
            )}

            {target.imageUrl && (
              <>
                <button
                  type="button"
                  data-testid="ctx-open-image-tab"
                  onClick={() => {
                    onOpenInNewTab(target.imageUrl!, { title: target.title });
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">فتح الصورة بعلامة تبويب جديدة</span>
                  <ExternalLink className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-preview-image"
                  onClick={() => setSubPreviewMode('image')}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">معاينة الصورة</span>
                  <Eye className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-copy-image"
                  onClick={() => void copyText(target.imageUrl!, 'تم نسخ رابط الصورة')}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">نسخ الصورة</span>
                  <Copy className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-download-image"
                  onClick={() => {
                    onDownloadUrl(
                      target.linkUrl || target.imageUrl!,
                      target.imageUrl,
                      target.refererUrl,
                      target.title,
                    );
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">تنزيل الصورة</span>
                  <Download className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-upload-imgbb"
                  onClick={() => {
                    onUploadToImgbb(target.imageUrl!);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">رفع الصورة على ImgBB</span>
                  <ImagePlus className="h-4.5 w-4.5 shrink-0 text-[#A8C7FA]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="ctx-google-lens"
                  onClick={() => {
                    onSearchGoogleLens(target.imageUrl!);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-white/5"
                >
                  <span className="font-medium">البحث في الصور عبر "عدسة Google"</span>
                  <Search className="h-4.5 w-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
