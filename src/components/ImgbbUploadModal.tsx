import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  EyeOff,
  FolderOpen,
  FolderPlus,
  Globe,
  ImagePlus,
  Images,
  Link2,
  Loader2,
  Lock,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  createImgbbAlbum,
  createImgbbBatchQueue,
  deleteImgbbAlbum,
  findDuplicateImgbbUpload,
  findExistingImgbbAlbumForFolder,
  formatAlbumLinksForExport,
  loadImgbbAlbumsFromStorage,
  moveImgbbImageToAlbum,
  removeImgbbImage,
  renameImgbbImageTitle,
  resetFailedBatchItems,
  saveImgbbAlbumsToStorage,
  summarizeImgbbBatchProgress,
  updateImgbbAlbum,
  updateImgbbBatchItem,
  type ImgbbAlbum,
  type ImgbbAlbumPrivacy,
  type ImgbbBatchItem,
  type ImgbbBatchSourceImage,
  type ImgbbLinkExportFormat,
  type ImgbbUploadResult,
} from '../utils/imgbbClient';
import {
  loadImgbbHistoryFromStorage,
  saveImgbbHistoryToStorage,
} from '../utils/appSettings';
import { ImgbbBatchUploadPanel } from './ImgbbBatchUploadPanel';
import {
  formatEnglishTagsForImgbbDescription,
  sanitizeEnglishVisionTags,
  selectRepresentativeImageUrls,
} from '../utils/aiImageTags';
import {
  humanClickElement,
  humanSelectElement,
  scheduleHideHumanCursor,
} from '../utils/aiHumanActor';

export interface ImgbbFolderBatchConfig {
  folderTitle: string;
  albumId: string;
  images: ImgbbBatchSourceImage[];
  referer?: string;
  autoStart?: boolean;
}

export type ImgbbBatchSummary = ReturnType<typeof summarizeImgbbBatchProgress>;

interface ImgbbUploadModalProps {
  initialImageUrl?: string;
  initialTitle?: string;
  initialReferer?: string;
  initialTab?: 'upload' | 'albums';
  initialAlbumId?: string;
  initialAlbumNotice?: string;
  batchUpload?: ImgbbFolderBatchConfig;
  imgbbProfileUrl?: string;
  onBrowseImgbb?: (targetUrl?: string) => void;
  onBatchComplete?: (summary: ImgbbBatchSummary, albumId: string) => void;
  onClose: () => void;
}

const EXPIRATION_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'بدون حذف تلقائي' },
  { value: '600', label: '10 دقائق (600 ثانية)' },
  { value: '3600', label: 'ساعة واحدة' },
  { value: '86400', label: 'يوم واحد (24 ساعة)' },
  { value: '604800', label: 'أسبوع واحد' },
  { value: '2592000', label: 'شهر واحد' },
  { value: '15552000', label: '6 أشهر (الحد الأقصى)' },
];

const PRIVACY_LABELS: Record<ImgbbAlbumPrivacy, string> = {
  public: 'عام',
  private: 'خاص',
  hidden: 'غير مدرج',
};

const EXPORT_FORMAT_OPTIONS: { value: ImgbbLinkExportFormat; label: string }[] = [
  { value: 'direct', label: 'روابط مباشرة' },
  { value: 'viewer', label: 'صفحات العرض' },
  { value: 'html', label: 'كود HTML' },
  { value: 'bbcode', label: 'BBCode' },
  { value: 'markdown', label: 'Markdown' },
];

export const ImgbbUploadModal: React.FC<ImgbbUploadModalProps> = ({
  initialImageUrl = '',
  initialTitle = '',
  initialReferer,
  initialTab,
  initialAlbumId,
  initialAlbumNotice,
  batchUpload,
  imgbbProfileUrl,
  onBrowseImgbb,
  onBatchComplete,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'albums'>(
    initialTab ?? (batchUpload ? 'albums' : 'upload'),
  );
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);

  // Upload form state
  const [sourceMode, setSourceMode] = useState<'file' | 'url'>(
    initialImageUrl ? 'url' : 'file',
  );
  const [imageUrlInput, setImageUrlInput] = useState(initialImageUrl);
  const [imageName, setImageName] = useState(initialTitle);
  const [targetAlbumId, setTargetAlbumId] = useState<string>(
    initialAlbumId ?? batchUpload?.albumId ?? '',
  );
  const [expiration, setExpiration] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedFileDataUrl, setSelectedFileDataUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<ImgbbUploadResult | null>(
    null,
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick inline album creation inside upload tab
  const [quickAlbumOpen, setQuickAlbumOpen] = useState(false);
  const [quickAlbumTitle, setQuickAlbumTitle] = useState('');

  // Persisted albums & history
  const [albums, setAlbums] = useState<ImgbbAlbum[]>(() =>
    loadImgbbAlbumsFromStorage(),
  );
  const [history, setHistory] = useState<ImgbbUploadResult[]>(() =>
    loadImgbbHistoryFromStorage(),
  );
  const historyRef = useRef(history);
  historyRef.current = history;

  // Batch folder-to-ImgBB queue state (skips images already uploaded to ImgBB)
  const [batchQueue, setBatchQueue] = useState<ImgbbBatchItem[]>(() =>
    batchUpload
      ? createImgbbBatchQueue(
          batchUpload.folderTitle,
          batchUpload.images,
          loadImgbbHistoryFromStorage(),
        )
      : [],
  );
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchConfigWarning, setBatchConfigWarning] = useState<string | null>(
    null,
  );
  const batchCancelRef = useRef(false);
  const batchAutoStartedRef = useRef(false);
  const batchCompletedNotifiedRef = useRef(false);

  // Albums tab state
  const [selectedAlbumFilter, setSelectedAlbumFilter] = useState<string>(
    initialAlbumId || batchUpload?.albumId || 'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [exportFormat, setExportFormat] =
    useState<ImgbbLinkExportFormat>('direct');
  const [albumNotice, setAlbumNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(
    initialAlbumNotice
      ? { type: 'success', text: initialAlbumNotice }
      : null,
  );

  // Create Album Form state
  const [createAlbumOpen, setCreateAlbumOpen] = useState<boolean>(
    () =>
      !initialAlbumId &&
      !batchUpload &&
      loadImgbbAlbumsFromStorage().length === 0,
  );
  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const [newAlbumDesc, setNewAlbumDesc] = useState('');
  const [newAlbumPrivacy, setNewAlbumPrivacy] =
    useState<ImgbbAlbumPrivacy>('public');
  const [newAlbumUrl, setNewAlbumUrl] = useState('');

  // Edit Album inline state
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [editAlbumTitle, setEditAlbumTitle] = useState('');
  const [editAlbumDesc, setEditAlbumDesc] = useState('');
  const [editAlbumPrivacy, setEditAlbumPrivacy] =
    useState<ImgbbAlbumPrivacy>('public');
  const [editAlbumUrl, setEditAlbumUrl] = useState('');

  // Inline Edit Image Title state
  const [editingImageKey, setEditingImageKey] = useState<string | null>(null);
  const [editImageTitleDraft, setEditImageTitleDraft] = useState('');

  const persistHistory = useCallback((next: ImgbbUploadResult[]) => {
    historyRef.current = next;
    setHistory(next);
    saveImgbbHistoryToStorage(next);
  }, []);

  const persistAlbums = useCallback((next: ImgbbAlbum[]) => {
    setAlbums(next);
    saveImgbbAlbumsToStorage(next);
  }, []);

  useEffect(() => {
    if (initialAlbumNotice) {
      setAlbumNotice({ type: 'success', text: initialAlbumNotice });
      setAlbums(loadImgbbAlbumsFromStorage());
    }
  }, [initialAlbumNotice]);

  useEffect(() => {
    let active = true;
    fetch('/api/imgbb/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active && typeof data?.configured === 'boolean') {
          setServerConfigured(data.configured);
        }
      })
      .catch(() => {
        // Ignore transient status fetch failure
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      batchCancelRef.current = true;
    };
  }, []);

  const runBatchUpload = useCallback(
    async (startingQueue: ImgbbBatchItem[]) => {
      if (!batchUpload || startingQueue.length === 0) return;
      const pendingItems = startingQueue.filter((i) => i.status === 'pending');
      if (pendingItems.length === 0) {
        const preSummary = summarizeImgbbBatchProgress(startingQueue);
        if (preSummary.skipped > 0) {
          const panelEl = document.querySelector('[data-testid="imgbb-batch-upload-panel"]');
          if (panelEl) {
            void humanSelectElement(panelEl, {
              label: `تم فحص ${preSummary.skipped} صورة — مرفوعة مسبقاً`,
              moveDurationMs: 200,
              holdMs: 140,
              scrollIntoView: false,
              hideAfterMs: 700,
            });
          }
          setAlbumNotice({
            type: 'success',
            text: `جميع صور المجلد (${preSummary.skipped} صورة) مرفوعة مسبقاً على ImgBB — تم منع التكرار تلقائياً.`,
          });
        }
        if (onBatchComplete && !batchCompletedNotifiedRef.current && !batchCancelRef.current) {
          batchCompletedNotifiedRef.current = true;
          onBatchComplete(preSummary, batchUpload.albumId);
        }
        return;
      }

      batchCancelRef.current = false;
      setBatchRunning(true);
      setBatchConfigWarning(null);
      let workingQueue = startingQueue;

      // Visually verify & select the target ImgBB album chip like a human before uploading
      if (batchUpload.albumId) {
        const albumChip = document.querySelector(
          `[data-testid="album-chip-${batchUpload.albumId}"]`,
        );
        if (albumChip) {
          await humanSelectElement(albumChip, {
            label: 'تحديد ألبوم ImgBB المستهدف...',
            moveDurationMs: 200,
            holdMs: 120,
            scrollIntoView: false,
            isCancelled: () => batchCancelRef.current,
          });
        }
      }

      for (const item of pendingItems) {
        if (batchCancelRef.current) break;

        // Re-check live history right before upload to guard against concurrent duplicates
        const alreadySaved = findDuplicateImgbbUpload(
          historyRef.current,
          item.sourceUrl,
        );
        if (alreadySaved) {
          const itemCard = document.querySelector(
            `[data-testid="imgbb-batch-item-${item.id}"]`,
          );
          if (itemCard) {
            await humanSelectElement(itemCard, {
              label: 'تخطي صورة مرفوعة مسبقاً',
              moveDurationMs: 130,
              holdMs: 90,
              scrollIntoView: false,
              isCancelled: () => batchCancelRef.current,
            });
          }
          const linkedExisting =
            batchUpload.albumId && !alreadySaved.albumId
              ? { ...alreadySaved, albumId: batchUpload.albumId }
              : alreadySaved;
          if (linkedExisting !== alreadySaved) {
            persistHistory(
              historyRef.current.map((h) =>
                h.url === alreadySaved.url ? linkedExisting : h,
              ),
            );
          }
          workingQueue = updateImgbbBatchItem(workingQueue, item.id, {
            status: 'skipped',
            result: linkedExisting,
            skippedReason: 'مرفوعة مسبقاً على ImgBB',
            error: undefined,
          });
          setBatchQueue(workingQueue);
          continue;
        }

        const itemCard = document.querySelector(
          `[data-testid="imgbb-batch-item-${item.id}"]`,
        );
        if (itemCard) {
          await humanClickElement(itemCard, {
            label: 'اختيار ورفع الصورة إلى ImgBB...',
            moveDurationMs: 150,
            pressDurationMs: 95,
            dispatchClick: false,
            scrollIntoView: false,
            isCancelled: () => batchCancelRef.current,
          });
        }
        if (batchCancelRef.current) break;

        workingQueue = updateImgbbBatchItem(workingQueue, item.id, {
          status: 'uploading',
          error: undefined,
        });
        setBatchQueue(workingQueue);

        try {
          const res = await fetch('/api/imgbb/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              imageUrl: item.sourceUrl,
              referer: batchUpload.referer || initialReferer,
              name: item.title,
              title: item.title,
              albumId: batchUpload.albumId,
            }),
          });

          const data = (await res.json().catch(() => null)) as
            | { result?: ImgbbUploadResult; error?: string }
            | null;

          if (res.status === 503) {
            const msg =
              data?.error ||
              'مفتاح IMGBB_API_KEY غير مُعد في الخادم. يمكنك إضافته لتفعيل الرفع التلقائي أو الرفع مباشرة من حسابك في ImgBB.';
            workingQueue = updateImgbbBatchItem(workingQueue, item.id, {
              status: 'failed',
              error: 'يتطلب مفتاح الخادم (Secrets)',
            });
            setBatchQueue(workingQueue);
            setBatchConfigWarning(msg);
            break;
          }

          if (!res.ok || !data?.result) {
            throw new Error(data?.error ?? 'تعذر رفع الصورة إلى ImgBB.');
          }

          const uploadedItem: ImgbbUploadResult = {
            ...data.result,
            albumId: batchUpload.albumId || data.result.albumId,
            sourceUrl: item.sourceUrl,
          };

          const nextHistory = [
            uploadedItem,
            ...historyRef.current.filter((h) => h.url !== uploadedItem.url),
          ];
          persistHistory(nextHistory);

          workingQueue = updateImgbbBatchItem(workingQueue, item.id, {
            status: 'uploaded',
            result: uploadedItem,
            error: undefined,
          });
          setBatchQueue(workingQueue);
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'تعذر رفع الصورة إلى ImgBB.';
          workingQueue = updateImgbbBatchItem(workingQueue, item.id, {
            status: 'failed',
            error: msg,
          });
          setBatchQueue(workingQueue);
        }
      }

      setBatchRunning(false);
      scheduleHideHumanCursor(650);
      const finalSummary = summarizeImgbbBatchProgress(workingQueue);
      if (finalSummary.uploaded > 0 || finalSummary.skipped > 0) {
        setAlbumNotice({
          type: finalSummary.failed === 0 ? 'success' : 'error',
          text:
            finalSummary.failed === 0
              ? finalSummary.skipped > 0 && finalSummary.uploaded === 0
                ? `جميع صور المجلد (${finalSummary.skipped} صورة) مرفوعة مسبقاً — تم منع التكرار تلقائياً.`
                : finalSummary.skipped > 0
                  ? `تم رفع ${finalSummary.uploaded} صورة جديدة وتخطي ${finalSummary.skipped} مرفوعة مسبقاً!`
                  : `تم رفع جميع صور المجلد (${finalSummary.uploaded} صورة) بنجاح داخل الألبوم!`
              : `تم رفع ${finalSummary.uploaded} · تخطي ${finalSummary.skipped} مكرر · فشل ${finalSummary.failed} — يمكنك إعادة المحاولة.`,
        });
      }
      if (
        onBatchComplete &&
        !batchCancelRef.current &&
        !batchCompletedNotifiedRef.current
      ) {
        batchCompletedNotifiedRef.current = true;
        onBatchComplete(finalSummary, batchUpload.albumId);
      }
    },
    [batchUpload, initialReferer, onBatchComplete, persistHistory],
  );

  useEffect(() => {
    if (
      batchUpload?.autoStart &&
      batchQueue.length > 0 &&
      !batchAutoStartedRef.current
    ) {
      batchAutoStartedRef.current = true;
      void (async () => {
        await new Promise((r) => window.setTimeout(r, 150));
        if (batchCancelRef.current) return;
        const startBtn =
          document.querySelector('[data-testid="imgbb-batch-start-btn"]') ??
          document.querySelector('[data-testid="imgbb-batch-upload-panel"]');
        if (startBtn) {
          await humanClickElement(startBtn, {
            label: 'نقر بدء الرفع التلقائي لـ ImgBB',
            moveDurationMs: 210,
            pressDurationMs: 120,
            dispatchClick: false,
            scrollIntoView: false,
            isCancelled: () => batchCancelRef.current,
          });
        }
        if (!batchCancelRef.current) {
          await runBatchUpload(batchQueue);
        }
      })();
    }
  }, [batchUpload, batchQueue, runBatchUpload]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !uploading && !batchRunning) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, uploading, batchRunning]);

  const getItemKey = (item: ImgbbUploadResult) => item.id || item.url;

  const albumCounts = useMemo(() => {
    const map: Record<string, number> = {};
    let ungrouped = 0;
    for (const item of history) {
      if (item.albumId) {
        map[item.albumId] = (map[item.albumId] ?? 0) + 1;
      } else {
        ungrouped += 1;
      }
    }
    return { map, ungrouped };
  }, [history]);

  const activeAlbum = useMemo(
    () =>
      selectedAlbumFilter !== 'all' && selectedAlbumFilter !== 'ungrouped'
        ? albums.find((a) => a.id === selectedAlbumFilter) ?? null
        : null,
    [albums, selectedAlbumFilter],
  );

  const batchTargetAlbum = useMemo(
    () =>
      batchUpload?.albumId
        ? albums.find((a) => a.id === batchUpload.albumId) ?? null
        : null,
    [albums, batchUpload],
  );

  const filteredImages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      if (selectedAlbumFilter === 'ungrouped' && item.albumId) return false;
      if (
        selectedAlbumFilter !== 'all' &&
        selectedAlbumFilter !== 'ungrouped' &&
        item.albumId !== selectedAlbumFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      );
    });
  }, [history, selectedAlbumFilter, searchQuery]);

  const handleCopy = async (value: string, key: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setSelectedFileName(file.name);
    if (!imageName.trim()) {
      setImageName(file.name.replace(/\.[^.]+$/, ''));
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedFileDataUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setErrorMsg('تعذر قراءة الملف المختار.');
    };
    reader.readAsDataURL(file);
  };

  const handleQuickCreateAlbum = () => {
    setErrorMsg(null);
    try {
      const { album, albums: nextAlbums } = createImgbbAlbum(albums, {
        title: quickAlbumTitle,
      });
      persistAlbums(nextAlbums);
      setTargetAlbumId(album.id);
      setQuickAlbumTitle('');
      setQuickAlbumOpen(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تعذر إنشاء الألبوم.',
      );
    }
  };

  const autoFillEnglishTagsForAlbum = useCallback(
    async (albumId: string, albumTitle: string) => {
      const candidatePool = [
        ...(batchUpload?.images.map((i) => i.previewUrl ?? i.url) ?? []),
        ...(initialImageUrl ? [initialImageUrl] : []),
        ...historyRef.current.slice(0, 6).map((h) => h.thumbUrl ?? h.url),
      ];
      const sampled = selectRepresentativeImageUrls(candidatePool, 4);
      if (sampled.length === 0) return;

      try {
        const res = await fetch('/api/ai/generate-image-tags', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageUrls: sampled,
            referer: batchUpload?.referer || initialReferer,
            folderTitle: albumTitle,
            maxTags: 16,
          }),
        });
        const data = (await res.json().catch(() => null)) as { tags?: unknown } | null;
        if (!res.ok || !data) return;
        const englishTags = sanitizeEnglishVisionTags(data.tags, 18);
        if (englishTags.length === 0) return;
        const commaDesc = englishTags.join(', ');
        const latest = loadImgbbAlbumsFromStorage();
        const updated = updateImgbbAlbum(latest, albumId, { description: commaDesc });
        persistAlbums(updated);
        setAlbumNotice({
          type: 'success',
          text: `تم توليد ${englishTags.length} وسماً إنجليزياً تلقائياً لألبوم "${albumTitle}": ${commaDesc}`,
        });
      } catch {
        // Keep English fallback description if AI tagging is unavailable
      }
    },
    [batchUpload?.images, batchUpload?.referer, initialImageUrl, initialReferer, persistAlbums],
  );

  const handleCreateAlbumSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAlbumNotice(null);
    try {
      const resolvedDesc =
        newAlbumDesc.trim() ||
        formatEnglishTagsForImgbbDescription([], newAlbumTitle, 18);
      const needsAutoEnglishTags =
        newAlbumDesc.trim().length === 0 ||
        sanitizeEnglishVisionTags(newAlbumDesc, 18).length === 0;

      const existing = findExistingImgbbAlbumForFolder(albums, {
        title: newAlbumTitle,
      });
      if (existing) {
        const updated = updateImgbbAlbum(albums, existing.id, {
          description: resolvedDesc || existing.description,
          privacy: newAlbumPrivacy,
          imgbbAlbumUrl: newAlbumUrl.trim() || existing.imgbbAlbumUrl,
        });
        persistAlbums(updated);
        setNewAlbumTitle('');
        setNewAlbumDesc('');
        setNewAlbumPrivacy('public');
        setNewAlbumUrl('');
        setCreateAlbumOpen(false);
        setSelectedAlbumFilter(existing.id);
        setAlbumNotice({
          type: 'success',
          text: `الألبوم "${existing.title}" موجود مسبقاً — تم فتحه وتحديث بياناته لتجنب التكرار.`,
        });
        if (needsAutoEnglishTags) {
          void autoFillEnglishTagsForAlbum(existing.id, existing.title);
        }
        return;
      }

      const { album, albums: nextAlbums } = createImgbbAlbum(albums, {
        title: newAlbumTitle,
        description: resolvedDesc,
        privacy: newAlbumPrivacy,
        imgbbAlbumUrl: newAlbumUrl,
      });
      persistAlbums(nextAlbums);
      setNewAlbumTitle('');
      setNewAlbumDesc('');
      setNewAlbumPrivacy('public');
      setNewAlbumUrl('');
      setCreateAlbumOpen(false);
      setSelectedAlbumFilter(album.id);
      setAlbumNotice({
        type: 'success',
        text: needsAutoEnglishTags
          ? `تم إنشاء ألبوم "${album.title}" — جاري توليد الوسوم الإنجليزية تلقائياً في الوصف...`
          : `تم إنشاء ألبوم "${album.title}" بنجاح.`,
      });
      if (needsAutoEnglishTags) {
        void autoFillEnglishTagsForAlbum(album.id, album.title);
      }
    } catch (err) {
      setAlbumNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر إنشاء الألبوم.',
      });
    }
  };

  const startEditingAlbum = (album: ImgbbAlbum) => {
    setAlbumNotice(null);
    setEditingAlbumId(album.id);
    setEditAlbumTitle(album.title);
    setEditAlbumDesc(album.description ?? '');
    setEditAlbumPrivacy(album.privacy);
    setEditAlbumUrl(album.imgbbAlbumUrl ?? '');
  };

  const handleSaveAlbumEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlbumId) return;
    setAlbumNotice(null);
    try {
      const next = updateImgbbAlbum(albums, editingAlbumId, {
        title: editAlbumTitle,
        description: editAlbumDesc,
        privacy: editAlbumPrivacy,
        imgbbAlbumUrl: editAlbumUrl,
      });
      persistAlbums(next);
      setEditingAlbumId(null);
      setAlbumNotice({
        type: 'success',
        text: 'تم تحديث عنوان وبيانات الألبوم بنجاح.',
      });
    } catch (err) {
      setAlbumNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر تعديل الألبوم.',
      });
    }
  };

  const handleDeleteAlbum = (album: ImgbbAlbum) => {
    const res = deleteImgbbAlbum(albums, history, album.id);
    persistAlbums(res.albums);
    persistHistory(res.history);
    if (targetAlbumId === album.id) setTargetAlbumId('');
    if (selectedAlbumFilter === album.id) setSelectedAlbumFilter('all');
    if (editingAlbumId === album.id) setEditingAlbumId(null);
    setAlbumNotice({
      type: 'success',
      text: `تم حذف ألبوم "${album.title}" مع الاحتفاظ بروابط صوره في "بدون ألبوم".`,
    });
  };

  const startEditingImageTitle = (item: ImgbbUploadResult) => {
    setEditingImageKey(getItemKey(item));
    setEditImageTitleDraft(item.title);
    setErrorMsg(null);
    setAlbumNotice(null);
  };

  const handleSaveImageTitle = (targetKey: string) => {
    try {
      const nextHistory = renameImgbbImageTitle(
        history,
        targetKey,
        editImageTitleDraft,
      );
      persistHistory(nextHistory);
      if (latestResult && getItemKey(latestResult) === targetKey) {
        const updated = nextHistory.find((i) => getItemKey(i) === targetKey);
        if (updated) setLatestResult(updated);
      }
      setEditingImageKey(null);
      setEditImageTitleDraft('');
      setAlbumNotice({
        type: 'success',
        text: 'تم تعديل عنوان الصورة بنجاح.',
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'يرجى إدخال عنوان صالح للصورة.';
      setAlbumNotice({ type: 'error', text: msg });
      setErrorMsg(msg);
    }
  };

  const handleMoveImageAlbum = (targetKey: string, nextAlbumId: string) => {
    const nextHistory = moveImgbbImageToAlbum(
      history,
      targetKey,
      nextAlbumId || undefined,
    );
    persistHistory(nextHistory);
    if (latestResult && getItemKey(latestResult) === targetKey) {
      setLatestResult({
        ...latestResult,
        albumId: nextAlbumId || undefined,
      });
    }
  };

  const handleRemoveImage = (targetKey: string) => {
    const nextHistory = removeImgbbImage(history, targetKey);
    persistHistory(nextHistory);
    if (latestResult && getItemKey(latestResult) === targetKey) {
      setLatestResult(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) return;
    setErrorMsg(null);

    if (sourceMode === 'file' && !selectedFileDataUrl) {
      setErrorMsg('اختر صورة من جهازك أولاً.');
      return;
    }
    if (sourceMode === 'url' && !imageUrlInput.trim()) {
      setErrorMsg('أدخل رابط الصورة أولاً.');
      return;
    }

    // Prevent duplicate single-image URL upload if already uploaded to ImgBB
    if (sourceMode === 'url') {
      const existingDuplicate = findDuplicateImgbbUpload(
        historyRef.current,
        imageUrlInput.trim(),
      );
      if (existingDuplicate) {
        let resolvedItem = existingDuplicate;
        if (targetAlbumId && existingDuplicate.albumId !== targetAlbumId) {
          const moved = moveImgbbImageToAlbum(
            historyRef.current,
            getItemKey(existingDuplicate),
            targetAlbumId,
          );
          persistHistory(moved);
          resolvedItem = { ...existingDuplicate, albumId: targetAlbumId };
        }
        setLatestResult(resolvedItem);
        setAlbumNotice({
          type: 'success',
          text: 'هذه الصورة مرفوعة مسبقاً على ImgBB — تم عرض الرابط المحفوظ لمنع التكرار.',
        });
        return;
      }
    }

    setUploading(true);
    try {
      const cleanTitle = imageName.trim() || undefined;
      const bodyPayload: Record<string, unknown> = {
        name: cleanTitle,
        title: cleanTitle,
        albumId: targetAlbumId || undefined,
        expiration: expiration || undefined,
      };

      if (sourceMode === 'file') {
        bodyPayload.imageBase64 = selectedFileDataUrl;
      } else {
        bodyPayload.imageUrl = imageUrlInput.trim();
        if (initialReferer) {
          bodyPayload.referer = initialReferer;
        }
      }

      const res = await fetch('/api/imgbb/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      const data = (await res.json().catch(() => null)) as
        | { result?: ImgbbUploadResult; error?: string }
        | null;

      if (!res.ok || !data?.result) {
        throw new Error(data?.error ?? 'تعذر رفع الصورة إلى ImgBB.');
      }

      const uploadedItem: ImgbbUploadResult = {
        ...data.result,
        albumId: targetAlbumId || data.result.albumId,
        sourceUrl: sourceMode === 'url' ? imageUrlInput.trim() : undefined,
      };

      setLatestResult(uploadedItem);
      persistHistory([
        uploadedItem,
        ...historyRef.current.filter((h) => h.url !== uploadedItem.url),
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تعذر رفع الصورة إلى ImgBB.',
      );
    } finally {
      setUploading(false);
    }
  };

  const renderPrivacyIcon = (privacy: ImgbbAlbumPrivacy) => {
    if (privacy === 'private') {
      return <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />;
    }
    if (privacy === 'hidden') {
      return <EyeOff className="h-3 w-3 shrink-0" aria-hidden="true" />;
    }
    return <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />;
  };

  const handleCloseModal = () => {
    batchCancelRef.current = true;
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="استوديو ImgBB — رفع الصور وإدارة الألبومات والعناوين"
      data-testid="imgbb-upload-modal"
      className="fixed inset-0 z-70 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#16181F] text-zinc-100 shadow-2xl">
        {/* Header */}
        <div className="flex flex-col gap-2.5 border-b border-zinc-800 bg-[#1A1D26] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-white sm:text-lg">
                  استوديو ImgBB
                </h2>
                {serverConfigured !== null && (
                  <span
                    data-testid="imgbb-connection-badge"
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      serverConfigured
                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        serverConfigured ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                    <span>
                      {serverConfigured
                        ? 'متصل بـ ImgBB'
                        : 'يتطلب مفتاح الخادم (Secrets)'}
                    </span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={uploading}
                aria-label="إغلاق"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-[#222531] text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 sm:hidden"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <p className="min-w-0 flex-1 text-xs text-zinc-400">
                رفع صور المجلدات تلقائياً، إنشاء ألبومات بالوسوم، وتعديل العناوين والروابط
              </p>
              {onBrowseImgbb && (
                <button
                  type="button"
                  onClick={() => {
                    onBrowseImgbb(imgbbProfileUrl || 'https://imgbb.com/');
                    handleCloseModal();
                  }}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-zinc-700 bg-[#222531] px-2.5 text-[11px] font-medium text-zinc-100 hover:bg-zinc-800 sm:hidden"
                >
                  <ExternalLink
                    className="h-3 w-3 text-sky-400"
                    aria-hidden="true"
                  />
                  <span>{imgbbProfileUrl ? 'حسابي في ImgBB' : 'فتح ImgBB'}</span>
                </button>
              )}
            </div>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            {onBrowseImgbb && (
              <button
                type="button"
                data-testid="browse-imgbb-site-btn"
                onClick={() => {
                  onBrowseImgbb(imgbbProfileUrl || 'https://imgbb.com/');
                  handleCloseModal();
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#222531] px-3 text-xs font-medium text-zinc-100 hover:bg-zinc-800"
              >
                <ExternalLink
                  className="h-3.5 w-3.5 text-sky-400"
                  aria-hidden="true"
                />
                <span>{imgbbProfileUrl ? 'فتح حسابي في ImgBB' : 'فتح ImgBB'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={uploading}
              aria-label="إغلاق"
              data-testid="close-imgbb-modal-btn"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-zinc-700 bg-[#222531] text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div
          role="tablist"
          aria-label="أقسام ImgBB"
          className="flex items-center gap-2 border-b border-zinc-800 bg-[#14161D] px-4 py-2.5 sm:px-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'upload'}
            data-testid="imgbb-tab-upload"
            onClick={() => {
              setActiveTab('upload');
              setErrorMsg(null);
            }}
            className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors sm:flex-initial ${
              activeTab === 'upload'
                ? 'bg-[#2563EB] text-white'
                : 'border border-zinc-800 bg-[#1E212B] text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>رفع إلى ImgBB</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'albums'}
            data-testid="imgbb-tab-albums"
            onClick={() => {
              setActiveTab('albums');
              setAlbumNotice(null);
            }}
            className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors sm:flex-initial ${
              activeTab === 'albums'
                ? 'bg-[#2563EB] text-white'
                : 'border border-zinc-800 bg-[#1E212B] text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              الألبومات والصور ({albums.length} / {history.length})
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Batch Folder Auto-Upload Panel (shown prominently whenever opened from a Pixiv folder) */}
          {batchUpload && batchQueue.length > 0 && (
            <ImgbbBatchUploadPanel
              folderTitle={batchUpload.folderTitle}
              albumTitle={batchTargetAlbum?.title}
              queue={batchQueue}
              running={batchRunning}
              serverConfigWarning={batchConfigWarning}
              copiedAll={copiedKey === 'batch-uploaded-all'}
              onStart={() => void runBatchUpload(batchQueue)}
              onStop={() => {
                batchCancelRef.current = true;
              }}
              onRetryFailed={() => {
                const reset = resetFailedBatchItems(batchQueue);
                setBatchQueue(reset);
                void runBatchUpload(reset);
              }}
              onCopyUploadedLinks={() => {
                const uploadedResults = batchQueue
                  .map((q) => q.result)
                  .filter((r): r is ImgbbUploadResult => Boolean(r));
                void handleCopy(
                  formatAlbumLinksForExport(uploadedResults, exportFormat),
                  'batch-uploaded-all',
                );
              }}
              onOpenImgbbAccount={
                onBrowseImgbb
                  ? () => {
                      onBrowseImgbb(imgbbProfileUrl || 'https://imgbb.com/');
                      handleCloseModal();
                    }
                  : undefined
              }
            />
          )}

          {activeTab === 'upload' ? (
            <>
              {/* Source Mode Toggle */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="imgbb-mode-file"
                  onClick={() => {
                    setSourceMode('file');
                    setErrorMsg(null);
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    sourceMode === 'file'
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-zinc-800 bg-[#1E212B] text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>ملف من الجهاز</span>
                </button>
                <button
                  type="button"
                  data-testid="imgbb-mode-url"
                  onClick={() => {
                    setSourceMode('url');
                    setErrorMsg(null);
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    sourceMode === 'url'
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-zinc-800 bg-[#1E212B] text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                  <span>من رابط صورة</span>
                </button>
              </div>

              <form onSubmit={(e) => void handleUpload(e)} className="space-y-3">
                {sourceMode === 'file' ? (
                  <div className="rounded-xl border border-dashed border-zinc-700 bg-[#1E212B] p-4 text-center">
                    <label
                      htmlFor="imgbb-file-input"
                      className="inline-flex cursor-pointer flex-col items-center gap-2 text-xs text-zinc-300"
                    >
                      <Upload
                        className="h-6 w-6 text-sky-400"
                        aria-hidden="true"
                      />
                      <span className="font-semibold text-white">
                        {selectedFileName
                          ? `الملف المختار: ${selectedFileName}`
                          : 'اضغط لاختيار صورة من جهازك'}
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        JPG, PNG, WebP, GIF
                      </span>
                    </label>
                    <input
                      id="imgbb-file-input"
                      data-testid="imgbb-file-input"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                    {selectedFileDataUrl && (
                      <img
                        src={selectedFileDataUrl}
                        alt="معاينة الصورة المختارة"
                        className="mx-auto mt-3 max-h-40 rounded-lg border border-zinc-700 object-contain"
                      />
                    )}
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="imgbb-url-input"
                      className="mb-1 block text-xs font-semibold text-zinc-300"
                    >
                      رابط الصورة
                    </label>
                    <input
                      id="imgbb-url-input"
                      data-testid="imgbb-url-input"
                      type="url"
                      dir="ltr"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="h-10 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                )}

                {/* Title + Expiration */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="imgbb-name-input"
                      className="mb-1 block text-xs font-semibold text-zinc-300"
                    >
                      عنوان الصورة (يُرسل إلى ImgBB)
                    </label>
                    <input
                      id="imgbb-name-input"
                      data-testid="imgbb-name-input"
                      type="text"
                      maxLength={120}
                      value={imageName}
                      onChange={(e) => setImageName(e.target.value)}
                      placeholder="اكتب عنواناً مخصصاً للصورة..."
                      className="h-10 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="imgbb-expiration-select"
                      className="mb-1 flex items-center gap-1 text-xs font-semibold text-zinc-300"
                    >
                      <Clock
                        className="h-3.5 w-3.5 text-zinc-400"
                        aria-hidden="true"
                      />
                      <span>الحذف التلقائي (اختياري)</span>
                    </label>
                    <select
                      id="imgbb-expiration-select"
                      data-testid="imgbb-expiration-select"
                      value={expiration}
                      onChange={(e) => setExpiration(e.target.value)}
                      className="h-10 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                    >
                      {EXPIRATION_OPTIONS.map((opt) => (
                        <option key={opt.value || 'none'} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Target Album Picker + Inline Quick Album Creation */}
                <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#1E212B] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="imgbb-target-album-select"
                      className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200"
                    >
                      <FolderOpen
                        className="h-3.5 w-3.5 text-sky-400"
                        aria-hidden="true"
                      />
                      <span>حفظ الصورة داخل ألبوم</span>
                    </label>
                    <button
                      type="button"
                      data-testid="imgbb-quick-new-album-toggle"
                      onClick={() => {
                        setQuickAlbumOpen((v) => !v);
                        setErrorMsg(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-blue-500/40 bg-blue-950/50 px-2 py-1 text-[11px] font-semibold text-sky-300 hover:bg-blue-900/50"
                    >
                      <FolderPlus className="h-3 w-3" aria-hidden="true" />
                      <span>ألبوم جديد سريع</span>
                    </button>
                  </div>

                  <select
                    id="imgbb-target-album-select"
                    data-testid="imgbb-target-album-select"
                    value={targetAlbumId}
                    onChange={(e) => setTargetAlbumId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="">بدون ألبوم (السجل العام)</option>
                    {albums.map((alb) => (
                      <option key={alb.id} value={alb.id}>
                        {alb.title} ({albumCounts.map[alb.id] ?? 0})
                      </option>
                    ))}
                  </select>

                  {quickAlbumOpen && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        data-testid="imgbb-quick-album-input"
                        value={quickAlbumTitle}
                        maxLength={100}
                        onChange={(e) => setQuickAlbumTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleQuickCreateAlbum();
                          }
                        }}
                        placeholder="اسم الألبوم الجديد..."
                        aria-label="اسم الألبوم الجديد"
                        className="h-9 flex-1 rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#2563EB] focus:outline-none"
                      />
                      <button
                        type="button"
                        data-testid="imgbb-quick-album-save"
                        onClick={handleQuickCreateAlbum}
                        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>إنشاء</span>
                      </button>
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    data-testid="imgbb-error-msg"
                    className="rounded-lg border border-rose-500/35 bg-rose-950/40 px-3 py-2 text-xs font-medium text-rose-200"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  data-testid="imgbb-submit-btn"
                  disabled={uploading}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {uploading ? 'جاري الرفع إلى ImgBB...' : 'رفع إلى ImgBB'}
                  </span>
                </button>
              </form>

              {/* Latest Upload Result */}
              {latestResult && (
                <div
                  data-testid="imgbb-upload-result"
                  className="space-y-3 rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-4"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={latestResult.thumbUrl || latestResult.displayUrl}
                      alt={latestResult.title}
                      className="h-14 w-14 shrink-0 rounded-lg border border-zinc-700 bg-[#121318] object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      {editingImageKey === getItemKey(latestResult) ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editImageTitleDraft}
                            maxLength={120}
                            onChange={(e) =>
                              setEditImageTitleDraft(e.target.value)
                            }
                            aria-label="تعديل عنوان الصورة المرفوعة"
                            className="h-8 flex-1 rounded border border-emerald-500/50 bg-[#121318] px-2 text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleSaveImageTitle(getItemKey(latestResult))
                            }
                            className="inline-flex h-8 items-center rounded bg-emerald-600 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            حفظ
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingImageKey(null)}
                            className="inline-flex h-8 items-center rounded border border-zinc-700 bg-[#1E212B] px-2 text-[11px] text-zinc-300 hover:bg-zinc-800"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-emerald-200">
                            تم الرفع بنجاح: {latestResult.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => startEditingImageTitle(latestResult)}
                            className="inline-flex h-7 shrink-0 items-center gap-1 rounded border border-zinc-700 bg-[#1E212B] px-2 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800"
                          >
                            <Edit3 className="h-3 w-3" aria-hidden="true" />
                            <span>تعديل العنوان</span>
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          dir="ltr"
                          className="font-mono text-[11px] text-zinc-400"
                        >
                          {[
                            latestResult.width && latestResult.height
                              ? `${latestResult.width}×${latestResult.height}`
                              : null,
                            latestResult.sizeBytes
                              ? `${Math.round(latestResult.sizeBytes / 1024)} KB`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        <select
                          aria-label="ألبوم الصورة المرفوعة"
                          value={latestResult.albumId ?? ''}
                          onChange={(e) =>
                            handleMoveImageAlbum(
                              getItemKey(latestResult),
                              e.target.value,
                            )
                          }
                          className="h-7 rounded border border-zinc-700 bg-[#121318] px-2 text-[11px] text-zinc-200 focus:border-[#2563EB] focus:outline-none"
                        >
                          <option value="">بدون ألبوم</option>
                          {albums.map((alb) => (
                            <option key={alb.id} value={alb.id}>
                              ألبوم: {alb.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        key: 'direct',
                        label: 'الرابط المباشر',
                        value: latestResult.url,
                      },
                      {
                        key: 'viewer',
                        label: 'رابط صفحة العرض',
                        value: latestResult.viewerUrl,
                      },
                      {
                        key: 'html',
                        label: 'كود HTML',
                        value: formatAlbumLinksForExport([latestResult], 'html'),
                      },
                      {
                        key: 'bbcode',
                        label: 'BBCode',
                        value: formatAlbumLinksForExport(
                          [latestResult],
                          'bbcode',
                        ),
                      },
                      ...(latestResult.deleteUrl
                        ? [
                            {
                              key: 'delete',
                              label: 'رابط الحذف',
                              value: latestResult.deleteUrl,
                            },
                          ]
                        : []),
                    ].map((row) => (
                      <div
                        key={row.key}
                        className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#121318] px-2.5 py-1.5"
                      >
                        <span className="shrink-0 text-[11px] font-semibold text-zinc-400">
                          {row.label}:
                        </span>
                        <span
                          dir="ltr"
                          className="min-w-0 flex-1 truncate font-mono text-[11px] text-zinc-200"
                        >
                          {row.value}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopy(row.value, row.key)}
                          className="inline-flex h-7 shrink-0 items-center gap-1 rounded border border-zinc-700 bg-[#1E212B] px-2 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800"
                        >
                          {copiedKey === row.key ? (
                            <Check
                              className="h-3 w-3 text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Copy className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{copiedKey === row.key ? 'تم' : 'نسخ'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Uploads */}
              {history.length > 0 && (
                <div className="space-y-2 border-t border-zinc-800 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-zinc-300">
                      آخر الصور المرفوعة ({history.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('albums')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 hover:underline"
                    >
                      <FolderOpen className="h-3 w-3" aria-hidden="true" />
                      <span>إدارة الألبومات والعناوين</span>
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {history.slice(0, 4).map((item) => {
                      const alb = item.albumId
                        ? albums.find((a) => a.id === item.albumId)
                        : null;
                      return (
                        <div
                          key={item.url}
                          className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-[#1E212B] px-3 py-2"
                        >
                          <div className="min-w-0 flex-1">
                            <a
                              href={item.viewerUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block truncate text-xs font-medium text-sky-400 hover:underline"
                            >
                              {item.title || item.url}
                            </a>
                            {alb && (
                              <p className="text-[10px] text-zinc-400">
                                ألبوم: {alb.title}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(item.url, `hist-${item.url}`)
                            }
                            className="inline-flex h-7 shrink-0 items-center gap-1 rounded border border-zinc-700 bg-[#14161D] px-2 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800"
                          >
                            {copiedKey === `hist-${item.url}` ? (
                              <Check
                                className="h-3 w-3 text-emerald-400"
                                aria-hidden="true"
                              />
                            ) : (
                              <Copy className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>نسخ</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* TAB 2: ALBUMS & TITLES MANAGER */
            <div className="space-y-4">
              {/* Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    ألبومات ImgBB ومكتبة العناوين
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    أنشئ ألبومات منظمة، عدّل العناوين، وانسخ روابط الألبوم بالكامل بأي صيغة
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="imgbb-new-album-btn"
                  onClick={() => {
                    setCreateAlbumOpen((v) => !v);
                    setAlbumNotice(null);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <FolderPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{createAlbumOpen ? 'إخفاء النموذج' : 'إنشاء ألبوم جديد'}</span>
                </button>
              </div>

              {albumNotice && (
                <p
                  role="status"
                  data-testid="imgbb-album-notice"
                  className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                    albumNotice.type === 'success'
                      ? 'border-emerald-500/35 bg-emerald-950/40 text-emerald-200'
                      : 'border-rose-500/35 bg-rose-950/40 text-rose-200'
                  }`}
                >
                  {albumNotice.text}
                </p>
              )}

              {/* Create Album Form */}
              {createAlbumOpen && (
                <form
                  data-testid="imgbb-create-album-form"
                  onSubmit={handleCreateAlbumSubmit}
                  className="space-y-3 rounded-xl border border-blue-500/35 bg-[#1B2233] p-4"
                >
                  <h4 className="text-xs font-bold text-white">
                    إنشاء ألبوم ImgBB جديد
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="new-album-title"
                        className="mb-1 block text-xs font-semibold text-zinc-300"
                      >
                        عنوان الألبوم *
                      </label>
                      <input
                        id="new-album-title"
                        data-testid="new-album-title-input"
                        type="text"
                        required
                        maxLength={100}
                        value={newAlbumTitle}
                        onChange={(e) => setNewAlbumTitle(e.target.value)}
                        placeholder="مثال: خلفيات أنمي HD"
                        className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="new-album-privacy"
                        className="mb-1 block text-xs font-semibold text-zinc-300"
                      >
                        خصوصية الألبوم
                      </label>
                      <select
                        id="new-album-privacy"
                        data-testid="new-album-privacy-select"
                        value={newAlbumPrivacy}
                        onChange={(e) =>
                          setNewAlbumPrivacy(e.target.value as ImgbbAlbumPrivacy)
                        }
                        className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                      >
                        <option value="public">عام (Public)</option>
                        <option value="private">خاص (Private)</option>
                        <option value="hidden">غير مدرج (Hidden)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="new-album-desc"
                        className="mb-1 block text-xs font-semibold text-zinc-300"
                      >
                        وصف الألبوم (اختياري)
                      </label>
                      <input
                        id="new-album-desc"
                        data-testid="new-album-desc-input"
                        type="text"
                        maxLength={240}
                        value={newAlbumDesc}
                        onChange={(e) => setNewAlbumDesc(e.target.value)}
                        placeholder="ملاحظة أو وسوم..."
                        className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="new-album-url"
                        className="mb-1 block text-xs font-semibold text-zinc-300"
                      >
                        رابط الألبوم على ImgBB (اختياري)
                      </label>
                      <input
                        id="new-album-url"
                        data-testid="new-album-url-input"
                        type="url"
                        dir="ltr"
                        value={newAlbumUrl}
                        onChange={(e) => setNewAlbumUrl(e.target.value)}
                        placeholder="https://ibb.co/album/..."
                        className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCreateAlbumOpen(false)}
                      className="inline-flex h-9 items-center rounded-lg border border-zinc-700 bg-[#1E212B] px-3 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      data-testid="submit-create-album-btn"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>حفظ الألبوم</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Album Selector List */}
              <div
                data-testid="imgbb-albums-list"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  data-testid="album-filter-all"
                  onClick={() => setSelectedAlbumFilter('all')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    selectedAlbumFilter === 'all'
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-zinc-800 bg-[#1E212B] text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  <Images className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>الكل ({history.length})</span>
                </button>

                <button
                  type="button"
                  data-testid="album-filter-ungrouped"
                  onClick={() => setSelectedAlbumFilter('ungrouped')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    selectedAlbumFilter === 'ungrouped'
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-zinc-800 bg-[#1E212B] text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  <span>بدون ألبوم ({albumCounts.ungrouped})</span>
                </button>

                {albums.map((alb) => (
                  <button
                    key={alb.id}
                    type="button"
                    data-testid={`album-chip-${alb.id}`}
                    onClick={() => {
                      setSelectedAlbumFilter(alb.id);
                      setEditingAlbumId(null);
                    }}
                    className={`inline-flex min-h-[36px] max-w-full items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                      selectedAlbumFilter === alb.id
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-zinc-800 bg-[#1E212B] text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    {renderPrivacyIcon(alb.privacy)}
                    <span className="max-w-[160px] truncate">{alb.title}</span>
                    <span className="opacity-80">
                      ({albumCounts.map[alb.id] ?? 0})
                    </span>
                  </button>
                ))}
              </div>

              {/* Selected Album Details & Inline Edit */}
              {activeAlbum && (
                <div
                  data-testid="selected-album-card"
                  className="space-y-3 rounded-xl border border-zinc-800 bg-[#1E212B] p-4"
                >
                  {editingAlbumId === activeAlbum.id ? (
                    <form
                      data-testid="edit-album-form"
                      onSubmit={handleSaveAlbumEdit}
                      className="space-y-3"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="edit-album-title"
                            className="mb-1 block text-xs font-semibold text-zinc-300"
                          >
                            عنوان الألبوم
                          </label>
                          <input
                            id="edit-album-title"
                            data-testid="edit-album-title-input"
                            type="text"
                            required
                            maxLength={100}
                            value={editAlbumTitle}
                            onChange={(e) => setEditAlbumTitle(e.target.value)}
                            className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="edit-album-privacy"
                            className="mb-1 block text-xs font-semibold text-zinc-300"
                          >
                            الخصوصية
                          </label>
                          <select
                            id="edit-album-privacy"
                            value={editAlbumPrivacy}
                            onChange={(e) =>
                              setEditAlbumPrivacy(
                                e.target.value as ImgbbAlbumPrivacy,
                              )
                            }
                            className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                          >
                            <option value="public">عام (Public)</option>
                            <option value="private">خاص (Private)</option>
                            <option value="hidden">غير مدرج (Hidden)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="edit-album-desc"
                            className="mb-1 block text-xs font-semibold text-zinc-300"
                          >
                            الوصف
                          </label>
                          <input
                            id="edit-album-desc"
                            type="text"
                            maxLength={240}
                            value={editAlbumDesc}
                            onChange={(e) => setEditAlbumDesc(e.target.value)}
                            className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="edit-album-url"
                            className="mb-1 block text-xs font-semibold text-zinc-300"
                          >
                            رابط ImgBB للألبوم
                          </label>
                          <input
                            id="edit-album-url"
                            type="url"
                            dir="ltr"
                            value={editAlbumUrl}
                            onChange={(e) => setEditAlbumUrl(e.target.value)}
                            placeholder="https://ibb.co/album/..."
                            className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] px-3 font-mono text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingAlbumId(null)}
                          className="inline-flex h-8 items-center rounded-lg border border-zinc-700 bg-[#14161D] px-3 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
                        >
                          إلغاء
                        </button>
                        <button
                          type="submit"
                          data-testid="save-album-edit-btn"
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>حفظ التعديل</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4
                            data-testid="selected-album-title"
                            className="text-sm font-bold text-white"
                          >
                            {activeAlbum.title}
                          </h4>
                          <span className="inline-flex items-center gap-1 rounded bg-[#14161D] px-2 py-0.5 text-[11px] font-medium text-zinc-300 ring-1 ring-zinc-700">
                            {renderPrivacyIcon(activeAlbum.privacy)}
                            <span>{PRIVACY_LABELS[activeAlbum.privacy]}</span>
                          </span>
                        </div>
                        {activeAlbum.description && (
                          <p className="text-xs leading-relaxed text-sky-300/90">
                            {activeAlbum.description}
                          </p>
                        )}
                        {activeAlbum.imgbbAlbumUrl && (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <a
                              href={activeAlbum.imgbbAlbumUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              dir="ltr"
                              className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-400 hover:underline"
                            >
                              <ExternalLink
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>{activeAlbum.imgbbAlbumUrl}</span>
                            </a>
                            {onBrowseImgbb && (
                              <button
                                type="button"
                                onClick={() => {
                                  onBrowseImgbb(activeAlbum.imgbbAlbumUrl);
                                  handleCloseModal();
                                }}
                                className="text-[11px] font-semibold text-zinc-300 underline hover:text-sky-400"
                              >
                                فتح داخل المتصفح
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="upload-into-album-btn"
                          onClick={() => {
                            setTargetAlbumId(activeAlbum.id);
                            setActiveTab('upload');
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 text-[11px] font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          <Upload className="h-3 w-3" aria-hidden="true" />
                          <span>رفع لهذا الألبوم</span>
                        </button>
                        <button
                          type="button"
                          data-testid="edit-album-btn"
                          onClick={() => startEditingAlbum(activeAlbum)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-700 bg-[#14161D] px-2.5 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-800"
                        >
                          <Edit3 className="h-3 w-3" aria-hidden="true" />
                          <span>تعديل العنوان</span>
                        </button>
                        <button
                          type="button"
                          data-testid="delete-album-btn"
                          onClick={() => handleDeleteAlbum(activeAlbum)}
                          aria-label={`حذف ألبوم ${activeAlbum.title}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-950/35 px-2.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-900/45"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>حذف</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Search & Bulk Export Toolbar */}
              {history.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#1E212B] p-2.5">
                  <div className="relative min-w-[160px] flex-1">
                    <Search
                      className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث بالعنوان أو الرابط..."
                      aria-label="بحث في صور ImgBB"
                      className="h-9 w-full rounded-lg border border-zinc-700 bg-[#121318] pl-3 pr-8 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label="صيغة نسخ روابط الألبوم"
                      data-testid="album-export-format-select"
                      value={exportFormat}
                      onChange={(e) =>
                        setExportFormat(e.target.value as ImgbbLinkExportFormat)
                      }
                      className="h-9 rounded-lg border border-zinc-700 bg-[#121318] px-2.5 text-xs text-zinc-200 focus:border-[#2563EB] focus:outline-none"
                    >
                      {EXPORT_FORMAT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      data-testid="copy-album-links-btn"
                      disabled={filteredImages.length === 0}
                      onClick={() =>
                        void handleCopy(
                          formatAlbumLinksForExport(
                            filteredImages,
                            exportFormat,
                          ),
                          'export-album-links',
                        )
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-40"
                    >
                      {copiedKey === 'export-album-links' ? (
                        <Check
                          className="h-3.5 w-3.5 text-emerald-300"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {copiedKey === 'export-album-links'
                          ? 'تم النسخ'
                          : `نسخ الكل (${filteredImages.length})`}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Images Grid / List */}
              {filteredImages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-700 bg-[#1E212B]/60 px-4 py-8 text-center">
                  <Images
                    className="mx-auto mb-2 h-8 w-8 text-zinc-500"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-semibold text-zinc-300">
                    {activeAlbum
                      ? `لا توجد صور مرفوعة داخل ألبوم "${activeAlbum.title}" بعد.`
                      : 'لا توجد صور مرفوعة مطابقة للعرض الحالي.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeAlbum) setTargetAlbumId(activeAlbum.id);
                      setActiveTab('upload');
                    }}
                    className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {activeAlbum
                        ? 'رفع صورة إلى هذا الألبوم'
                        : 'رفع أول صورة إلى ImgBB'}
                    </span>
                  </button>
                </div>
              ) : (
                <div
                  data-testid="imgbb-library-list"
                  className="space-y-2.5"
                >
                  {filteredImages.map((item) => {
                    const itemKey = getItemKey(item);
                    const isEditingTitle = editingImageKey === itemKey;
                    return (
                      <div
                        key={item.url}
                        data-testid={`imgbb-library-item-${itemKey}`}
                        className="flex flex-col gap-2.5 rounded-xl border border-zinc-800 bg-[#1E212B] p-3 sm:flex-row sm:items-center"
                      >
                        <img
                          src={item.thumbUrl || item.displayUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 shrink-0 rounded-lg border border-zinc-700 bg-[#121318] object-cover"
                        />

                        <div className="min-w-0 flex-1 space-y-1.5">
                          {isEditingTitle ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                data-testid={`edit-image-title-input-${itemKey}`}
                                value={editImageTitleDraft}
                                maxLength={120}
                                onChange={(e) =>
                                  setEditImageTitleDraft(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleSaveImageTitle(itemKey);
                                  }
                                }}
                                aria-label={`تعديل عنوان ${item.title}`}
                                className="h-8 flex-1 rounded-lg border border-blue-500/50 bg-[#121318] px-2.5 text-xs text-zinc-100 focus:border-[#2563EB] focus:outline-none"
                              />
                              <button
                                type="button"
                                data-testid={`save-image-title-btn-${itemKey}`}
                                onClick={() => handleSaveImageTitle(itemKey)}
                                className="inline-flex h-8 items-center rounded-lg bg-emerald-600 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                              >
                                حفظ
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingImageKey(null)}
                                className="inline-flex h-8 items-center rounded-lg border border-zinc-700 bg-[#14161D] px-2 text-[11px] text-zinc-300 hover:bg-zinc-800"
                              >
                                إلغاء
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <p
                                data-testid={`imgbb-item-title-${itemKey}`}
                                className="min-w-0 flex-1 truncate text-xs font-bold text-white"
                              >
                                {item.title}
                              </p>
                              <button
                                type="button"
                                data-testid={`edit-image-title-btn-${itemKey}`}
                                onClick={() => startEditingImageTitle(item)}
                                aria-label={`تعديل عنوان ${item.title}`}
                                className="inline-flex h-7 shrink-0 items-center gap-1 rounded border border-zinc-700 bg-[#14161D] px-2 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800"
                              >
                                <Edit3
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                <span>تعديل العنوان</span>
                              </button>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={item.viewerUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              dir="ltr"
                              className="max-w-[230px] truncate font-mono text-[11px] text-sky-400 hover:underline"
                            >
                              {item.url}
                            </a>
                            {item.width && item.height && (
                              <span
                                dir="ltr"
                                className="font-mono text-[10px] text-zinc-400"
                              >
                                {item.width}×{item.height}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                          <select
                            aria-label={`نقل ${item.title} إلى ألبوم`}
                            data-testid={`move-image-album-select-${itemKey}`}
                            value={item.albumId ?? ''}
                            onChange={(e) =>
                              handleMoveImageAlbum(itemKey, e.target.value)
                            }
                            className="h-8 rounded-lg border border-zinc-700 bg-[#121318] px-2 text-[11px] text-zinc-200 focus:border-[#2563EB] focus:outline-none"
                          >
                            <option value="">بدون ألبوم</option>
                            {albums.map((alb) => (
                              <option key={alb.id} value={alb.id}>
                                {alb.title}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(item.url, `lib-${itemKey}`)
                            }
                            aria-label={`نسخ رابط ${item.title}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-700 bg-[#14161D] px-2.5 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800"
                          >
                            {copiedKey === `lib-${itemKey}` ? (
                              <Check
                                className="h-3.5 w-3.5 text-emerald-400"
                                aria-hidden="true"
                              />
                            ) : (
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {copiedKey === `lib-${itemKey}` ? 'تم' : 'نسخ'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(itemKey)}
                            aria-label={`إزالة ${item.title} من السجل`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-[#14161D] text-zinc-400 hover:border-rose-500/40 hover:bg-rose-950/40 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
