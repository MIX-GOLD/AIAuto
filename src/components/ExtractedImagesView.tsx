import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Copy,
  Download,
  Edit3,
  FolderPlus,
  ImageOff,
  LayoutGrid,
  LayoutPanelLeft,
  Loader2,
  Maximize2,
  MessageSquareWarning,
  MoreVertical,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import type {
  CustomFilenameConfig,
  DetectedImageFormat,
  DownloadFormat,
  DownloadPriorityMode,
  ExtractedImageItem,
  FilenameRuleMode,
  GalleryViewLayout,
  ImageRuntimeMetadata,
  SaveFolderTarget,
} from '../types/gallery';
import {
  buildProxyImageUrl,
  downloadWithAdvancedOptions,
  uploadExtractedImagesToImgbb,
} from '../utils/imageDownload';
import {
  createImgbbAlbum,
  formatAlbumLinksForExport,
  loadImgbbAlbumsFromStorage,
  moveImgbbImageToAlbum,
  renameImgbbImageTitle,
  saveImgbbAlbumsToStorage,
  type ImgbbAlbum,
  type ImgbbLinkExportFormat,
  type ImgbbUploadResult,
} from '../utils/imgbbClient';
import {
  loadGalleryPreferencesFromStorage,
  loadImgbbHistoryFromStorage,
  saveGalleryPreferencesToStorage,
  saveImgbbHistoryToStorage,
} from '../utils/appSettings';
import {
  DEFAULT_ADVANCED_FILTER_CRITERIA,
  extractUrlTokenChips,
  filterAndSortAdvancedGalleryImages,
  formatBytesLabel,
  formatTypeLabel,
  getEffectiveMetadata,
  inferImageFormatFromUrl,
  type AdvancedGalleryFilterCriteria,
} from '../utils/imageFilterSort';
import { useLongPressHandlers } from '../hooks/useLongPress';
import type { ContextMenuTarget } from './ContextActionMenu';
import {
  DownloadOptionsSheet,
  GalleryFilterSheet,
  ReportUrlModal,
  SaveFolderSheet,
} from './GallerySheets';
import {
  humanClickElement,
  scheduleHideHumanCursor,
} from '../utils/aiHumanActor';
import {
  AI_AUTO_DOWNLOAD_OPTIONS_SEQUENCE,
  buildEnglishAlbumTitleFromPrefix,
} from '../utils/aiAutomationPipeline';

interface ExtractedImagesViewProps {
  pageUrl: string;
  pageTitle: string;
  images: ExtractedImageItem[];
  onDiscoverImages?: () => Promise<ExtractedImageItem[]>;
  onUploadToImgbb?: (imageUrl: string, title?: string) => void;
  onOpenContextMenu?: (target: ContextMenuTarget) => void;
  autoRunDownloadSequence?: boolean;
  autoCustomPrefix?: string;
  autoOpenImgbbAlbumFlow?: boolean;
  onAutoDownloadSequenceConsumed?: () => void;
  onClose: () => void;
}

const COLUMN_OPTIONS = [2, 3, 4, 5] as const;

const RangeCardsIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <rect x="9" y="3" width="11" height="11" rx="2" />
    <path d="M5 7v10a2 2 0 0 0 2 2h10" />
    <path d="M2 11v8a3 3 0 0 0 3 3h8" />
  </svg>
);

export const ExtractedImagesView: React.FC<ExtractedImagesViewProps> = ({
  pageUrl,
  pageTitle,
  images,
  onDiscoverImages,
  onUploadToImgbb,
  onOpenContextMenu,
  autoRunDownloadSequence = false,
  autoCustomPrefix = '',
  autoOpenImgbbAlbumFlow = false,
  onAutoDownloadSequenceConsumed,
  onClose,
}) => {
  const bindLongPress = useLongPressHandlers<ContextMenuTarget>((target) => {
    onOpenContextMenu?.(target);
  });

  const onDiscoverImagesRef = useRef(onDiscoverImages);
  onDiscoverImagesRef.current = onDiscoverImages;
  const fallbackImagesRef = useRef(images);
  fallbackImagesRef.current = images;

  const [discoveredPool, setDiscoveredPool] = useState<ExtractedImageItem[]>([]);
  const [revealedCount, setRevealedCount] = useState(0);
  const [isDiscovering, setIsDiscovering] = useState(true);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [loadedIds, setLoadedIds] = useState<Set<string>>(() => new Set());
  const [fallbackIds, setFallbackIds] = useState<Set<string>>(() => new Set());
  const [brokenIds, setBrokenIds] = useState<Set<string>>(() => new Set());
  const [retryCounts, setRetryCounts] = useState<Record<string, number>>({});
  const [metaMap, setMetaMap] = useState<Record<string, ImageRuntimeMetadata>>({});

  // Probe ring progress (0..100, hides after settling)
  const [probePct, setProbePct] = useState<number | null>(5);

  const initialPrefsRef = useRef(loadGalleryPreferencesFromStorage());

  // Filter, Layout, and Range Selection States (restored from persistent preferences)
  const [filterCriteria, setFilterCriteria] = useState<AdvancedGalleryFilterCriteria>(
    () => ({
      ...DEFAULT_ADVANCED_FILTER_CRITERIA,
      hideAdsAndIcons: initialPrefsRef.current.hideAdsAndIcons,
      removeDuplicates: initialPrefsRef.current.removeDuplicates,
      duplicateQuality: initialPrefsRef.current.duplicateQuality,
      selectedFormats: [...initialPrefsRef.current.selectedFormats],
      minWidth: initialPrefsRef.current.minWidth,
      minHeight: initialPrefsRef.current.minHeight,
      sortKey: initialPrefsRef.current.sortKey,
      sortDirection: initialPrefsRef.current.sortDirection,
      urlToken: 'all',
    }),
  );
  const [rangeMode, setRangeMode] = useState(false);
  const [rangeAnchorIdx, setRangeAnchorIdx] = useState<number | null>(null);
  const [viewLayout, setViewLayout] = useState<GalleryViewLayout>(
    () => initialPrefsRef.current.viewLayout,
  );
  const [columnCount, setColumnCount] = useState<number>(
    () => initialPrefsRef.current.columnCount,
  );

  // Menus & Bottom Sheets
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [columnSubmenuOpen, setColumnSubmenuOpen] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [downloadOptionsOpen, setDownloadOptionsOpen] = useState(false);
  const [saveFolderOpen, setSaveFolderOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [lightboxImageId, setLightboxImageId] = useState<string | null>(null);

  // Download & Rename Configuration (restored from persistent preferences)
  const [downloadTargets, setDownloadTargets] = useState<ExtractedImageItem[]>([]);
  const [priorityMode, setPriorityMode] = useState<DownloadPriorityMode>(
    () => initialPrefsRef.current.priorityMode,
  );
  const [filenameMode, setFilenameMode] = useState<FilenameRuleMode>(
    () => initialPrefsRef.current.filenameMode,
  );
  const [customFilenameConfig, setCustomFilenameConfig] = useState<CustomFilenameConfig>(
    () => ({ ...initialPrefsRef.current.customFilenameConfig }),
  );
  const [templatePattern, setTemplatePattern] = useState(
    () => initialPrefsRef.current.templatePattern,
  );
  const [outputFormat, setOutputFormat] = useState<DownloadFormat>(
    () => initialPrefsRef.current.outputFormat,
  );
  const [selectedFolder, setSelectedFolder] = useState<SaveFolderTarget>('NewFolder');
  const [customFolderName, setCustomFolderName] = useState('Ofoq_Collection');
  const [incognitoSave, setIncognitoSave] = useState(false);

  // Persist gallery filter, layout, column, and download preferences whenever user changes them
  useEffect(() => {
    saveGalleryPreferencesToStorage({
      hideAdsAndIcons: filterCriteria.hideAdsAndIcons,
      removeDuplicates: Boolean(filterCriteria.removeDuplicates),
      duplicateQuality: filterCriteria.duplicateQuality ?? 'best',
      selectedFormats: filterCriteria.selectedFormats,
      minWidth: filterCriteria.minWidth,
      minHeight: filterCriteria.minHeight,
      sortKey: filterCriteria.sortKey,
      sortDirection: filterCriteria.sortDirection,
      viewLayout,
      columnCount,
      priorityMode,
      filenameMode,
      customFilenameConfig,
      templatePattern,
      outputFormat,
    });
  }, [
    filterCriteria.hideAdsAndIcons,
    filterCriteria.removeDuplicates,
    filterCriteria.duplicateQuality,
    filterCriteria.selectedFormats,
    filterCriteria.minWidth,
    filterCriteria.minHeight,
    filterCriteria.sortKey,
    filterCriteria.sortDirection,
    viewLayout,
    columnCount,
    priorityMode,
    filenameMode,
    customFilenameConfig,
    templatePattern,
    outputFormat,
  ]);

  // Execution & ImgBB Batch State
  const [downloading, setDownloading] = useState(false);
  const [batchImgbbExpiration, setBatchImgbbExpiration] = useState('');
  const [batchImgbbSetupTargets, setBatchImgbbSetupTargets] = useState<
    ExtractedImageItem[] | null
  >(null);
  const [batchImgbbAlbums, setBatchImgbbAlbums] = useState<ImgbbAlbum[]>(() =>
    loadImgbbAlbumsFromStorage(),
  );
  const [batchImgbbAlbumId, setBatchImgbbAlbumId] = useState('');
  const [batchImgbbTitlePrefix, setBatchImgbbTitlePrefix] = useState('');
  const [batchQuickAlbumTitle, setBatchQuickAlbumTitle] = useState('');
  const [batchQuickAlbumOpen, setBatchQuickAlbumOpen] = useState(false);
  const [batchImgbbResults, setBatchImgbbResults] = useState<
    ImgbbUploadResult[] | null
  >(null);
  const [batchExportFormat, setBatchExportFormat] =
    useState<ImgbbLinkExportFormat>('direct');
  const [editingBatchKey, setEditingBatchKey] = useState<string | null>(null);
  const [editingBatchTitle, setEditingBatchTitle] = useState('');
  const [copiedBatchKey, setCopiedBatchKey] = useState<string | null>(null);
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
    label?: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // On-demand discovery + streaming batch reveal + metadata deep probe
  useEffect(() => {
    const controller = new AbortController();
    const waitMs = (ms: number) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, ms);
        controller.signal.addEventListener(
          'abort',
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { once: true },
        );
      });

    setDiscoveredPool([]);
    setRevealedCount(0);
    setIsDiscovering(true);
    setProbePct(6);
    setSelectedIds(new Set());
    setLoadedIds(new Set());
    setFallbackIds(new Set());
    setBrokenIds(new Set());
    setRetryCounts({});
    setMetaMap({});
    setFilterCriteria((prev) =>
      prev.urlToken === 'all' ? prev : { ...prev, urlToken: 'all' },
    );
    setRangeMode(false);
    setRangeAnchorIdx(null);
    setMoreMenuOpen(false);
    setColumnSubmenuOpen(false);
    setFilterSheetOpen(false);
    setDownloadOptionsOpen(false);
    setSaveFolderOpen(false);
    setReportModalOpen(false);
    setLightboxImageId(null);
    setBatchImgbbResults(null);
    setStatusMessage(null);
    setProgress(null);

    const runPipeline = async () => {
      // Gently animate early search percentage while fetching/scanning images
      const earlyTicker = window.setInterval(() => {
        if (controller.signal.aborted) return;
        setProbePct((prev) => (prev !== null && prev < 24 ? prev + 3 : prev));
      }, 170);

      let found: ExtractedImageItem[] = [];
      try {
        if (onDiscoverImagesRef.current) {
          const [resList] = await Promise.all([
            onDiscoverImagesRef.current(),
            waitMs(420),
          ]);
          found = Array.isArray(resList) ? resList : [];
        } else {
          await waitMs(420);
          found = fallbackImagesRef.current;
        }
      } catch {
        found = fallbackImagesRef.current;
      } finally {
        window.clearInterval(earlyTicker);
      }

      if (controller.signal.aborted) return;
      setDiscoveredPool(found);

      if (found.length === 0) {
        setProbePct(100);
        await waitMs(550);
        if (!controller.signal.aborted) {
          setProbePct(null);
          setIsDiscovering(false);
        }
        return;
      }

      // Stream discovered images progressively so header counter & grid populate visibly
      const batchStep = Math.max(2, Math.ceil(found.length / 5));
      for (let count = batchStep; count < found.length + batchStep; count += batchStep) {
        if (controller.signal.aborted) return;
        const clamped = Math.min(found.length, count);
        setRevealedCount(clamped);
        const revealRatio = clamped / found.length;
        setProbePct(Math.round(25 + revealRatio * 40));
        if (clamped >= found.length) break;
        await waitMs(130);
      }

      if (controller.signal.aborted) return;
      setRevealedCount(found.length);
      setIsDiscovering(false);

      // Chunked deep probe for true pixel dimensions, file sizes & MIME types
      const targetList = found.slice(0, 72);
      const chunkSize = 12;
      let completed = 0;

      for (let start = 0; start < targetList.length; start += chunkSize) {
        if (controller.signal.aborted) return;
        const batch = targetList.slice(start, start + chunkSize);
        try {
          const res = await fetch('/api/images-metadata', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              urls: batch.map((img) => img.url),
              referer: pageUrl,
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as {
              metadata?: Record<
                string,
                {
                  width?: number;
                  height?: number;
                  sizeBytes?: number;
                  format?: DetectedImageFormat;
                }
              >;
            };
            if (!controller.signal.aborted && data.metadata) {
              setMetaMap((prev) => {
                const next = { ...prev };
                for (const img of batch) {
                  const probed = data.metadata?.[img.url];
                  if (!probed) continue;
                  const current = next[img.id] ?? {
                    format: inferImageFormatFromUrl(img.url),
                  };
                  next[img.id] = {
                    ...current,
                    width: probed.width ?? current.width,
                    height: probed.height ?? current.height,
                    sizeBytes: probed.sizeBytes ?? current.sizeBytes,
                    format: probed.format ?? current.format,
                  };
                }
                return next;
              });
            }
          }
        } catch {
          // Ignore probe errors
        }
        completed += batch.length;
        if (!controller.signal.aborted) {
          setProbePct(
            Math.min(100, Math.round(65 + (completed / targetList.length) * 35)),
          );
        }
      }

      if (!controller.signal.aborted) {
        setProbePct(100);
        await waitMs(800);
        if (!controller.signal.aborted) {
          setProbePct(null);
        }
      }
    };

    void runPipeline();

    return () => {
      controller.abort();
    };
  }, [pageUrl]);

  const activeImages = useMemo(
    () => discoveredPool.slice(0, revealedCount),
    [discoveredPool, revealedCount],
  );

  const urlTokens = useMemo(
    () => extractUrlTokenChips(activeImages, 16),
    [activeImages],
  );

  const {
    items: visibleImages,
    hiddenAdsCount,
    duplicateCount,
    formatCounts,
  } = useMemo(
    () => filterAndSortAdvancedGalleryImages(activeImages, metaMap, filterCriteria),
    [activeImages, metaMap, filterCriteria],
  );

  // Original index map so each card shows its authentic No. N index
  const originalNumberMap = useMemo(() => {
    const map = new Map<string, number>();
    discoveredPool.forEach((img, idx) => map.set(img.id, idx + 1));
    return map;
  }, [discoveredPool]);

  const lightboxIndex = useMemo(
    () =>
      lightboxImageId
        ? visibleImages.findIndex((img) => img.id === lightboxImageId)
        : -1,
    [visibleImages, lightboxImageId],
  );

  const lightboxImage =
    lightboxIndex >= 0 ? visibleImages[lightboxIndex] : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (moreMenuOpen) {
          setMoreMenuOpen(false);
          return;
        }
        if (reportModalOpen) {
          setReportModalOpen(false);
          return;
        }
        if (saveFolderOpen) {
          setSaveFolderOpen(false);
          return;
        }
        if (downloadOptionsOpen) {
          setDownloadOptionsOpen(false);
          return;
        }
        if (filterSheetOpen) {
          setFilterSheetOpen(false);
          return;
        }
        if (lightboxImageId) {
          setLightboxImageId(null);
          return;
        }
        if (rangeMode) {
          setRangeMode(false);
          setRangeAnchorIdx(null);
          return;
        }
        if (!downloading) {
          onClose();
        }
        return;
      }

      if (lightboxImageId && visibleImages.length > 1) {
        if (e.key === 'ArrowRight') {
          const prevIdx =
            (lightboxIndex - 1 + visibleImages.length) % visibleImages.length;
          setLightboxImageId(visibleImages[prevIdx].id);
        } else if (e.key === 'ArrowLeft') {
          const nextIdx = (lightboxIndex + 1) % visibleImages.length;
          setLightboxImageId(visibleImages[nextIdx].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    downloading,
    downloadOptionsOpen,
    filterSheetOpen,
    lightboxImageId,
    lightboxIndex,
    moreMenuOpen,
    onClose,
    rangeMode,
    reportModalOpen,
    saveFolderOpen,
    visibleImages,
  ]);

  const selectableImages = useMemo(
    () => visibleImages.filter((img) => !brokenIds.has(img.id)),
    [visibleImages, brokenIds],
  );

  const selectedImages = useMemo(
    () =>
      visibleImages.filter(
        (img) => selectedIds.has(img.id) && !brokenIds.has(img.id),
      ),
    [visibleImages, selectedIds, brokenIds],
  );

  const allVisibleSelected =
    selectableImages.length > 0 &&
    selectableImages.every((img) => selectedIds.has(img.id));

  const loadedCount = useMemo(
    () => activeImages.filter((img) => loadedIds.has(img.id)).length,
    [activeImages, loadedIds],
  );

  const toggleImage = (id: string, visibleIdx?: number) => {
    if (brokenIds.has(id) || downloading) return;
    setStatusMessage(null);

    if (rangeMode && typeof visibleIdx === 'number') {
      if (rangeAnchorIdx === null) {
        setRangeAnchorIdx(visibleIdx);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
      } else {
        const start = Math.min(rangeAnchorIdx, visibleIdx);
        const end = Math.max(rangeAnchorIdx, visibleIdx);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          for (let i = start; i <= end; i++) {
            const candidate = visibleImages[i];
            if (candidate && !brokenIds.has(candidate.id)) {
              next.add(candidate.id);
            }
          }
          return next;
        });
        setRangeAnchorIdx(null);
      }
      return;
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleSelectAllVisible = () => {
    if (downloading) return;
    setStatusMessage(null);
    if (allVisibleSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const img of selectableImages) {
          next.delete(img.id);
        }
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const img of selectableImages) {
          next.add(img.id);
        }
        return next;
      });
    }
  };

  const handleResetFilters = () => {
    setFilterCriteria({
      hideAdsAndIcons: false,
      selectedFormats: [],
      minWidth: 0,
      minHeight: 0,
      urlToken: 'all',
      sortKey: 'order1',
      sortDirection: 'asc',
    });
  };

  const handleRetryFailed = () => {
    if (brokenIds.size === 0) return;
    const failedList = Array.from(brokenIds);
    setFallbackIds((prev) => {
      const next = new Set(prev);
      for (const id of failedList) next.add(id);
      return next;
    });
    setRetryCounts((prev) => {
      const next = { ...prev };
      for (const id of failedList) next[id] = (next[id] ?? 0) + 1;
      return next;
    });
    setBrokenIds(new Set());
  };

  const handleImageLoad = (
    imgItem: ExtractedImageItem,
    el: HTMLImageElement,
  ) => {
    setLoadedIds((prev) => {
      if (prev.has(imgItem.id)) return prev;
      const next = new Set(prev);
      next.add(imgItem.id);
      return next;
    });
    const w = el.naturalWidth;
    const h = el.naturalHeight;
    if (!w || !h) return;

    const usesDifferentPreview =
      Boolean(imgItem.previewUrl) && imgItem.previewUrl !== imgItem.url;

    setMetaMap((prev) => {
      const existing = prev[imgItem.id];
      const hasAuthenticDims =
        (existing?.width && existing?.height) ||
        (imgItem.initialWidth && imgItem.initialHeight);
      if (usesDifferentPreview || hasAuthenticDims) {
        return prev;
      }
      return {
        ...prev,
        [imgItem.id]: {
          ...existing,
          width: w,
          height: h,
          format: existing?.format ?? inferImageFormatFromUrl(imgItem.url),
        },
      };
    });
  };

  const handleImageError = (id: string) => {
    if (!fallbackIds.has(id)) {
      setFallbackIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      return;
    }

    setBrokenIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setSelectedIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const openDownloadWorkflow = (targets: ExtractedImageItem[]) => {
    if (targets.length === 0 || downloading) return;
    setBatchImgbbResults(null);
    setDownloadTargets(targets);
    setDownloadOptionsOpen(true);
  };

  const autoSeqTriggeredRef = useRef(false);
  const autoSeqUnmountedRef = useRef(false);
  const selectableImagesRef = useRef<ExtractedImageItem[]>(selectableImages);
  const autoCustomPrefixRef = useRef(autoCustomPrefix);
  const autoOpenImgbbAlbumFlowRef = useRef(autoOpenImgbbAlbumFlow);
  const onAutoDownloadSequenceConsumedRef = useRef(onAutoDownloadSequenceConsumed);

  selectableImagesRef.current = selectableImages;
  autoCustomPrefixRef.current = autoCustomPrefix;
  autoOpenImgbbAlbumFlowRef.current = autoOpenImgbbAlbumFlow;
  onAutoDownloadSequenceConsumedRef.current = onAutoDownloadSequenceConsumed;

  useEffect(() => {
    autoSeqUnmountedRef.current = false;
    return () => {
      autoSeqUnmountedRef.current = true;
    };
  }, []);

  const hasSelectableImages = selectableImages.length > 0;
  useEffect(() => {
    if (!autoRunDownloadSequence) {
      autoSeqTriggeredRef.current = false;
      return;
    }
    if (autoSeqTriggeredRef.current) return;
    if (isDiscovering || !hasSelectableImages) return;

    autoSeqTriggeredRef.current = true;
    const isCancelled = () => autoSeqUnmountedRef.current;

    void (async () => {
      // Keep duplicate removal ON with best quality when AI drives the gallery
      setFilterCriteria((prev) =>
        prev.removeDuplicates && (prev.duplicateQuality ?? 'best') === 'best'
          ? prev
          : { ...prev, removeDuplicates: true, duplicateQuality: 'best' },
      );

      await new Promise((r) => window.setTimeout(r, 220));
      if (isCancelled()) return;

      // Step 1: Click Select All button so all filtered images are selected
      const selectAllBtn = document.querySelector('[data-testid="select-all-btn"]');
      if (selectAllBtn) {
        await humanClickElement(selectAllBtn, {
          label: 'تحديد جميع الصور...',
          moveDurationMs: 220,
          pressDurationMs: 120,
          dispatchClick: false,
          scrollIntoView: false,
          isCancelled,
        });
      }
      if (isCancelled()) return;
      const latestSelectable = selectableImagesRef.current;
      setSelectedIds(new Set(latestSelectable.map((img) => img.id)));

      await new Promise((r) => window.setTimeout(r, 260));
      if (isCancelled()) return;

      // Step 2: Click "خيارات التحميل (N)" button to open the options sheet
      const optionsBtn = document.querySelector('[data-testid="download-selected-btn"]');
      if (optionsBtn) {
        await humanClickElement(optionsBtn, {
          label: 'فتح خيارات التحميل...',
          moveDurationMs: 220,
          pressDurationMs: 120,
          dispatchClick: false,
          scrollIntoView: false,
          isCancelled,
        });
      }
      if (isCancelled()) return;
      const targetsToOpen =
        selectableImagesRef.current.length > 0
          ? selectableImagesRef.current
          : latestSelectable;
      setBatchImgbbResults(null);
      setDownloadTargets(targetsToOpen);
      setDownloadOptionsOpen(true);

      await new Promise((r) => window.setTimeout(r, 260));
      if (isCancelled()) return;

      // Step 3: Deterministically click the 3 Download Options in exact order
      const cleanPrefix = autoCustomPrefixRef.current.trim();
      for (const step of AI_AUTO_DOWNLOAD_OPTIONS_SEQUENCE) {
        if (isCancelled()) return;
        const optEl = document.querySelector(`[data-testid="${step.testId}"]`);
        if (optEl) {
          await humanClickElement(optEl, {
            label: `اختيار: ${step.labelAr}...`,
            moveDurationMs: 210,
            pressDurationMs: 115,
            dispatchClick: false,
            scrollIntoView: true,
            isCancelled,
          });
        }
        if (isCancelled()) return;
        if (step.field === 'priority') {
          setPriorityMode('order');
        } else if (step.field === 'filenameMode') {
          if (cleanPrefix) {
            setCustomFilenameConfig((prev) => ({
              ...prev,
              prefix: cleanPrefix,
            }));
          }
          setFilenameMode('custom');
        } else if (step.field === 'outputFormat') {
          setOutputFormat('original');
        }
        await new Promise((r) => window.setTimeout(r, 170));
      }

      // Step 4 -> 6 (when ImgBB album automation is linked):
      // Choose Folder -> ImgBB Cloud -> + Create New ImgBB Album (English title)
      if (!isCancelled() && autoOpenImgbbAlbumFlowRef.current) {
        const chooseFolderBtn = document.querySelector(
          '[data-testid="options-choose-folder-btn"]',
        );
        if (chooseFolderBtn) {
          await humanClickElement(chooseFolderBtn, {
            label: 'اختيار مجلد الحفظ...',
            moveDurationMs: 210,
            pressDurationMs: 115,
            dispatchClick: false,
            scrollIntoView: true,
            isCancelled,
          });
          if (isCancelled()) return;
          setDownloadOptionsOpen(false);
          setSaveFolderOpen(true);

          await new Promise((r) => window.setTimeout(r, 260));
          if (isCancelled()) return;

          const imgbbCard = document.querySelector(
            '[data-testid="folder-card-imgbb"]',
          );
          if (imgbbCard) {
            await humanClickElement(imgbbCard, {
              label: 'ImgBB سحابي (حفظ + فتح ImgBB)...',
              moveDurationMs: 210,
              pressDurationMs: 115,
              dispatchClick: false,
              scrollIntoView: true,
              isCancelled,
            });
            if (isCancelled()) return;
            const currentTargets =
              selectableImagesRef.current.length > 0
                ? selectableImagesRef.current
                : targetsToOpen;
            setSaveFolderOpen(false);
            setBatchImgbbAlbums(loadImgbbAlbumsFromStorage());
            const englishAlbumTitle = buildEnglishAlbumTitleFromPrefix(cleanPrefix);
            setBatchImgbbTitlePrefix(englishAlbumTitle);
            setBatchImgbbSetupTargets(currentTargets);

            await new Promise((r) => window.setTimeout(r, 280));
            if (isCancelled()) return;

            const newAlbumBtn = document.querySelector(
              '[data-testid="batch-imgbb-new-album-btn"]',
            );
            if (newAlbumBtn) {
              await humanClickElement(newAlbumBtn, {
                label: 'إنشاء ألبوم ImgBB جديد...',
                moveDurationMs: 210,
                pressDurationMs: 115,
                dispatchClick: false,
                scrollIntoView: true,
                isCancelled,
              });
              if (isCancelled()) return;
              setBatchQuickAlbumOpen(true);
              setBatchQuickAlbumTitle(englishAlbumTitle);

              await new Promise((r) => window.setTimeout(r, 240));
              if (isCancelled()) return;

              const createSubmitBtn = document.querySelector(
                '[data-testid="batch-imgbb-create-album-submit-btn"]',
              );
              if (createSubmitBtn) {
                await humanClickElement(createSubmitBtn, {
                  label: 'حفظ عنوان الألبوم الإنجليزي...',
                  moveDurationMs: 200,
                  pressDurationMs: 110,
                  dispatchClick: false,
                  scrollIntoView: true,
                  isCancelled,
                });
                if (isCancelled()) return;
                const currentAlbums = loadImgbbAlbumsFromStorage();
                try {
                  const { album, albums: next } = createImgbbAlbum(currentAlbums, {
                    title: englishAlbumTitle,
                  });
                  saveImgbbAlbumsToStorage(next);
                  setBatchImgbbAlbums(next);
                  setBatchImgbbAlbumId(album.id);
                  setBatchQuickAlbumTitle('');
                  setBatchQuickAlbumOpen(false);
                } catch {
                  // Leave quick album input open if title validation fails
                }
              }
            }
          }
        }
      }

      if (!isCancelled()) {
        onAutoDownloadSequenceConsumedRef.current?.();
        scheduleHideHumanCursor(650);
      }
    })();
  }, [autoRunDownloadSequence, hasSelectableImages, isDiscovering]);

  const executeDownloadPipeline = async (overrideFolder?: SaveFolderTarget) => {
    if (downloadTargets.length === 0 || downloading) return;
    const effectiveFolder = overrideFolder ?? selectedFolder;
    setDownloadOptionsOpen(false);
    setSaveFolderOpen(false);
    setDownloading(true);
    setStatusMessage(null);
    setProgress({
      done: 0,
      total: downloadTargets.length,
      label: effectiveFolder === 'ZipArchive' ? 'جاري تجهيز ZIP' : 'جاري التحميل والحفظ',
    });

    try {
      const res = await downloadWithAdvancedOptions(
        downloadTargets,
        pageUrl,
        pageTitle,
        {
          priority: priorityMode,
          filenameMode,
          customConfig: customFilenameConfig,
          templatePattern,
          outputFormat,
          folderTarget: effectiveFolder,
          customFolderName,
          incognitoSave,
        },
        (done, total) =>
          setProgress({
            done,
            total,
            label:
              effectiveFolder === 'ZipArchive'
                ? 'جاري تجهيز ZIP'
                : 'جاري التحميل والحفظ',
          }),
      );
      setStatusMessage({
        type: res.downloadedCount > 0 ? 'success' : 'error',
        text: res.summaryText,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حفظ الصور المحددة.',
      });
    } finally {
      setDownloading(false);
      setProgress(null);
    }
  };

  const requestUploadToImgbb = (targets: ExtractedImageItem[]) => {
    if (targets.length === 0 || downloading) return;

    if (targets.length === 1 && onUploadToImgbb) {
      setDownloadOptionsOpen(false);
      setSaveFolderOpen(false);
      onUploadToImgbb(targets[0].url, targets[0].alt?.trim() || undefined);
      return;
    }

    setDownloadOptionsOpen(false);
    setSaveFolderOpen(false);
    setBatchImgbbAlbums(loadImgbbAlbumsFromStorage());
    setBatchImgbbTitlePrefix(pageTitle?.trim().slice(0, 60) || '');
    setBatchImgbbSetupTargets(targets);
  };

  const executeUploadToImgbb = async (
    targets: ExtractedImageItem[],
    albumId?: string,
    titlePrefix?: string,
  ) => {
    if (targets.length === 0 || downloading) return;

    setBatchImgbbSetupTargets(null);
    setDownloadOptionsOpen(false);
    setSaveFolderOpen(false);
    setDownloading(true);
    setStatusMessage(null);
    setProgress({
      done: 0,
      total: targets.length,
      label: 'الصور ترفع الآن على ImgBB',
    });

    try {
      const res = await uploadExtractedImagesToImgbb(
        targets,
        pageUrl,
        batchImgbbExpiration || undefined,
        (done, total) =>
          setProgress({ done, total, label: 'الصور ترفع الآن على ImgBB' }),
        {
          albumId: albumId || undefined,
          titlePrefix: titlePrefix || undefined,
        },
      );

      if (res.results.length > 0) {
        setBatchImgbbAlbums(loadImgbbAlbumsFromStorage());
        setBatchImgbbResults(res.results);
        setStatusMessage({
          type: 'success',
          text:
            res.failedCount > 0
              ? `تم رفع ${res.results.length} صور إلى ImgBB، وتعذر رفع ${res.failedCount}.`
              : `تم رفع ${res.results.length} صور إلى ImgBB بنجاح.`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: res.lastError ?? 'تعذر رفع الصور المحددة إلى ImgBB.',
        });
      }
    } finally {
      setDownloading(false);
      setProgress(null);
    }
  };

  const handleBatchCreateQuickAlbum = () => {
    try {
      const { album, albums: next } = createImgbbAlbum(batchImgbbAlbums, {
        title: batchQuickAlbumTitle,
      });
      saveImgbbAlbumsToStorage(next);
      setBatchImgbbAlbums(next);
      setBatchImgbbAlbumId(album.id);
      setBatchQuickAlbumTitle('');
      setBatchQuickAlbumOpen(false);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'يرجى إدخال اسم صالح للألبوم.',
      });
    }
  };

  const handleRenameBatchResult = (targetKey: string) => {
    if (!batchImgbbResults) return;
    try {
      const nextBatch = renameImgbbImageTitle(
        batchImgbbResults,
        targetKey,
        editingBatchTitle,
      );
      setBatchImgbbResults(nextBatch);
      const stored = loadImgbbHistoryFromStorage();
      saveImgbbHistoryToStorage(
        renameImgbbImageTitle(stored, targetKey, editingBatchTitle),
      );
      setEditingBatchKey(null);
      setEditingBatchTitle('');
    } catch {
      // Keep editor open if empty title
    }
  };

  const handleMoveBatchResultAlbum = (targetKey: string, nextAlbumId: string) => {
    if (!batchImgbbResults) return;
    setBatchImgbbResults(
      moveImgbbImageToAlbum(
        batchImgbbResults,
        targetKey,
        nextAlbumId || undefined,
      ),
    );
    const stored = loadImgbbHistoryFromStorage();
    saveImgbbHistoryToStorage(
      moveImgbbImageToAlbum(stored, targetKey, nextAlbumId || undefined),
    );
  };

  const handleCopyBatchText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBatchKey(key);
      window.setTimeout(() => setCopiedBatchKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const getDisplaySrc = (img: ExtractedImageItem, preferFull = false) => {
    const targetSrc = preferFull ? img.url : img.previewUrl ?? img.url;
    const base =
      img.requiresProxyPreview || fallbackIds.has(img.id)
        ? buildProxyImageUrl(targetSrc, pageUrl)
        : targetSrc;
    const retry = retryCounts[img.id];
    if (retry) {
      const sep = base.includes('?') ? '&' : '?';
      return `${base}${sep}_r=${retry}`;
    }
    return base;
  };

  const gridColsClass =
    columnCount === 2
      ? 'grid-cols-2'
      : columnCount === 4
        ? 'grid-cols-4'
        : columnCount === 5
          ? 'grid-cols-5'
          : 'grid-cols-3';

  const masonryColumns = useMemo(() => {
    const cols: Array<Array<{ img: ExtractedImageItem; index: number }>> = Array.from(
      { length: columnCount },
      () => [],
    );
    const heights = new Array<number>(columnCount).fill(0);

    visibleImages.forEach((img, index) => {
      let shortestCol = 0;
      for (let c = 1; c < columnCount; c++) {
        if (heights[c] < heights[shortestCol]) {
          shortestCol = c;
        }
      }
      cols[shortestCol].push({ img, index });

      const meta = getEffectiveMetadata(img, metaMap);
      const ratio =
        meta.width && meta.height && meta.width > 0
          ? Math.min(2.4, Math.max(0.45, meta.height / meta.width))
          : 1;
      heights[shortestCol] += ratio + 0.42;
    });

    return cols;
  }, [visibleImages, columnCount, metaMap]);

  // Circular SVG progress ring math (100% متعمق matching Screenshot 3)
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - ((probePct ?? 100) / 100) * ringCircumference;

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label="الصور المكتشفة في الموقع"
      data-testid="extracted-images-view"
      className="fixed inset-0 z-50 flex flex-col bg-[#121318] text-zinc-100"
    >
      {/* Top Dark Toolbar matching Screenshots 1, 3, 5, 9 */}
      <header className="relative z-30 border-b border-zinc-800/80 bg-[#15161D] px-3 py-2 sm:px-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          {/* Right Side (RTL): Back + Title */}
          <div className="flex min-w-0 items-center gap-2">
            {rangeMode ? (
              <button
                type="button"
                onClick={() => {
                  setRangeMode(false);
                  setRangeAnchorIdx(null);
                }}
                aria-label="إنهاء تحديد النطاق"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-200 hover:bg-zinc-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                disabled={downloading}
                data-testid="back-to-site-btn"
                aria-label="العودة إلى الموقع"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-zinc-800 disabled:opacity-50"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <h1
              data-testid="gallery-header-title"
              className="truncate text-base font-bold text-white tabular-nums sm:text-lg"
            >
              {rangeMode
                ? `تحديد النطاق: ${selectedImages.length}`
                : `تصفية: ${visibleImages.length} / ${discoveredPool.length}`}
            </h1>
          </div>

          {/* Left Side (RTL): Range Select, Filter Sheet, Overflow Menu */}
          <div className="relative flex shrink-0 items-center gap-1">
            <button
              type="button"
              data-testid="gallery-range-mode-btn"
              aria-pressed={rangeMode}
              aria-label="وضع تحديد النطاق"
              title="وضع تحديد النطاق (اضغط على أول وآخر صورة)"
              onClick={() => {
                setRangeMode((v) => !v);
                setRangeAnchorIdx(null);
              }}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                rangeMode
                  ? 'bg-sky-500/20 text-sky-400'
                  : 'text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <RangeCardsIcon className="h-5 w-5" />
            </button>

            <button
              type="button"
              data-testid="gallery-filter-btn"
              aria-label="فتح خيارات التصفية والترتيب"
              title="تصفية وترتيب"
              onClick={() => {
                setMoreMenuOpen(false);
                setFilterSheetOpen(true);
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="gallery-more-btn"
              aria-expanded={moreMenuOpen}
              aria-label="المزيد من الخيارات"
              onClick={() => {
                setMoreMenuOpen((v) => !v);
                setColumnSubmenuOpen(false);
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              <MoreVertical className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Overflow 3-Dots Dropdown Menu matching Screenshot reference */}
            {moreMenuOpen && (
              <div
                role="menu"
                data-testid="gallery-more-menu"
                className="absolute left-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-zinc-700/70 bg-[#202127] py-2 text-[15px] text-zinc-100 shadow-2xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  data-testid="menu-select-all-btn"
                  onClick={() => {
                    handleToggleSelectAllVisible();
                    setMoreMenuOpen(false);
                  }}
                  className="flex min-h-[48px] w-full items-center gap-4 px-5 text-right transition-colors hover:bg-zinc-700/50"
                >
                  <CheckCheck
                    className="h-5 w-5 shrink-0 text-[#A1A1AA]"
                    aria-hidden="true"
                  />
                  <span className="flex-1 text-right font-medium">
                    {allVisibleSelected ? 'إلغاء تحديد الكل' : 'تحديد الكل'}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  data-testid="menu-range-mode-btn"
                  onClick={() => {
                    setRangeMode((v) => !v);
                    setRangeAnchorIdx(null);
                    setMoreMenuOpen(false);
                  }}
                  className="flex min-h-[48px] w-full items-center gap-4 px-5 text-right transition-colors hover:bg-zinc-700/50"
                >
                  <RangeCardsIcon className="h-5 w-5 shrink-0 text-[#A1A1AA]" />
                  <span className="flex-1 text-right font-medium">
                    وضع تحديد النطاق
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  data-testid="menu-layout-toggle-btn"
                  onClick={() => {
                    setViewLayout((v) => (v === 'grid' ? 'masonry' : 'grid'));
                    setMoreMenuOpen(false);
                  }}
                  className="flex min-h-[48px] w-full items-center gap-4 px-5 text-right transition-colors hover:bg-zinc-700/50"
                >
                  {viewLayout === 'grid' ? (
                    <LayoutPanelLeft
                      className="h-5 w-5 shrink-0 text-[#A1A1AA]"
                      aria-hidden="true"
                    />
                  ) : (
                    <LayoutGrid
                      className="h-5 w-5 shrink-0 text-[#A1A1AA]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex-1 text-right font-medium">
                    {viewLayout === 'grid' ? 'متدرج' : 'شبكة'}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  data-testid="menu-column-size-btn"
                  onClick={() => setColumnSubmenuOpen((v) => !v)}
                  className="flex min-h-[48px] w-full items-center gap-4 px-5 text-right transition-colors hover:bg-zinc-700/50"
                >
                  <Columns3
                    className="h-5 w-5 shrink-0 text-[#A1A1AA]"
                    aria-hidden="true"
                  />
                  <span className="flex-1 text-right font-medium">
                    حجم العمود ({columnCount})
                  </span>
                </button>

                {columnSubmenuOpen && (
                  <div className="flex items-center justify-center gap-1.5 bg-[#17181E] px-3 py-2">
                    {COLUMN_OPTIONS.map((cols) => (
                      <button
                        key={cols}
                        type="button"
                        data-testid={`column-opt-${cols}`}
                        onClick={() => {
                          setColumnCount(cols);
                          setMoreMenuOpen(false);
                        }}
                        className={`h-8 w-9 rounded-lg font-mono text-xs font-bold transition-colors ${
                          columnCount === cols
                            ? 'bg-sky-500 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {cols}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  role="menuitem"
                  data-testid="menu-report-url-btn"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setReportModalOpen(true);
                  }}
                  className="flex min-h-[48px] w-full items-center gap-4 px-5 text-right transition-colors hover:bg-zinc-700/50"
                >
                  <MessageSquareWarning
                    className="h-5 w-5 shrink-0 text-[#A1A1AA]"
                    aria-hidden="true"
                  />
                  <span className="flex-1 text-right font-medium">
                    الإبلاغ عن الرابط
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Sub-status bar: Loaded count + Retry Failed button (Screenshots 3, 4, 5, 9) */}
      <div className="border-b border-zinc-800/70 bg-[#1B1C24] px-4 py-2 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span
            data-testid="gallery-loaded-count"
            className="font-medium text-zinc-400 tabular-nums"
          >
            {isDiscovering && discoveredPool.length === 0
              ? 'جاري البحث العميق عن الصور في الصفحة...'
              : `تم تحميل ${loadedCount} من ${discoveredPool.length} صورة`}
          </span>

          <div className="flex items-center gap-3">
            {rangeMode && (
              <span className="font-semibold text-sky-400">
                {rangeAnchorIdx === null
                  ? 'اضغط على الصورة الأولى في النطاق'
                  : 'اضغط على الصورة الأخيرة لتحديد النطاق'}
              </span>
            )}

            {brokenIds.size > 0 && (
              <button
                type="button"
                data-testid="gallery-retry-failed-btn"
                onClick={handleRetryFailed}
                className="inline-flex items-center gap-1 font-semibold text-purple-300 hover:text-purple-200"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  إعادة محاولة {brokenIds.size} فاشلة
                </span>
              </button>
            )}

            {statusMessage && (
              <p
                role={statusMessage.type === 'error' ? 'alert' : 'status'}
                className={`font-semibold ${
                  statusMessage.type === 'error'
                    ? 'text-rose-400'
                    : 'text-emerald-400'
                }`}
              >
                {statusMessage.text}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Duplicate Removal Quick Toggle Bar (أفضل جودة / أقل جودة) */}
      <div
        data-testid="gallery-dedupe-bar"
        className="border-b border-zinc-800/70 bg-[#16171F] px-3 py-2 sm:px-5"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(filterCriteria.removeDuplicates)}
            data-testid="gallery-dedupe-toggle"
            onClick={() =>
              setFilterCriteria((prev) => ({
                ...prev,
                removeDuplicates: !prev.removeDuplicates,
              }))
            }
            className="flex min-h-[34px] min-w-0 items-center gap-2 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                filterCriteria.removeDuplicates
                  ? 'justify-start bg-sky-500'
                  : 'justify-end bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full shadow-xs transition-colors ${
                  filterCriteria.removeDuplicates ? 'bg-white' : 'bg-zinc-300'
                }`}
              />
            </span>
            <span className="truncate text-xs font-bold text-zinc-100">
              إزالة المتكررة
            </span>
            {duplicateCount > 0 && (
              <span
                data-testid="gallery-dedupe-count"
                className={`shrink-0 text-[11px] font-semibold tabular-nums ${
                  filterCriteria.removeDuplicates ? 'text-sky-400' : 'text-zinc-400'
                }`}
              >
                ({duplicateCount})
              </span>
            )}
          </button>

          <div
            role="group"
            aria-label="اختيار جودة الصور عند إزالة التكرار"
            data-testid="gallery-dedupe-quality-group"
            className={`inline-flex shrink-0 overflow-hidden rounded-xl border border-zinc-700/80 bg-[#121318] transition-opacity ${
              filterCriteria.removeDuplicates ? 'opacity-100' : 'opacity-65'
            }`}
          >
            <button
              type="button"
              data-testid="gallery-dedupe-best"
              aria-pressed={
                Boolean(filterCriteria.removeDuplicates) &&
                (filterCriteria.duplicateQuality ?? 'best') === 'best'
              }
              onClick={() =>
                setFilterCriteria((prev) => ({
                  ...prev,
                  removeDuplicates: true,
                  duplicateQuality: 'best',
                }))
              }
              className={`min-h-[32px] whitespace-nowrap px-2.5 text-[11px] font-bold transition-colors sm:px-3 ${
                filterCriteria.removeDuplicates &&
                (filterCriteria.duplicateQuality ?? 'best') === 'best'
                  ? 'bg-[#0B4F6C] text-white'
                  : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              أفضل جودة
            </button>
            <button
              type="button"
              data-testid="gallery-dedupe-lowest"
              aria-pressed={
                Boolean(filterCriteria.removeDuplicates) &&
                filterCriteria.duplicateQuality === 'lowest'
              }
              onClick={() =>
                setFilterCriteria((prev) => ({
                  ...prev,
                  removeDuplicates: true,
                  duplicateQuality: 'lowest',
                }))
              }
              className={`min-h-[32px] whitespace-nowrap border-r border-zinc-700/80 px-2.5 text-[11px] font-bold transition-colors sm:px-3 ${
                filterCriteria.removeDuplicates &&
                filterCriteria.duplicateQuality === 'lowest'
                  ? 'bg-[#0B4F6C] text-white'
                  : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              أقل جودة
            </button>
          </div>
        </div>
      </div>

      {/* Live ImgBB Upload Indicator inside Gallery/Download Page */}
      {downloading && progress && progress.label?.includes('ImgBB') && (
        <div
          role="status"
          aria-live="polite"
          data-testid="gallery-imgbb-uploading-banner"
          className="border-b border-sky-500/30 bg-[#0D2233] px-3 py-2.5 sm:px-5"
        >
          <div className="mx-auto max-w-6xl space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-sky-200">
              <span className="truncate">
                الصور ترفع الآن على ImgBB... ({progress.done} / {progress.total})
              </span>
              <span className="shrink-0 tabular-nums text-sky-300">
                {progress.total > 0
                  ? `${Math.min(100, Math.round((progress.done / progress.total) * 100))}%`
                  : '0%'}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-300"
                style={{
                  width: `${
                    progress.total > 0
                      ? Math.max(8, Math.min(100, Math.round((progress.done / progress.total) * 100)))
                      : 8
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Scrollable Image Grid / Masonry */}
      <div
        onClick={() => {
          if (moreMenuOpen) setMoreMenuOpen(false);
        }}
        className="relative flex-1 overflow-y-auto px-2.5 pb-24 pt-3 sm:px-5"
      >
        {visibleImages.length === 0 ? (
          isDiscovering ? (
            <div
              data-testid="gallery-discovering-canvas"
              className="flex min-h-[260px] items-center justify-center"
            />
          ) : (
            <div className="mx-auto mt-10 flex max-w-md flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-[#1A1B23] px-6 py-12 text-center">
              <p className="text-sm font-semibold text-zinc-200">
                {discoveredPool.length === 0
                  ? 'لم يتم العثور على صور قابلة للتحميل في هذه الصفحة.'
                  : 'لا توجد صور تطابق خيارات التصفية الحالية.'}
              </p>
              {discoveredPool.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-sky-500 px-4 text-xs font-bold text-zinc-950 hover:bg-sky-400"
                >
                  عرض جميع الصور
                </button>
              )}
            </div>
          )
        ) : (
          (() => {
            const renderImageCard = (img: ExtractedImageItem, index: number) => {
              const isBroken = brokenIds.has(img.id);
              const isSelected = selectedIds.has(img.id);
              const isRangeAnchor = rangeMode && rangeAnchorIdx === index;
              const displaySrc = getDisplaySrc(img);
              const meta = getEffectiveMetadata(img, metaMap);
              const dimText =
                meta.width && meta.height
                  ? `${meta.width} × ${meta.height}`
                  : '...';
              const fmtText = formatTypeLabel(meta.format);
              const sizeText = formatBytesLabel(meta.sizeBytes);
              const origNo = originalNumberMap.get(img.id) ?? index + 1;

              return (
                <div
                  key={img.id}
                  data-testid={`gallery-card-item-${index}`}
                  className={`group relative flex flex-col overflow-hidden rounded-xl transition-all ${
                    isBroken
                      ? 'bg-[#181920] opacity-50'
                      : isRangeAnchor
                        ? 'bg-[#191B23] ring-2 ring-amber-400'
                        : isSelected
                          ? 'bg-[#191B23] ring-2 ring-sky-400'
                          : 'bg-[#171820] hover:bg-[#1E202A]'
                  }`}
                >
                  {/* Card Tap Area -> toggles selection (or range selection) */}
                  <button
                    type="button"
                    data-testid={`select-image-btn-${index}`}
                    aria-pressed={isSelected}
                    disabled={isBroken}
                    onClick={() => toggleImage(img.id, index)}
                    {...bindLongPress({
                      title: img.alt || pageTitle || `صورة ${origNo}`,
                      linkUrl: img.url,
                      imageUrl: img.url,
                      previewImageUrl: img.previewUrl ?? img.url,
                      refererUrl: pageUrl,
                      requiresProxy: Boolean(img.requiresProxyPreview),
                    })}
                    aria-label={
                      isSelected
                        ? `إلغاء تحديد صورة ${origNo}`
                        : `تحديد صورة ${origNo}`
                    }
                    className={`relative w-full overflow-hidden bg-[#101116] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed ${
                      viewLayout === 'grid' ? 'aspect-square' : 'min-h-[72px]'
                    }`}
                  >
                    {isBroken ? (
                      <div className="flex aspect-square w-full flex-col items-center justify-center gap-1 text-zinc-500">
                        <ImageOff className="h-5 w-5" aria-hidden="true" />
                        <span className="text-[11px]">تعذر التحميل</span>
                      </div>
                    ) : (
                      <img
                        src={displaySrc}
                        alt={img.alt || `صورة ${origNo}`}
                        loading={index < 20 ? 'eager' : 'lazy'}
                        referrerPolicy="no-referrer"
                        onLoad={(e) => handleImageLoad(img, e.currentTarget)}
                        onError={() => handleImageError(img.id)}
                        className={`block w-full ${
                          viewLayout === 'grid'
                            ? 'h-full object-cover'
                            : 'h-auto object-cover'
                        } transition-opacity ${
                          isSelected ? 'opacity-100' : 'opacity-90 group-hover:opacity-100'
                        }`}
                      />
                    )}

                    {/* Selected Badge Top-Right */}
                    {isSelected && !isBroken && (
                      <span
                        aria-hidden="true"
                        className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-zinc-950 shadow-md"
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </button>

                  {/* Circular Expand Button Top-Left (Screenshot 5 & 9) */}
                  {!isBroken && (
                    <button
                      type="button"
                      data-testid={`extracted-image-card-${index}`}
                      aria-label={`معاينة صورة ${origNo}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxImageId(img.id);
                      }}
                      className="absolute left-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-700/75 text-white backdrop-blur-xs transition-colors hover:bg-zinc-900"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  {/* Plain Technical Metadata below card (Screenshots 5 & 9: Dim, Type - Size, No. N) */}
                  <div
                    dir="ltr"
                    className="flex flex-col items-center gap-0.5 px-1.5 py-2 text-center font-mono text-[11px] leading-tight text-zinc-200 tabular-nums"
                  >
                    <span className="truncate font-semibold text-white">
                      {dimText}
                    </span>
                    <span className="truncate text-zinc-300">
                      {sizeText ? `${fmtText} - ${sizeText}` : fmtText}
                    </span>
                    <span className="text-[10px] font-semibold text-zinc-400">
                      No. {origNo}
                    </span>
                  </div>
                </div>
              );
            };

            return viewLayout === 'masonry' ? (
              <div
                data-testid="gallery-masonry-grid"
                className="mx-auto flex max-w-7xl items-start gap-2 sm:gap-3"
              >
                {masonryColumns.map((colItems, colIdx) => (
                  <div
                    key={colIdx}
                    data-testid={`gallery-masonry-col-${colIdx}`}
                    className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3"
                  >
                    {colItems.map(({ img, index }) => renderImageCard(img, index))}
                  </div>
                ))}
              </div>
            ) : (
              <div
                data-testid="gallery-uniform-grid"
                className={`mx-auto grid max-w-7xl ${gridColsClass} gap-2 sm:gap-3`}
              >
                {visibleImages.map((img, index) => renderImageCard(img, index))}
              </div>
            );
          })()
        )}

        {/* Circular Deep Scan Progress Indicator matching Screenshot 3 */}
        {probePct !== null && (
          <div
            data-testid="gallery-deep-ring"
            aria-live="polite"
            className="pointer-events-none fixed bottom-20 left-1/2 z-30 -translate-x-1/2"
          >
            <div className="relative flex h-[96px] w-[96px] items-center justify-center">
              <svg
                className="h-[96px] w-[96px] -rotate-90 drop-shadow-[0_6px_18px_rgba(37,99,235,0.45)]"
                viewBox="0 0 96 96"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="deepRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="55%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#1D4ED8" />
                  </linearGradient>
                </defs>
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  fill="none"
                  stroke="#3F3F46"
                  strokeOpacity="0.35"
                  strokeWidth="7.5"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#deepRingGrad)"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset] duration-200 ease-out"
                />
              </svg>
              <div className="absolute inset-[9px] flex flex-col items-center justify-center rounded-full bg-[#D4D4D8] shadow-xl ring-1 ring-white/40">
                <span
                  dir="ltr"
                  data-testid="gallery-deep-ring-pct"
                  className="font-mono text-[17px] font-extrabold leading-none text-[#111827] tabular-nums"
                >
                  % {probePct}
                </span>
                <span className="mt-1 text-[11px] font-bold leading-none text-[#1F2937]">
                  متعمق
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sticky Action Bar */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-[#15161D]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5">
          <button
            type="button"
            data-testid="select-all-btn"
            onClick={handleToggleSelectAllVisible}
            disabled={downloading || selectableImages.length === 0}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-zinc-700 bg-[#20222C] px-3.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
          >
            <CheckCheck className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>{allVisibleSelected ? 'إلغاء الكل' : 'تحديد الكل'}</span>
          </button>

          <button
            type="button"
            data-testid="download-selected-btn"
            disabled={downloading || selectableImages.length === 0}
            onClick={() =>
              openDownloadWorkflow(
                selectedImages.length > 0 ? selectedImages : selectableImages,
              )
            }
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-l from-[#2563EB] to-[#0891B2] px-4 text-sm font-bold text-white shadow-lg transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {downloading && progress
                ? `${progress.label ?? 'جاري التنفيذ'} (${progress.done}/${progress.total})`
                : selectedImages.length > 0
                  ? `خيارات التحميل (${selectedImages.length})`
                  : `تحميل الكل (${selectableImages.length})`}
            </span>
          </button>
        </div>
      </footer>

      {/* 1. Filter Sheet (تصفية) */}
      <GalleryFilterSheet
        open={filterSheetOpen}
        criteria={filterCriteria}
        hiddenAdsCount={hiddenAdsCount}
        duplicateCount={duplicateCount}
        formatCounts={formatCounts}
        urlTokens={urlTokens}
        onChange={setFilterCriteria}
        onReset={handleResetFilters}
        onClose={() => setFilterSheetOpen(false)}
      />

      {/* 2. Download Options Sheet (خيار التحميل / اسم الملف / امتداد الملف) */}
      <DownloadOptionsSheet
        open={downloadOptionsOpen}
        targetCount={downloadTargets.length}
        sampleImage={downloadTargets[0] ?? visibleImages[0] ?? null}
        pageUrl={pageUrl}
        pageTitle={pageTitle}
        priority={priorityMode}
        filenameMode={filenameMode}
        customConfig={customFilenameConfig}
        templatePattern={templatePattern}
        outputFormat={outputFormat}
        onChangePriority={setPriorityMode}
        onChangeFilenameMode={setFilenameMode}
        onChangeCustomConfig={setCustomFilenameConfig}
        onChangeTemplatePattern={setTemplatePattern}
        onChangeOutputFormat={setOutputFormat}
        onProceedToFolder={() => {
          setDownloadOptionsOpen(false);
          setSaveFolderOpen(true);
        }}
        onDownloadZipNow={() => void executeDownloadPipeline('ZipArchive')}
        onUploadToImgbb={() => requestUploadToImgbb(downloadTargets)}
        onClose={() => setDownloadOptionsOpen(false)}
      />

      {/* 3. Save Folder Sheet (مجلد الحفظ) */}
      <SaveFolderSheet
        open={saveFolderOpen}
        targetCount={downloadTargets.length}
        selectedFolder={selectedFolder}
        customFolderName={customFolderName}
        incognitoSave={incognitoSave}
        onSelectFolder={setSelectedFolder}
        onChangeCustomFolderName={setCustomFolderName}
        onToggleIncognitoSave={() => setIncognitoSave((v) => !v)}
        onExecuteDownload={() => void executeDownloadPipeline()}
        onUploadToImgbb={() => requestUploadToImgbb(downloadTargets)}
        onClose={() => setSaveFolderOpen(false)}
      />

      {/* 4. Report URL Modal */}
      <ReportUrlModal
        open={reportModalOpen}
        pageUrl={pageUrl}
        totalCount={discoveredPool.length}
        visibleCount={visibleImages.length}
        failedCount={brokenIds.size}
        onClose={() => setReportModalOpen(false)}
      />

      {/* Lightbox Modal Preview */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt || 'معاينة الصورة'}
          data-testid="image-lightbox-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxImageId(null);
            }
          }}
          className="fixed inset-0 z-60 flex flex-col bg-zinc-950/95 p-3 sm:p-6"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 pb-3 text-white">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {lightboxImage.alt || 'معاينة الصورة'}
              </p>
              {(() => {
                const meta = getEffectiveMetadata(lightboxImage, metaMap);
                const parts = [
                  `${lightboxIndex + 1} / ${visibleImages.length}`,
                  formatTypeLabel(meta.format),
                  meta.width && meta.height
                    ? `${meta.width}×${meta.height}`
                    : null,
                  formatBytesLabel(meta.sizeBytes),
                ].filter(Boolean);
                return (
                  <p
                    dir="ltr"
                    className="mt-0.5 inline-block font-mono text-xs text-zinc-300 tabular-nums"
                  >
                    {parts.join(' · ')}
                  </p>
                );
              })()}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="lightbox-toggle-select-btn"
                onClick={() => toggleImage(lightboxImage.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors ${
                  selectedIds.has(lightboxImage.id)
                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
                    : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>
                  {selectedIds.has(lightboxImage.id)
                    ? 'محددة للتحميل'
                    : 'تحديد للتحميل'}
                </span>
              </button>

              {onUploadToImgbb && (
                <button
                  type="button"
                  data-testid="lightbox-upload-imgbb-btn"
                  onClick={() =>
                    onUploadToImgbb(
                      lightboxImage.url,
                      lightboxImage.alt?.trim() || undefined,
                    )
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>رفع إلى ImgBB</span>
                </button>
              )}

              <button
                type="button"
                data-testid="lightbox-download-single-btn"
                disabled={downloading}
                onClick={() => openDownloadWorkflow([lightboxImage])}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>تحميل / حفظ الصورة</span>
              </button>

              <button
                type="button"
                data-testid="lightbox-close-btn"
                aria-label="إغلاق المعاينة"
                onClick={() => setLightboxImageId(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center">
            {visibleImages.length > 1 && (
              <button
                type="button"
                data-testid="lightbox-prev-btn"
                aria-label="الصورة السابقة"
                onClick={() => {
                  const prevIdx =
                    (lightboxIndex - 1 + visibleImages.length) %
                    visibleImages.length;
                  setLightboxImageId(visibleImages[prevIdx].id);
                }}
                className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-zinc-900/75 text-white hover:bg-zinc-800"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <img
              src={getDisplaySrc(lightboxImage, true)}
              alt={lightboxImage.alt || 'معاينة الصورة'}
              referrerPolicy="no-referrer"
              onLoad={(e) => handleImageLoad(lightboxImage, e.currentTarget)}
              className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
            />

            {visibleImages.length > 1 && (
              <button
                type="button"
                data-testid="lightbox-next-btn"
                aria-label="الصورة التالية"
                onClick={() => {
                  const nextIdx = (lightboxIndex + 1) % visibleImages.length;
                  setLightboxImageId(visibleImages[nextIdx].id);
                }}
                className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-zinc-900/75 text-white hover:bg-zinc-800"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Batch ImgBB Upload Setup Modal (Album & Title Prefix) */}
      {batchImgbbSetupTargets && batchImgbbSetupTargets.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="إعداد الرفع الجماعي إلى ImgBB"
          data-testid="imgbb-batch-setup-modal"
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-zinc-700 bg-[#1B1C24] text-zinc-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  رفع {batchImgbbSetupTargets.length} صور إلى ImgBB
                </h2>
                <p className="text-xs text-zinc-400">
                  تُرفع الصور أولاً وينتظر انتهاء المؤشر، ثم يُنشأ الألبوم للصور الجديدة فقط عبر إجراءات
                </p>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setBatchImgbbSetupTargets(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700 bg-[#23252F] text-zinc-200 hover:bg-zinc-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3.5 p-5">
              <div>
                <label
                  htmlFor="batch-imgbb-title-prefix"
                  className="mb-1 block text-xs font-semibold text-zinc-300"
                >
                  بادئة عنوان الصور (اختياري)
                </label>
                <input
                  id="batch-imgbb-title-prefix"
                  data-testid="batch-imgbb-title-prefix"
                  type="text"
                  maxLength={90}
                  value={batchImgbbTitlePrefix}
                  onChange={(e) => setBatchImgbbTitlePrefix(e.target.value)}
                  placeholder="مثال: خلفيات أنمي (يُضاف رقم تلقائياً)"
                  className="h-10 w-full rounded-xl border border-zinc-700 bg-[#121318] px-3 text-xs text-white focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="batch-imgbb-album-select"
                    className="text-xs font-semibold text-zinc-300"
                  >
                    حفظ داخل ألبوم
                  </label>
                  <button
                    type="button"
                    data-testid="batch-imgbb-new-album-btn"
                    onClick={() => setBatchQuickAlbumOpen((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/20"
                  >
                    <FolderPlus className="h-3 w-3" aria-hidden="true" />
                    <span>+ إنشاء ألبوم ImgBB جديد</span>
                  </button>
                </div>

                <select
                  id="batch-imgbb-album-select"
                  data-testid="batch-imgbb-album-select"
                  value={batchImgbbAlbumId}
                  onChange={(e) => setBatchImgbbAlbumId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-zinc-700 bg-[#121318] px-3 text-xs text-white focus:border-sky-500 focus:outline-none"
                >
                  <option value="">بدون ألبوم</option>
                  {batchImgbbAlbums.map((alb) => (
                    <option key={alb.id} value={alb.id}>
                      {alb.title}
                    </option>
                  ))}
                </select>

                {batchQuickAlbumOpen && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      data-testid="batch-imgbb-new-album-input"
                      value={batchQuickAlbumTitle}
                      maxLength={100}
                      onChange={(e) => setBatchQuickAlbumTitle(e.target.value)}
                      placeholder="اسم الألبوم الجديد..."
                      aria-label="اسم الألبوم الجديد"
                      className="h-9 flex-1 rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      data-testid="batch-imgbb-create-album-submit-btn"
                      onClick={handleBatchCreateQuickAlbum}
                      className="inline-flex h-9 items-center gap-1 rounded-lg bg-sky-500 px-3 text-xs font-bold text-zinc-950 hover:bg-sky-400"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إنشاء</span>
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="batch-imgbb-exp"
                  className="mb-1 block text-xs font-semibold text-zinc-300"
                >
                  الحذف التلقائي
                </label>
                <select
                  id="batch-imgbb-exp"
                  value={batchImgbbExpiration}
                  onChange={(e) => setBatchImgbbExpiration(e.target.value)}
                  className="h-10 w-full rounded-xl border border-zinc-700 bg-[#121318] px-3 text-xs text-white focus:border-sky-500 focus:outline-none"
                >
                  <option value="">بدون حذف تلقائي</option>
                  <option value="600">10 دقائق</option>
                  <option value="3600">ساعة واحدة</option>
                  <option value="86400">يوم واحد</option>
                  <option value="604800">أسبوع واحد</option>
                  <option value="2592000">شهر واحد</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-zinc-800 px-5 py-3.5">
              <button
                type="button"
                data-testid="confirm-batch-imgbb-upload-btn"
                onClick={() =>
                  void executeUploadToImgbb(
                    batchImgbbSetupTargets,
                    batchImgbbAlbumId,
                    batchImgbbTitlePrefix,
                  )
                }
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 text-xs font-bold text-zinc-950 hover:bg-sky-400"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>بدء الرفع إلى ImgBB</span>
              </button>
              <button
                type="button"
                onClick={() => setBatchImgbbSetupTargets(null)}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-zinc-700 bg-[#23252F] px-4 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch ImgBB Upload Results Modal */}
      {batchImgbbResults && batchImgbbResults.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="نتائج الرفع إلى ImgBB"
          data-testid="imgbb-batch-results"
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-[#1B1C24] text-zinc-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  تم الرفع إلى ImgBB ({batchImgbbResults.length})
                </h2>
                <p className="text-xs text-zinc-400">
                  يمكنك تعديل العناوين أو نقل الصور بين الألبومات مباشرة من هنا
                </p>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setBatchImgbbResults(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700 bg-[#23252F] text-zinc-200 hover:bg-zinc-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {batchImgbbResults.map((item) => {
                const key = item.id || item.url;
                const isEditing = editingBatchKey === key;
                return (
                  <div
                    key={item.url}
                    className="flex flex-col gap-2.5 rounded-xl border border-zinc-800 bg-[#121318] p-3 sm:flex-row sm:items-center"
                  >
                    <img
                      src={item.thumbUrl || item.displayUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingBatchTitle}
                            maxLength={120}
                            onChange={(e) => setEditingBatchTitle(e.target.value)}
                            aria-label={`تعديل عنوان ${item.title}`}
                            className="h-8 flex-1 rounded-lg border border-sky-500 bg-[#1B1C24] px-2 text-xs text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleRenameBatchResult(key)}
                            className="inline-flex h-8 items-center rounded-lg bg-emerald-500 px-2.5 text-[11px] font-bold text-zinc-950"
                          >
                            حفظ
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingBatchKey(null)}
                            className="inline-flex h-8 items-center rounded-lg border border-zinc-700 px-2 text-[11px] text-zinc-300"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <p className="min-w-0 flex-1 truncate text-xs font-bold text-white">
                            {item.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBatchKey(key);
                              setEditingBatchTitle(item.title);
                            }}
                            className="inline-flex h-7 shrink-0 items-center gap-1 rounded border border-zinc-700 bg-[#23252F] px-2 text-[11px] text-zinc-200 hover:bg-zinc-700"
                          >
                            <Edit3 className="h-3 w-3" aria-hidden="true" />
                            <span>تعديل</span>
                          </button>
                        </div>
                      )}
                      <p dir="ltr" className="truncate font-mono text-[11px] text-sky-400">
                        {item.url}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 sm:shrink-0">
                      <select
                        aria-label={`ألبوم ${item.title}`}
                        value={item.albumId ?? ''}
                        onChange={(e) =>
                          handleMoveBatchResultAlbum(key, e.target.value)
                        }
                        className="h-8 rounded-lg border border-zinc-700 bg-[#23252F] px-2 text-[11px] text-zinc-200 focus:border-sky-500 focus:outline-none"
                      >
                        <option value="">بدون ألبوم</option>
                        {batchImgbbAlbums.map((alb) => (
                          <option key={alb.id} value={alb.id}>
                            {alb.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleCopyBatchText(item.url, item.url)}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-zinc-700 bg-[#23252F] px-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                      >
                        {copiedBatchKey === item.url ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{copiedBatchKey === item.url ? 'تم' : 'نسخ'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 px-5 py-3">
              <select
                aria-label="صيغة نسخ روابط النتائج"
                value={batchExportFormat}
                onChange={(e) =>
                  setBatchExportFormat(e.target.value as ImgbbLinkExportFormat)
                }
                className="h-10 rounded-xl border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-200 focus:border-sky-500 focus:outline-none"
              >
                <option value="direct">روابط مباشرة</option>
                <option value="viewer">صفحات العرض</option>
                <option value="html">كود HTML</option>
                <option value="bbcode">BBCode</option>
                <option value="markdown">Markdown</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  void handleCopyBatchText(
                    formatAlbumLinksForExport(
                      batchImgbbResults,
                      batchExportFormat,
                    ),
                    'all-urls',
                  )
                }
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 text-xs font-bold text-zinc-950 hover:bg-sky-400"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>
                  {copiedBatchKey === 'all-urls'
                    ? 'تم نسخ جميع الروابط'
                    : 'نسخ الكل بالصيغة المختارة'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setBatchImgbbResults(null)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-zinc-700 bg-[#23252F] px-4 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
