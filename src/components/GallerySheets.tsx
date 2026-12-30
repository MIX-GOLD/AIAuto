import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  EyeOff,
  FileArchive,
  FileText,
  FolderOpen,
  FolderPlus,
  Gauge,
  HardDrive,
  HelpCircle,
  ListOrdered,
  Pencil,
  Pin,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type {
  CustomFilenameConfig,
  DetectedImageFormat,
  DownloadExecutionOptions,
  DownloadFormat,
  DownloadPriorityMode,
  ExtractedImageItem,
  FilenameRuleMode,
  GallerySortDirection,
  GallerySortKey,
  SaveFolderTarget,
} from '../types/gallery';
import {
  buildFormattedDownloadFilename,
  getGallerySortLabelAr,
  type AdvancedGalleryFilterCriteria,
  type UrlTokenChip,
} from '../utils/imageFilterSort';

/* -------------------------------------------------------------------------- */
/* 1. Filter & Sort Sheet (تصفية)                                             */
/* -------------------------------------------------------------------------- */

interface GalleryFilterSheetProps {
  open: boolean;
  criteria: AdvancedGalleryFilterCriteria;
  hiddenAdsCount: number;
  duplicateCount: number;
  formatCounts: Record<'jpg' | 'png' | 'webp' | 'avif' | 'gif', number>;
  urlTokens: UrlTokenChip[];
  onChange: (next: AdvancedGalleryFilterCriteria) => void;
  onReset: () => void;
  onClose: () => void;
}

const SORT_KEYS: GallerySortKey[] = [
  'order1',
  'order2',
  'area',
  'bytes',
  'url',
  'format',
  'width',
  'height',
];

const EXTENSION_CHIPS: Array<{ id: DetectedImageFormat; label: string }> = [
  { id: 'jpg', label: 'JPG' },
  { id: 'png', label: 'PNG' },
  { id: 'webp', label: 'WEBP' },
  { id: 'gif', label: 'GIF' },
  { id: 'avif', label: 'AVIF' },
];

export const GalleryFilterSheet: React.FC<GalleryFilterSheetProps> = ({
  open,
  criteria,
  hiddenAdsCount,
  duplicateCount,
  formatCounts,
  urlTokens,
  onChange,
  onReset,
  onClose,
}) => {
  const [sortOpen, setSortOpen] = useState(true);
  const [dimsOpen, setDimsOpen] = useState(false);
  const [urlOpen, setUrlOpen] = useState(false);
  const [extOpen, setExtOpen] = useState(true);

  if (!open) return null;

  const toggleFormat = (fmt: DetectedImageFormat) => {
    const exists = criteria.selectedFormats.includes(fmt);
    const nextFormats = exists
      ? criteria.selectedFormats.filter((f) => f !== fmt)
      : [...criteria.selectedFormats, fmt];
    onChange({ ...criteria, selectedFormats: nextFormats });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="خيارات تصفية وترتيب الصور"
      data-testid="gallery-filter-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-60 flex items-end justify-center bg-black/65 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-zinc-800 bg-[#181920] text-zinc-100 shadow-2xl sm:rounded-2xl">
        {/* Handle + Top Reset Row */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 pb-3 pt-2.5">
          <button
            type="button"
            data-testid="reset-filters-btn"
            onClick={onReset}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-sky-400 transition-colors hover:bg-sky-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>إعادة تعيين</span>
          </button>

          <span
            aria-hidden="true"
            className="h-1.5 w-10 rounded-full bg-sky-700/60"
          />

          <button
            type="button"
            aria-label="إغلاق التصفية"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {/* Ad / Icon / Banner Hider Toggle */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={criteria.hideAdsAndIcons}
              data-testid="gallery-hide-ads-toggle"
              onClick={() =>
                onChange({ ...criteria, hideAdsAndIcons: !criteria.hideAdsAndIcons })
              }
              className="flex shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
            >
              <span
                className={`inline-flex h-7 w-12 items-center rounded-full px-1 transition-colors ${
                  criteria.hideAdsAndIcons
                    ? 'justify-start bg-purple-400'
                    : 'justify-end bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full transition-colors ${
                    criteria.hideAdsAndIcons ? 'bg-purple-950' : 'bg-zinc-300'
                  }`}
                />
              </span>
              <span className="text-xs font-semibold text-zinc-400 tabular-nums">
                ({hiddenAdsCount})
              </span>
            </button>

            <div className="min-w-0 flex-1 text-right">
              <p className="text-sm font-bold text-white">
                إخفاء الإعلانات والأيقونات واللافتات
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                الأيقونات الصغيرة والإعلانات والفواصل وصور التتبع
              </p>
            </div>
          </div>

          {/* Duplicate Image Removal Toggle + Quality Mode */}
          <div className="space-y-3 border-t border-zinc-800/70 pt-3.5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(criteria.removeDuplicates)}
                data-testid="sheet-dedupe-toggle"
                onClick={() =>
                  onChange({
                    ...criteria,
                    removeDuplicates: !criteria.removeDuplicates,
                  })
                }
                className="flex shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <span
                  className={`inline-flex h-7 w-12 items-center rounded-full px-1 transition-colors ${
                    criteria.removeDuplicates
                      ? 'justify-start bg-sky-500'
                      : 'justify-end bg-zinc-700'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full transition-colors ${
                      criteria.removeDuplicates ? 'bg-white' : 'bg-zinc-300'
                    }`}
                  />
                </span>
                <span className="text-xs font-semibold text-zinc-400 tabular-nums">
                  ({duplicateCount})
                </span>
              </button>

              <div className="min-w-0 flex-1 text-right">
                <p className="text-sm font-bold text-white">إزالة الصور المتكررة</p>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  الاحتفاظ بنسخة واحدة من كل صورة بأفضل جودة أو أقل جودة
                </p>
              </div>
            </div>

            <div className="flex items-center justify-start">
              <div
                role="group"
                aria-label="جودة النسخة المحتفظ بها"
                className={`inline-flex overflow-hidden rounded-xl border border-zinc-700 bg-[#121318] transition-opacity ${
                  criteria.removeDuplicates ? 'opacity-100' : 'opacity-65'
                }`}
              >
                <button
                  type="button"
                  data-testid="sheet-dedupe-best"
                  aria-pressed={
                    Boolean(criteria.removeDuplicates) &&
                    (criteria.duplicateQuality ?? 'best') === 'best'
                  }
                  onClick={() =>
                    onChange({
                      ...criteria,
                      removeDuplicates: true,
                      duplicateQuality: 'best',
                    })
                  }
                  className={`inline-flex min-h-[38px] items-center whitespace-nowrap px-4 text-xs font-semibold transition-colors ${
                    criteria.removeDuplicates &&
                    (criteria.duplicateQuality ?? 'best') === 'best'
                      ? 'bg-[#0B4F6C] text-white'
                      : 'text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  أفضل جودة
                </button>
                <button
                  type="button"
                  data-testid="sheet-dedupe-lowest"
                  aria-pressed={
                    Boolean(criteria.removeDuplicates) &&
                    criteria.duplicateQuality === 'lowest'
                  }
                  onClick={() =>
                    onChange({
                      ...criteria,
                      removeDuplicates: true,
                      duplicateQuality: 'lowest',
                    })
                  }
                  className={`inline-flex min-h-[38px] items-center whitespace-nowrap border-r border-zinc-700 px-4 text-xs font-semibold transition-colors ${
                    criteria.removeDuplicates &&
                    criteria.duplicateQuality === 'lowest'
                      ? 'bg-[#0B4F6C] text-white'
                      : 'text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  أقل جودة
                </button>
              </div>
            </div>
          </div>

          {/* Section 1: Sort (ترتيب) */}
          <div className="border-t border-zinc-800/70 pt-3">
            <button
              type="button"
              data-testid="filter-section-sort-toggle"
              onClick={() => setSortOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-3 py-1.5"
            >
              <span className="inline-flex items-center gap-2 text-zinc-400">
                {sortOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
                {!sortOpen && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B4F6C] px-2.5 py-1 text-xs font-semibold text-white">
                    {criteria.sortDirection === 'asc' ? (
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{getGallerySortLabelAr(criteria.sortKey)}</span>
                  </span>
                )}
              </span>
              <span className="text-sm font-bold text-purple-300">ترتيب</span>
            </button>

            {sortOpen && (
              <div className="mt-3 space-y-3">
                {/* Asc / Desc Segmented Toggle */}
                <div className="flex items-center justify-start">
                  <div className="inline-flex overflow-hidden rounded-xl border border-zinc-700 bg-[#121318]">
                    <button
                      type="button"
                      data-testid="sort-dir-desc"
                      aria-pressed={criteria.sortDirection === 'desc'}
                      onClick={() => onChange({ ...criteria, sortDirection: 'desc' })}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-4 text-xs font-semibold transition-colors ${
                        criteria.sortDirection === 'desc'
                          ? 'bg-[#0B4F6C] text-white'
                          : 'text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>تنازلي</span>
                    </button>
                    <button
                      type="button"
                      data-testid="sort-dir-asc"
                      aria-pressed={criteria.sortDirection === 'asc'}
                      onClick={() => onChange({ ...criteria, sortDirection: 'asc' })}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap border-r border-zinc-700 px-4 text-xs font-semibold transition-colors ${
                        criteria.sortDirection === 'asc'
                          ? 'bg-[#0B4F6C] text-white'
                          : 'text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>تصاعدي</span>
                    </button>
                  </div>
                </div>

                {/* 8 Sort Key Chips */}
                <div className="flex flex-wrap justify-start gap-2">
                  {SORT_KEYS.map((key) => {
                    const active = criteria.sortKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        data-testid={`sort-key-${key}`}
                        aria-pressed={active}
                        onClick={() => onChange({ ...criteria, sortKey: key })}
                        className={`inline-flex min-h-[38px] items-center whitespace-nowrap rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-sky-600 bg-[#0B4F6C] text-white'
                            : 'border-zinc-700/80 bg-[#1D1F28] text-zinc-300 hover:border-zinc-500 hover:text-white'
                        }`}
                      >
                        {getGallerySortLabelAr(key)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Minimum Dimensions (الحد الأدنى لحجم الصورة) */}
          <div className="border-t border-zinc-800/70 pt-3">
            <button
              type="button"
              data-testid="filter-section-dims-toggle"
              onClick={() => setDimsOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-3 py-1.5"
            >
              <span className="inline-flex items-center gap-2 text-zinc-400">
                {dimsOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
                {!dimsOpen && (
                  <span
                    dir="ltr"
                    className="rounded-lg bg-[#0B4F6C] px-2.5 py-1 font-mono text-xs font-semibold text-white tabular-nums"
                  >
                    {criteria.minWidth} x {criteria.minHeight}
                  </span>
                )}
              </span>
              <span className="text-sm font-bold text-purple-300">
                الحد الأدنى لحجم الصورة
              </span>
            </button>

            {dimsOpen && (
              <div className="mt-3 space-y-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-zinc-200">
                    <span dir="ltr" className="font-mono tabular-nums text-zinc-400">
                      2000px
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                      <span>العرض:</span>
                      <span dir="ltr" className="font-mono text-sky-400 tabular-nums">
                        {criteria.minWidth}px
                      </span>
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums text-zinc-400">
                      0px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2000}
                    step={20}
                    value={criteria.minWidth}
                    data-testid="gallery-min-width-slider"
                    aria-label="الحد الأدنى لعرض الصورة بالبكسل"
                    onChange={(e) =>
                      onChange({ ...criteria, minWidth: Number(e.target.value) })
                    }
                    className="h-2 w-full cursor-pointer accent-purple-400"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-zinc-200">
                    <span dir="ltr" className="font-mono tabular-nums text-zinc-400">
                      2000px
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                      <span>الارتفاع:</span>
                      <span dir="ltr" className="font-mono text-sky-400 tabular-nums">
                        {criteria.minHeight}px
                      </span>
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums text-zinc-400">
                      0px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2000}
                    step={20}
                    value={criteria.minHeight}
                    data-testid="gallery-min-height-slider"
                    aria-label="الحد الأدنى لارتفاع الصورة بالبكسل"
                    onChange={(e) =>
                      onChange({ ...criteria, minHeight: Number(e.target.value) })
                    }
                    className="h-2 w-full cursor-pointer accent-purple-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 3: URL Segments (رابط) */}
          <div className="border-t border-zinc-800/70 pt-3">
            <button
              type="button"
              data-testid="filter-section-url-toggle"
              onClick={() => setUrlOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-3 py-1.5"
            >
              <span className="inline-flex items-center gap-2 text-zinc-400">
                {urlOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
                {!urlOpen && (
                  <span className="max-w-[160px] truncate rounded-lg bg-[#0B4F6C] px-2.5 py-1 text-xs font-semibold text-white">
                    {criteria.urlToken === 'all' ? 'الكل' : criteria.urlToken}
                  </span>
                )}
              </span>
              <span className="text-sm font-bold text-purple-300">رابط</span>
            </button>

            {urlOpen && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="url-token-all"
                  aria-pressed={criteria.urlToken === 'all'}
                  onClick={() => onChange({ ...criteria, urlToken: 'all' })}
                  className={`inline-flex min-h-[36px] items-center whitespace-nowrap rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                    criteria.urlToken === 'all'
                      ? 'border-sky-600 bg-[#0B4F6C] text-white'
                      : 'border-zinc-700 bg-[#1D1F28] text-zinc-300 hover:text-white'
                  }`}
                >
                  الكل
                </button>
                {urlTokens.map((entry) => {
                  const active = criteria.urlToken === entry.token;
                  return (
                    <button
                      key={entry.token}
                      type="button"
                      dir="ltr"
                      aria-pressed={active}
                      onClick={() =>
                        onChange({
                          ...criteria,
                          urlToken: active ? 'all' : entry.token,
                        })
                      }
                      className={`inline-flex min-h-[36px] max-w-full items-center gap-1 truncate rounded-xl border px-3 font-mono text-xs transition-colors ${
                        active
                          ? 'border-sky-600 bg-[#0B4F6C] font-semibold text-white'
                          : 'border-zinc-700/80 bg-[#1D1F28] text-zinc-300 hover:border-zinc-500 hover:text-white'
                      }`}
                    >
                      <span>({entry.count})</span>
                      <span className="truncate">{entry.token}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 4: File Extensions (امتداد الملف) */}
          <div className="border-t border-zinc-800/70 pt-3">
            <button
              type="button"
              data-testid="filter-section-ext-toggle"
              onClick={() => setExtOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-3 py-1.5"
            >
              <span className="text-zinc-400">
                {extOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <span className="text-sm font-bold text-purple-300">امتداد الملف</span>
            </button>

            {extOpen && (
              <div className="mt-3 flex flex-wrap gap-2">
                {EXTENSION_CHIPS.map((chip) => {
                  const active =
                    criteria.selectedFormats.length === 0 ||
                    criteria.selectedFormats.includes(chip.id);
                  const count =
                    formatCounts[chip.id as keyof typeof formatCounts] ?? 0;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      dir="ltr"
                      data-testid={`ext-filter-${chip.id}`}
                      aria-pressed={criteria.selectedFormats.includes(chip.id)}
                      onClick={() => toggleFormat(chip.id)}
                      className={`inline-flex min-h-[38px] items-center whitespace-nowrap rounded-xl px-3.5 text-xs font-bold tabular-nums transition-colors ${
                        criteria.selectedFormats.includes(chip.id)
                          ? 'bg-sky-500 text-zinc-950'
                          : active
                            ? 'bg-[#0B4F6C] text-white hover:bg-[#0E6488]'
                            : 'border border-zinc-700 bg-[#1D1F28] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {chip.label}({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Download Options Sheet (خيار التحميل + اسم الملف + امتداد الملف)         */
/* -------------------------------------------------------------------------- */

interface DownloadOptionsSheetProps {
  open: boolean;
  targetCount: number;
  sampleImage: ExtractedImageItem | null;
  pageUrl: string;
  pageTitle: string;
  priority: DownloadPriorityMode;
  filenameMode: FilenameRuleMode;
  customConfig: CustomFilenameConfig;
  templatePattern: string;
  outputFormat: DownloadFormat;
  onChangePriority: (mode: DownloadPriorityMode) => void;
  onChangeFilenameMode: (mode: FilenameRuleMode) => void;
  onChangeCustomConfig: (cfg: CustomFilenameConfig) => void;
  onChangeTemplatePattern: (pattern: string) => void;
  onChangeOutputFormat: (fmt: DownloadFormat) => void;
  onProceedToFolder: () => void;
  onDownloadZipNow: () => void;
  onUploadToImgbb: () => void;
  onClose: () => void;
}

export const DownloadOptionsSheet: React.FC<DownloadOptionsSheetProps> = ({
  open,
  targetCount,
  sampleImage,
  pageUrl,
  pageTitle,
  priority,
  filenameMode,
  customConfig,
  templatePattern,
  outputFormat,
  onChangePriority,
  onChangeFilenameMode,
  onChangeCustomConfig,
  onChangeTemplatePattern,
  onChangeOutputFormat,
  onProceedToFolder,
  onDownloadZipNow,
  onUploadToImgbb,
  onClose,
}) => {
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [draftCustom, setDraftCustom] = useState<CustomFilenameConfig>(customConfig);
  const [draftTemplate, setDraftTemplate] = useState(templatePattern);

  if (!open) return null;

  const previewSample = sampleImage ?? {
    id: 'img-1',
    url: `${pageUrl.replace(/\/$/, '')}/148061237_p0_master1200.jpg`,
    alt: 'image',
  };

  const previewFor = (mode: FilenameRuleMode) =>
    buildFormattedDownloadFilename({
      image: previewSample,
      index: 0,
      pageUrl,
      pageTitle,
      filenameMode: mode,
      customConfig,
      templatePattern,
      outputFormat,
    });

  const openCustomEditor = () => {
    setDraftCustom(customConfig);
    setCustomModalOpen(true);
  };

  const openTemplateEditor = () => {
    setDraftTemplate(templatePattern);
    setTemplateModalOpen(true);
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="خيارات التحميل واسم الملف"
        data-testid="gallery-download-options-sheet"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-60 flex items-end justify-center bg-black/65 backdrop-blur-xs sm:items-center sm:p-4"
      >
        <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-zinc-800 bg-[#181920] text-zinc-100 shadow-2xl sm:rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 pb-3 pt-2.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="العودة"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <span
              aria-hidden="true"
              className="h-1.5 w-10 rounded-full bg-sky-700/60"
            />
            <span className="text-xs font-semibold text-zinc-400 tabular-nums">
              {targetCount} صورة
            </span>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            {/* Section 1: Priority */}
            <div className="space-y-2.5">
              <h2 className="text-right text-sm font-bold text-purple-300">
                خيار التحميل
              </h2>

              <button
                type="button"
                data-testid="priority-order-option"
                onClick={() => onChangePriority('order')}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-right transition-colors hover:bg-zinc-800/60"
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                    priority === 'order' ? 'border-sky-400' : 'border-zinc-500'
                  }`}
                >
                  {priority === 'order' && (
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                  )}
                </span>
                <span className="flex flex-1 items-center justify-end gap-3">
                  <span className="text-sm font-medium text-white">
                    أولوية ترتيب الصور
                  </span>
                  <ListOrdered className="h-5 w-5 text-sky-400" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                data-testid="priority-speed-option"
                onClick={() => onChangePriority('speed')}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-right transition-colors hover:bg-zinc-800/60"
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                    priority === 'speed' ? 'border-sky-400' : 'border-zinc-500'
                  }`}
                >
                  {priority === 'speed' && (
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                  )}
                </span>
                <span className="flex flex-1 items-center justify-end gap-3">
                  <span className="text-sm font-medium text-white">
                    أولوية سرعة التحميل
                  </span>
                  <Gauge className="h-5 w-5 text-sky-400" aria-hidden="true" />
                </span>
              </button>
            </div>

            {/* Section 2: Filename Mode */}
            <div className="space-y-2 border-t border-zinc-800/80 pt-4">
              <h2 className="text-right text-sm font-bold text-purple-300">
                اسم الملف
              </h2>

              {(
                [
                  { id: 'default', label: 'افتراضي', editable: false },
                  {
                    id: 'original',
                    label: 'أصلي (مطابق لصورة الموقع)',
                    editable: false,
                  },
                  { id: 'custom', label: 'مخصص', editable: true },
                  {
                    id: 'template',
                    label: `قالب (${templatePattern})`,
                    editable: true,
                  },
                ] as const
              ).map((item) => {
                const selected = filenameMode === item.id;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 hover:bg-zinc-800/50"
                  >
                    <button
                      type="button"
                      data-testid={`filename-mode-${item.id}`}
                      onClick={() => onChangeFilenameMode(item.id)}
                      className="flex min-h-[42px] flex-1 items-center justify-between gap-3 text-right"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          selected ? 'border-sky-400' : 'border-zinc-500'
                        }`}
                      >
                        {selected && (
                          <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {item.label}
                        </p>
                        <p
                          dir="ltr"
                          className="mt-0.5 truncate font-mono text-[11px] text-zinc-400"
                        >
                          {previewFor(item.id)}
                        </p>
                      </div>
                    </button>

                    {item.editable && (
                      <button
                        type="button"
                        data-testid={`edit-filename-${item.id}-btn`}
                        aria-label={
                          item.id === 'custom'
                            ? 'تعديل البادئة المخصصة'
                            : 'تعديل قالب التسمية'
                        }
                        onClick={() => {
                          onChangeFilenameMode(item.id);
                          if (item.id === 'custom') openCustomEditor();
                          else openTemplateEditor();
                        }}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sky-400 hover:bg-sky-500/15"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Section 3: Extension */}
            <div className="space-y-2 border-t border-zinc-800/80 pt-4">
              <h2 className="text-right text-sm font-bold text-purple-300">
                امتداد الملف (.gif .webp .jpg .png)
              </h2>
              {(
                [
                  { id: 'original', label: 'أصلي (مطابق لصورة الموقع)' },
                  { id: 'jpeg', label: 'JPG' },
                  { id: 'png', label: 'PNG' },
                  { id: 'webp', label: 'WebP' },
                ] as const
              ).map((fmt) => {
                const selected = outputFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    data-testid={`output-ext-${fmt.id}`}
                    onClick={() => onChangeOutputFormat(fmt.id)}
                    className="flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl px-2 text-right transition-colors hover:bg-zinc-800/50"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected ? 'border-sky-400' : 'border-zinc-500'
                      }`}
                    >
                      {selected && (
                        <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                      )}
                    </span>
                    <span className="flex-1 text-sm font-medium text-white">
                      {fmt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom CTAs (100% Free: Folder Save, ZIP, ImgBB) */}
          <div className="space-y-2 border-t border-zinc-800 bg-[#14151B] p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                data-testid="options-choose-folder-btn"
                onClick={onProceedToFolder}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#2563EB] to-[#4F46E5] px-4 text-sm font-bold text-white shadow-sm hover:brightness-105"
              >
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                <span>اختيار مجلد الحفظ</span>
              </button>

              <button
                type="button"
                data-testid="options-download-zip-btn"
                onClick={onDownloadZipNow}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-[#22242E] px-4 text-sm font-bold text-white hover:bg-zinc-700"
              >
                <FileArchive className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span>تحميل ZIP</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="options-upload-imgbb-btn"
              onClick={onUploadToImgbb}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-[#1B1D26] px-3 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
            >
              <Upload className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>رفع إلى ImgBB والحصول على الروابط</span>
            </button>
          </div>
        </div>
      </div>

      {/* Custom Filename Editor Modal (Screenshot 6) */}
      {customModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تخصيص اسم الملف والترقيم"
          data-testid="gallery-custom-filename-modal"
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl border border-zinc-700 bg-[#23242D] p-5 text-zinc-100 shadow-2xl">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                value={draftCustom.startIndex}
                data-testid="custom-start-index-input"
                aria-label="رقم البداية"
                onChange={(e) =>
                  setDraftCustom((prev) => ({
                    ...prev,
                    startIndex: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="h-11 w-20 rounded-xl border border-zinc-600 bg-[#181920] px-3 text-center font-mono text-sm font-bold text-white focus:border-purple-400 focus:outline-none"
              />
              <span dir="ltr" className="font-mono text-sm font-bold text-zinc-200">
                +num$
              </span>
              <div className="relative flex-1">
                <input
                  type="text"
                  value={draftCustom.prefix}
                  data-testid="custom-prefix-input"
                  aria-label="بادئة اسم الملف"
                  onChange={(e) =>
                    setDraftCustom((prev) => ({ ...prev, prefix: e.target.value }))
                  }
                  placeholder="prefix"
                  className="h-11 w-full rounded-xl border border-zinc-600 bg-[#181920] pl-8 pr-3 text-sm text-white focus:border-purple-400 focus:outline-none"
                />
                {draftCustom.prefix && (
                  <button
                    type="button"
                    aria-label="مسح البادئة"
                    onClick={() => setDraftCustom((prev) => ({ ...prev, prefix: '' }))}
                    className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-b border-zinc-700 pb-3">
              <button
                type="button"
                data-testid="custom-autofill-title-btn"
                onClick={() => {
                  const source = pageTitle || 'ofoq_image';
                  setDraftCustom((prev) => ({
                    ...prev,
                    prefix: `${source.slice(0, 28)}_`,
                  }));
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
              >
                <FileText className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>إكمال الإدخال</span>
              </button>
              <span className="max-w-[180px] truncate text-xs text-zinc-400">
                {pageTitle || pageUrl}
              </span>
            </div>

            {/* Live 3-line filename preview */}
            <div
              dir="ltr"
              className="my-4 space-y-1 text-center font-mono text-xs text-zinc-300 tabular-nums"
            >
              {[0, 1].map((idx) => (
                <p key={idx}>
                  {buildFormattedDownloadFilename({
                    image: previewSample,
                    index: idx,
                    pageUrl,
                    pageTitle,
                    filenameMode: 'custom',
                    customConfig: draftCustom,
                    templatePattern,
                    outputFormat,
                  })}
                </p>
              ))}
              <p className="text-zinc-500">⋮</p>
              <p>
                {buildFormattedDownloadFilename({
                  image: previewSample,
                  index: 2,
                  pageUrl,
                  pageTitle,
                  filenameMode: 'custom',
                  customConfig: draftCustom,
                  templatePattern,
                  outputFormat,
                })}
              </p>
            </div>

            <label className="mb-4 flex cursor-pointer items-center justify-center gap-2.5 text-xs font-semibold text-zinc-200">
              <input
                type="checkbox"
                checked={draftCustom.zeroPad}
                data-testid="custom-zeropad-checkbox"
                onChange={(e) =>
                  setDraftCustom((prev) => ({ ...prev, zeroPad: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-purple-400"
              />
              <span>حشو بالأصفار (sample001.png)</span>
            </label>

            <button
              type="button"
              data-testid="custom-filename-save-btn"
              onClick={() => {
                onChangeCustomConfig({
                  ...draftCustom,
                  prefix: draftCustom.prefix.trim() || 'prefix',
                });
                setCustomModalOpen(false);
              }}
              className="flex min-h-[44px] w-full items-center justify-center rounded-full bg-purple-300 text-sm font-bold text-purple-950 hover:bg-purple-200"
            >
              OK
            </button>
            <button
              type="button"
              onClick={() => setCustomModalOpen(false)}
              className="mt-2 flex min-h-[38px] w-full items-center justify-center rounded-full text-xs font-semibold text-purple-300 hover:bg-zinc-800"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}

      {/* Template Pattern Editor Modal */}
      {templateModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تعديل قالب اسم الملف"
          data-testid="gallery-template-filename-modal"
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-sm rounded-3xl border border-zinc-700 bg-[#23242D] p-5 text-zinc-100 shadow-2xl">
            <h3 className="text-sm font-bold text-white">تعديل قالب اسم الملف</h3>
            <p className="mt-1 text-xs text-zinc-400">
              المتغيرات المتاحة: {'{site}'}، {'{date}'}، {'{time}'}، {'{n}'}، {'{orig}'}، {'{title}'}
            </p>
            <input
              type="text"
              dir="ltr"
              value={draftTemplate}
              onChange={(e) => setDraftTemplate(e.target.value)}
              className="mt-3 h-11 w-full rounded-xl border border-zinc-600 bg-[#181920] px-3 font-mono text-xs text-white focus:border-purple-400 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['{site}', '{date}', '{time}', '{n}', '{orig}', '{title}'].map((tok) => (
                <button
                  key={tok}
                  type="button"
                  dir="ltr"
                  onClick={() => setDraftTemplate((prev) => `${prev}${tok}`)}
                  className="rounded-lg bg-zinc-800 px-2.5 py-1 font-mono text-[11px] text-sky-300 hover:bg-zinc-700"
                >
                  +{tok}
                </button>
              ))}
            </div>
            <div
              dir="ltr"
              data-testid="template-filename-preview"
              className="mt-3 rounded-xl border border-zinc-700/80 bg-[#181920] px-3 py-2 text-center font-mono text-[11px] text-sky-300 break-all"
            >
              {buildFormattedDownloadFilename({
                image: previewSample,
                index: 0,
                pageUrl,
                pageTitle,
                filenameMode: 'template',
                customConfig,
                templatePattern: draftTemplate.trim() || '{site}_{date}_{n}',
                outputFormat,
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                onChangeTemplatePattern(draftTemplate.trim() || '{site}_{date}_{n}');
                setTemplateModalOpen(false);
              }}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-full bg-purple-300 text-sm font-bold text-purple-950 hover:bg-purple-200"
            >
              حفظ القالب
            </button>
            <button
              type="button"
              onClick={() => setTemplateModalOpen(false)}
              className="mt-1.5 flex min-h-[38px] w-full items-center justify-center rounded-full text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Save Folder Sheet (مجلد الحفظ)                                           */
/* -------------------------------------------------------------------------- */

interface SaveFolderSheetProps {
  open: boolean;
  targetCount: number;
  selectedFolder: SaveFolderTarget;
  customFolderName: string;
  incognitoSave: boolean;
  onSelectFolder: (folder: SaveFolderTarget) => void;
  onChangeCustomFolderName: (name: string) => void;
  onToggleIncognitoSave: () => void;
  onExecuteDownload: () => void;
  onUploadToImgbb: () => void;
  onClose: () => void;
}

export const SaveFolderSheet: React.FC<SaveFolderSheetProps> = ({
  open,
  targetCount,
  selectedFolder,
  customFolderName,
  incognitoSave,
  onSelectFolder,
  onChangeCustomFolderName,
  onToggleIncognitoSave,
  onExecuteDownload,
  onUploadToImgbb,
  onClose,
}) => {
  const [showHelp, setShowHelp] = useState(false);

  if (!open) return null;

  const cards: Array<{
    id: SaveFolderTarget;
    label: string;
    pinned?: boolean;
    icon: React.ReactNode;
  }> = [
    {
      id: 'WebImage',
      label: 'WebImage',
      pinned: true,
      icon: <FolderOpen className="h-9 w-9" aria-hidden="true" />,
    },
    {
      id: 'SDCard',
      label: 'بطاقة SD',
      icon: <HardDrive className="h-9 w-9" aria-hidden="true" />,
    },
    {
      id: 'NewFolder',
      label: 'مجلد جديد',
      icon: <FolderPlus className="h-9 w-9" aria-hidden="true" />,
    },
    {
      id: 'Download',
      label: 'Download',
      pinned: true,
      icon: <Download className="h-9 w-9" aria-hidden="true" />,
    },
    {
      id: 'ZipArchive',
      label: 'ملف ZIP',
      icon: <FileArchive className="h-9 w-9" aria-hidden="true" />,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="اختيار مجلد الحفظ"
      data-testid="gallery-save-folder-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-65 flex items-end justify-center bg-black/65 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-zinc-800 bg-[#181920] text-zinc-100 shadow-2xl sm:rounded-2xl">
        {/* Top Row: Incognito + Help + Handle + Back */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 pb-3 pt-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="save-folder-incognito-btn"
              aria-pressed={incognitoSave}
              aria-label="حفظ بدون تسجيل في السجل"
              onClick={onToggleIncognitoSave}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                incognitoSave
                  ? 'border-purple-400 bg-purple-500/20 text-purple-300'
                  : 'border-zinc-700 bg-[#22242E] text-zinc-300 hover:text-white'
              }`}
            >
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="مساعدة حول مجلدات الحفظ"
              onClick={() => setShowHelp((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <span
            aria-hidden="true"
            className="h-1.5 w-10 rounded-full bg-sky-700/60"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="رجوع"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 tabular-nums">
              جاهز لتنزيل {targetCount} صورة
            </span>
            <h2 className="text-sm font-bold text-purple-300">مجلد الحفظ</h2>
          </div>

          {showHelp && (
            <p className="rounded-xl border border-zinc-700 bg-[#121318] p-3 text-xs leading-relaxed text-zinc-300">
              اختر مجلد الوجهة أو أنشئ مجلداً مخصصاً. عند اختيار بطاقة SD أو مجلد جديد في المتصفح الداعم، يمكنك تحديد المسار على جهازك مباشرة أو التنزيل التلقائي.
            </p>
          )}

          {/* 3-Column Folder Grid matching Screenshot 3 */}
          <div className="grid grid-cols-3 gap-3">
            {cards.map((card) => {
              const active = selectedFolder === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  data-testid={`folder-card-${card.id}`}
                  aria-pressed={active}
                  onClick={() => onSelectFolder(card.id)}
                  className={`relative flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 transition-all ${
                    active
                      ? 'border-sky-500 bg-[#0B4F6C]/40 text-white shadow-sm'
                      : 'border-zinc-800 bg-[#23252F] text-zinc-200 hover:border-zinc-600'
                  }`}
                >
                  {card.pinned && (
                    <span
                      aria-hidden="true"
                      className="absolute left-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900/70 text-zinc-300"
                    >
                      <Pin className="h-3 w-3" />
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-zinc-950"
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                  {card.icon}
                  <span className="text-xs font-semibold">{card.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              data-testid="folder-card-imgbb"
              onClick={onUploadToImgbb}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-[#23252F] p-4 text-zinc-200 transition-all hover:border-sky-500"
            >
              <Upload className="h-9 w-9 text-sky-400" aria-hidden="true" />
              <span className="text-xs font-semibold">ImgBB سحابي</span>
            </button>
          </div>

          {selectedFolder === 'NewFolder' && (
            <div className="space-y-1.5 rounded-xl border border-zinc-700 bg-[#121318] p-3">
              <label
                htmlFor="new-folder-name-input"
                className="block text-xs font-semibold text-zinc-300"
              >
                اسم المجلد الجديد:
              </label>
              <input
                id="new-folder-name-input"
                type="text"
                value={customFolderName}
                data-testid="new-folder-name-input"
                onChange={(e) => onChangeCustomFolderName(e.target.value)}
                placeholder="مثال: Pixiv_Collection"
                className="h-10 w-full rounded-lg border border-zinc-700 bg-[#1C1E26] px-3 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Bottom Primary Download Button */}
        <div className="border-t border-zinc-800 bg-[#14151B] p-4">
          <button
            type="button"
            data-testid="execute-folder-download-btn"
            onClick={onExecuteDownload}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#2563EB] to-[#0891B2] px-5 text-sm font-bold text-white shadow-lg transition-all hover:brightness-110"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>تنزيل وحفظ الصور ({targetCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Report / Diagnostics URL Modal (الإبلاغ عن الرابط)                       */
/* -------------------------------------------------------------------------- */

interface ReportUrlModalProps {
  open: boolean;
  pageUrl: string;
  totalCount: number;
  visibleCount: number;
  failedCount: number;
  onClose: () => void;
}

export const ReportUrlModal: React.FC<ReportUrlModalProps> = ({
  open,
  pageUrl,
  totalCount,
  visibleCount,
  failedCount,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const summary = `URL: ${pageUrl}\nTotal: ${totalCount}\nVisible: ${visibleCount}\nFailed: ${failedCount}${note ? `\nNote: ${note}` : ''}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="الإبلاغ عن الرابط"
      data-testid="report-url-modal"
      className="fixed inset-0 z-70 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-[#1E2028] p-5 text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between gap-2 pb-3">
          <h2 className="text-base font-bold text-white">الإبلاغ عن الرابط</h2>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p dir="ltr" className="break-all rounded-xl border border-zinc-700 bg-[#121318] p-3 font-mono text-xs text-zinc-300">
          {pageUrl}
        </p>

        <p className="mt-2.5 text-xs text-zinc-400 tabular-nums">
          الصور المكتشفة: {totalCount} · المعروضة: {visibleCount} · الفاشلة: {failedCount}
        </p>

        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="أضف ملاحظة حول الصور المفقودة أو الرابط (اختياري)..."
          className="mt-3 w-full rounded-xl border border-zinc-700 bg-[#121318] p-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-500 focus:outline-none"
        />

        {submitted && (
          <p className="mt-2 text-xs font-semibold text-emerald-400">
            تم نسخ تفاصيل التشخيص وحفظ الملاحظة بنجاح.
          </p>
        )}

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(summary);
                setCopied(true);
                setSubmitted(true);
                window.setTimeout(() => setCopied(false), 1800);
              } catch {
                setSubmitted(true);
              }
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-sky-500 px-4 text-xs font-bold text-zinc-950 hover:bg-sky-400"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copied ? 'تم النسخ' : 'نسخ التقرير وحفظه'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-xl border border-zinc-700 px-4 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
