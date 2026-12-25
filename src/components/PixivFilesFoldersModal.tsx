import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FolderOpen,
  FolderPlus,
  Hash,
  ImagePlus,
  Images,
  Keyboard,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  buildPixivFolderTagsTxt,
  collectUniqueFolderAuthors,
  collectUniqueFolderTags,
  createOrUpdatePixivFolder,
  deletePixivFolder,
  filterPixivSmartFolders,
  formatPixivTagsText,
  normalizePixivTags,
  renamePixivFolder,
  toSafeFolderDirName,
  updatePixivFolderTags,
  type PixivSmartFolder,
  type PixivSmartFolderImage,
} from '../utils/pixivAutoFolder';
import { buildProxyImageUrl } from '../utils/imageDownload';
import { buildZipArchive, type ZipInputFile } from '../utils/zipBuilder';
import {
  mergeOrReplaceFolderTags,
  resolveEnglishFolderTitle,
  sanitizeEnglishVisionTags,
  selectRepresentativeImageUrls,
  type VisionTagApplyMode,
} from '../utils/aiImageTags';
import {
  computeDeterministicKeystrokeDelays,
  humanClickElement,
  humanSelectElement,
  scheduleHideHumanCursor,
} from '../utils/aiHumanActor';

export interface PendingAutoFolderDraft {
  artworkId?: string;
  sourceUrl: string;
  extractedTitle: string;
  author?: string;
  tags: string[];
  images: PixivSmartFolderImage[];
  autoSubmitAfterTyping?: boolean;
}

interface PixivFilesFoldersModalProps {
  folders: PixivSmartFolder[];
  onChangeFolders: (next: PixivSmartFolder[]) => void;
  pendingDraft?: PendingAutoFolderDraft | null;
  onConsumePendingDraft?: () => void;
  autoTaggingFolderId?: string | null;
  autoCreateImgbbAlbum?: boolean;
  onToggleAutoCreateImgbbAlbum?: () => void;
  onFolderCreated?: (folder: PixivSmartFolder) => void;
  onOpenImgbbWithFolder?: (folder: PixivSmartFolder) => void;
  onNavigateUrl?: (url: string) => void;
  onClose: () => void;
}

export const PixivFilesFoldersModal: React.FC<PixivFilesFoldersModalProps> = ({
  folders,
  onChangeFolders,
  pendingDraft = null,
  onConsumePendingDraft,
  autoTaggingFolderId = null,
  autoCreateImgbbAlbum = false,
  onToggleAutoCreateImgbbAlbum,
  onFolderCreated,
  onOpenImgbbWithFolder,
  onNavigateUrl,
  onClose,
}) => {
  const [selectedFolderId, setSelectedFolderId] = useState<string>(
    () => folders[0]?.id ?? 'all',
  );
  const [activeDraft, setActiveDraft] = useState<PendingAutoFolderDraft | null>(
    pendingDraft,
  );
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [newDraftTag, setNewDraftTag] = useState('');
  const [typingStage, setTypingStage] = useState<
    'extracting' | 'typing' | 'saving' | 'done'
  >('extracting');
  const [userTookOverKeyboard, setUserTookOverKeyboard] = useState(false);

  // Manual new folder form
  const [manualCreateOpen, setManualCreateOpen] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualAuthor, setManualAuthor] = useState('');
  const [manualTagsInput, setManualTagsInput] = useState('');

  // Search & filter state (by query, tag, or author)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);
  const [selectedAuthorFilter, setSelectedAuthorFilter] = useState<string>('');

  // Inline edit folder title / tags
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editTitleDraft, setEditTitleDraft] = useState('');
  const [editingTagsFolderId, setEditingTagsFolderId] = useState<string | null>(
    null,
  );
  const [editTagsDraft, setEditTagsDraft] = useState('');

  // Status & ZIP export
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exportingZip, setExportingZip] = useState(false);

  // AI Vision English-only image group tagging state
  const [visionTaggingTarget, setVisionTaggingTarget] = useState<
    null | 'draft' | string
  >(null);
  const [visionApplyMode, setVisionApplyMode] =
    useState<VisionTagApplyMode>('replace');
  const localVisionInputRef = useRef<HTMLInputElement | null>(null);

  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const draftTagsListRef = useRef<HTMLDivElement | null>(null);
  const confirmCreateBtnRef = useRef<HTMLButtonElement | null>(null);
  const foldersRef = useRef(folders);
  foldersRef.current = folders;
  const userTookOverRef = useRef(false);
  userTookOverRef.current = userTookOverKeyboard;

  useEffect(() => {
    if (pendingDraft) {
      const englishTags = sanitizeEnglishVisionTags(pendingDraft.tags, 30);
      const englishTitle = resolveEnglishFolderTitle(
        pendingDraft.extractedTitle,
        pendingDraft.tags,
        pendingDraft.artworkId,
      );
      setActiveDraft({
        ...pendingDraft,
        extractedTitle: englishTitle,
        tags: englishTags,
      });
      setDraftTitle('');
      setDraftTags(englishTags);
      setTypingStage('extracting');
      setUserTookOverKeyboard(false);
      setNotice(null);
    }
  }, [pendingDraft]);

  // Deterministic human-like click, focus, typing, tag selection, and confirm button click
  useEffect(() => {
    if (!activeDraft) return;
    const targetTitle = resolveEnglishFolderTitle(
      activeDraft.extractedTitle,
      activeDraft.tags,
      activeDraft.artworkId,
    );
    let cancelled = false;

    const waitMs = (ms: number) =>
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, Math.max(0, ms));
      });

    void (async () => {
      await waitMs(160);
      if (cancelled || userTookOverRef.current) return;

      // 1) Move cursor to the folder title input and click it like a human
      const inputEl = titleInputRef.current;
      if (inputEl && inputEl.isConnected) {
        await humanClickElement(inputEl, {
          label: 'النقر على خانة عنوان المجلد...',
          moveDurationMs: 220,
          pressDurationMs: 120,
          scrollIntoView: false,
          isCancelled: () => cancelled || userTookOverRef.current,
        });
      }
      if (cancelled || userTookOverRef.current) return;

      titleInputRef.current?.focus();
      setTypingStage('typing');

      // 2) Type character-by-character with deterministic human keystroke cadence
      const delays = computeDeterministicKeystrokeDelays(targetTitle, 38);
      for (let idx = 1; idx <= targetTitle.length; idx++) {
        if (cancelled || userTookOverRef.current) return;
        setDraftTitle(targetTitle.slice(0, idx));
        await waitMs(delays[idx - 1] ?? 38);
      }

      if (cancelled || userTookOverRef.current) return;

      if (activeDraft.autoSubmitAfterTyping) {
        // 3) Briefly highlight & verify tags/images selection like a human
        if (draftTagsListRef.current && draftTagsListRef.current.isConnected) {
          await humanSelectElement(draftTagsListRef.current, {
            label: 'تحديد الصور والوسوم...',
            moveDurationMs: 210,
            holdMs: 160,
            scrollIntoView: false,
            isCancelled: () => cancelled || userTookOverRef.current,
          });
        }
        if (cancelled || userTookOverRef.current) return;

        // 4) Glide cursor to the confirm button and physically click it deterministically
        setTypingStage('saving');
        const confirmBtn = confirmCreateBtnRef.current;
        let clickedConfirm = false;
        if (confirmBtn && confirmBtn.isConnected) {
          clickedConfirm = await humanClickElement(confirmBtn, {
            label: 'نقر إنشاء المجلد وحفظ الصور',
            moveDurationMs: 240,
            pressDurationMs: 150,
            scrollIntoView: false,
            hideAfterMs: 650,
            isCancelled: () => cancelled || userTookOverRef.current,
          });
        }
        if (cancelled || userTookOverRef.current) return;

        // Deterministic safety fallback if the confirm button wasn't mounted
        if (!clickedConfirm) {
          try {
            const res = createOrUpdatePixivFolder(foldersRef.current, {
              title: targetTitle,
              artworkId: activeDraft.artworkId,
              sourceUrl: activeDraft.sourceUrl,
              author: activeDraft.author,
              tags: normalizePixivTags(activeDraft.tags),
              images: activeDraft.images,
            });
            onChangeFolders(res.folders);
            setSelectedFolderId(res.folder.id);
            setTypingStage('done');
            setNotice({
              type: 'success',
              text: `تم إنشاء مجلد "${res.folder.title}" ووضع ${res.folder.images.length} صورة و${res.folder.tags.length} وسم تلقائياً.`,
            });
            onConsumePendingDraft?.();
            onFolderCreated?.(res.folder);
            setActiveDraft(null);
          } catch (err) {
            setNotice({
              type: 'error',
              text:
                err instanceof Error
                  ? err.message
                  : 'تعذر إنشاء المجلد تلقائياً.',
            });
          }
        }
      } else {
        setTypingStage('done');
        scheduleHideHumanCursor(500);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeDraft, onChangeFolders, onConsumePendingDraft, onFolderCreated]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exportingZip && !visionTaggingTarget) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exportingZip, visionTaggingTarget, onClose]);

  const uniqueAuthors = useMemo(
    () => collectUniqueFolderAuthors(folders),
    [folders],
  );
  const uniqueTags = useMemo(
    () => collectUniqueFolderTags(folders, 20),
    [folders],
  );

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedTagFilter || selectedAuthorFilter,
  );

  const filteredFolders = useMemo(
    () =>
      filterPixivSmartFolders(folders, {
        query: searchQuery,
        tag: selectedTagFilter,
        author: selectedAuthorFilter || null,
      }),
    [folders, searchQuery, selectedAuthorFilter, selectedTagFilter],
  );

  useEffect(() => {
    if (selectedFolderId === 'all') return;
    if (!filteredFolders.some((f) => f.id === selectedFolderId)) {
      setSelectedFolderId(filteredFolders[0]?.id ?? 'all');
    }
  }, [filteredFolders, selectedFolderId]);

  const activeFolder = useMemo(
    () =>
      selectedFolderId === 'all'
        ? null
        : filteredFolders.find((f) => f.id === selectedFolderId) ?? null,
    [filteredFolders, selectedFolderId],
  );

  const visibleImages = useMemo(() => {
    if (activeFolder) return activeFolder.images;
    const merged: PixivSmartFolderImage[] = [];
    const seen = new Set<string>();
    for (const folder of filteredFolders) {
      for (const img of folder.images) {
        if (seen.has(img.url)) continue;
        seen.add(img.url);
        merged.push(img);
      }
    }
    return merged;
  }, [activeFolder, filteredFolders]);

  const handleCopy = async (text: string, key: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCommitActiveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDraft) return;
    setNotice(null);
    setUserTookOverKeyboard(true);
    try {
      const titleToUse =
        draftTitle.trim() || activeDraft.extractedTitle.trim() || 'مجلد Pixiv';
      const res = createOrUpdatePixivFolder(folders, {
        title: titleToUse,
        artworkId: activeDraft.artworkId,
        sourceUrl: activeDraft.sourceUrl,
        author: activeDraft.author,
        tags: draftTags,
        images: activeDraft.images,
      });
      onChangeFolders(res.folders);
      setSelectedFolderId(res.folder.id);
      setTypingStage('done');
      setNotice({
        type: 'success',
        text: `تم إنشاء مجلد "${res.folder.title}" مع ${res.folder.images.length} صورة و${res.folder.tags.length} وسم من Pixiv.`,
      });
      onConsumePendingDraft?.();
      onFolderCreated?.(res.folder);
      setActiveDraft(null);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'يرجى إدخال عنوان صالح للمجلد.',
      });
    }
  };

  const handleManualCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const res = createOrUpdatePixivFolder(folders, {
        title: manualTitle,
        author: manualAuthor.trim() || undefined,
        sourceUrl: 'https://www.pixiv.net/',
        tags: normalizePixivTags(manualTagsInput),
        images: [],
      });
      onChangeFolders(res.folders);
      setSelectedFolderId(res.folder.id);
      setManualTitle('');
      setManualAuthor('');
      setManualTagsInput('');
      setManualCreateOpen(false);
      setNotice({
        type: 'success',
        text: `تم إنشاء مجلد "${res.folder.title}" بنجاح.`,
      });
      onFolderCreated?.(res.folder);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر إنشاء المجلد.',
      });
    }
  };

  const handleSaveRename = (folderId: string) => {
    try {
      const next = renamePixivFolder(folders, folderId, editTitleDraft);
      onChangeFolders(next);
      setEditingFolderId(null);
      setNotice({ type: 'success', text: 'تم تعديل عنوان المجلد بنجاح.' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'عنوان المجلد غير صالح.',
      });
    }
  };

  const handleSaveTags = (folderId: string) => {
    const next = updatePixivFolderTags(folders, folderId, editTagsDraft);
    onChangeFolders(next);
    setEditingTagsFolderId(null);
    setNotice({ type: 'success', text: 'تم تحديث وسوم المجلد بنجاح.' });
  };

  const requestEnglishVisionTags = async (payload: {
    imageUrls?: string[];
    imagesBase64?: Array<{ mimeType: string; data: string }>;
    referer?: string;
    folderTitle?: string;
  }): Promise<{ tags: string[]; analyzedCount: number }> => {
    const response = await fetch('/api/ai/generate-image-tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageUrls: payload.imageUrls ?? [],
        imagesBase64: payload.imagesBase64 ?? [],
        referer: payload.referer,
        folderTitle: payload.folderTitle,
        maxTags: 16,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      tags?: unknown;
      analyzedCount?: number;
      error?: string;
    };

    if (!response.ok) {
      throw new Error(
        data.error || 'تعذر تحليل الصور وتوليد الوسوم الإنجليزية حالياً.',
      );
    }

    const cleanTags = sanitizeEnglishVisionTags(data.tags, 24);
    if (cleanTags.length === 0) {
      throw new Error('لم يتم إرجاع وسوم إنجليزية صالحة لهذه المجموعة من الصور.');
    }

    return {
      tags: cleanTags,
      analyzedCount:
        typeof data.analyzedCount === 'number' && data.analyzedCount > 0
          ? data.analyzedCount
          : Math.max(
              1,
              (payload.imageUrls?.length ?? 0) +
                (payload.imagesBase64?.length ?? 0),
            ),
    };
  };

  const handleGenerateFolderVisionTags = async (folder: PixivSmartFolder) => {
    if (visionTaggingTarget) return;
    const candidateUrls = selectRepresentativeImageUrls(
      folder.images.map((img) => img.previewUrl ?? img.url),
      6,
    );
    if (candidateUrls.length === 0) {
      setNotice({
        type: 'error',
        text: 'لا توجد صور محفوظة داخل هذا المجلد. يمكنك استخدام زر "تحليل صور من الجهاز" لتوليد وسوم إنجليزية من صورك.',
      });
      return;
    }

    setVisionTaggingTarget(folder.id);
    setNotice(null);
    try {
      const result = await requestEnglishVisionTags({
        imageUrls: candidateUrls,
        referer: folder.sourceUrl,
        folderTitle: folder.title,
      });

      const latestFolders = foldersRef.current;
      const latestFolder =
        latestFolders.find((f) => f.id === folder.id) ?? folder;
      const appliedTags = mergeOrReplaceFolderTags(
        latestFolder.tags,
        result.tags,
        visionApplyMode,
      );
      const nextFolders = updatePixivFolderTags(
        latestFolders,
        folder.id,
        appliedTags,
      );
      onChangeFolders(nextFolders);
      setNotice({
        type: 'success',
        text: `تم تحليل ${result.analyzedCount} صور بصرياً وتوليد ${result.tags.length} وسماً إنجليزياً مطابقاً لمواصفات الصور.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'تعذر تحليل صور المجلد بالذكاء الاصطناعي.',
      });
    } finally {
      setVisionTaggingTarget(null);
    }
  };

  const handleGenerateDraftVisionTags = async () => {
    if (!activeDraft || visionTaggingTarget) return;
    const candidateUrls = selectRepresentativeImageUrls(
      activeDraft.images.map((img) => img.previewUrl ?? img.url),
      6,
    );
    if (candidateUrls.length === 0) {
      setNotice({
        type: 'error',
        text: 'لا توجد صور في المسودة لتحليلها بالذكاء الاصطناعي.',
      });
      return;
    }

    setUserTookOverKeyboard(true);
    setVisionTaggingTarget('draft');
    setNotice(null);
    try {
      const result = await requestEnglishVisionTags({
        imageUrls: candidateUrls,
        referer: activeDraft.sourceUrl,
        folderTitle: draftTitle.trim() || activeDraft.extractedTitle,
      });
      setDraftTags((prev) =>
        mergeOrReplaceFolderTags(prev, result.tags, 'replace'),
      );
      setNotice({
        type: 'success',
        text: `تم تحليل ${result.analyzedCount} صور بصرياً واستبدال وسوم المسودة بـ ${result.tags.length} وسماً إنجليزياً دقيقاً.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'تعذر تحليل صور المسودة بالذكاء الاصطناعي.',
      });
    } finally {
      setVisionTaggingTarget(null);
    }
  };

  const handleLocalImagesVisionSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const fileList = e.target.files;
    e.target.value = '';
    if (!fileList || fileList.length === 0 || !activeFolder || visionTaggingTarget) {
      return;
    }

    const picked = Array.from(fileList).slice(0, 6);
    setVisionTaggingTarget(activeFolder.id);
    setNotice(null);
    try {
      const imagesBase64 = await Promise.all(
        picked.map(
          (file) =>
            new Promise<{ mimeType: string; data: string }>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  resolve({
                    mimeType: file.type || 'image/jpeg',
                    data: reader.result,
                  });
                } else {
                  reject(new Error('تعذر قراءة ملف الصورة.'));
                }
              };
              reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
              reader.readAsDataURL(file);
            }),
        ),
      );

      const result = await requestEnglishVisionTags({
        imagesBase64,
        folderTitle: activeFolder.title,
      });

      const latestFolders = foldersRef.current;
      const latestFolder =
        latestFolders.find((f) => f.id === activeFolder.id) ?? activeFolder;
      const appliedTags = mergeOrReplaceFolderTags(
        latestFolder.tags,
        result.tags,
        visionApplyMode,
      );
      onChangeFolders(
        updatePixivFolderTags(latestFolders, activeFolder.id, appliedTags),
      );
      setNotice({
        type: 'success',
        text: `تم تحليل ${result.analyzedCount} صور من جهازك بصرياً وتوليد ${result.tags.length} وسماً إنجليزياً مطابقاً.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'تعذر تحليل الصور المختارة بالذكاء الاصطناعي.',
      });
    } finally {
      setVisionTaggingTarget(null);
    }
  };

  const handleDeleteFolder = (folder: PixivSmartFolder) => {
    const next = deletePixivFolder(folders, folder.id);
    onChangeFolders(next);
    if (selectedFolderId === folder.id) {
      setSelectedFolderId(next[0]?.id ?? 'all');
    }
    setNotice({ type: 'success', text: `تم حذف مجلد "${folder.title}".` });
  };

  const handleDownloadFolderZip = async (folder: PixivSmartFolder) => {
    if (exportingZip) return;
    setExportingZip(true);
    setNotice(null);
    try {
      const entries: ZipInputFile[] = [];
      const dir = toSafeFolderDirName(folder.title);

      // Always include tags.txt inside the folder!
      entries.push({
        path: `${dir}/tags.txt`,
        content: buildPixivFolderTagsTxt(folder),
      });

      for (let i = 0; i < folder.images.length; i++) {
        const img = folder.images[i];
        try {
          const proxyUrl = buildProxyImageUrl(img.url, folder.sourceUrl);
          const res = await fetch(proxyUrl);
          if (!res.ok) continue;
          const bytes = new Uint8Array(await res.arrayBuffer());
          const mime = (res.headers.get('content-type') || '').toLowerCase();
          const ext = mime.includes('png')
            ? 'png'
            : mime.includes('webp')
              ? 'webp'
              : mime.includes('gif')
                ? 'gif'
                : 'jpg';
          const num = String(i + 1).padStart(2, '0');
          entries.push({
            path: `${dir}/${dir}_${num}.${ext}`,
            content: bytes,
          });
        } catch {
          // Skip unreachable image and continue packing others
        }
      }

      const zipBytes = buildZipArchive(entries);
      const blob = new Blob([zipBytes.buffer as ArrayBuffer], {
        type: 'application/zip',
      });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${dir}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);

      setNotice({
        type: 'success',
        text: `تم تنزيل مجلد "${folder.title}" كملف ZIP (${entries.length - 1} صورة + ملف tags.txt للوسوم).`,
      });
    } catch {
      setNotice({
        type: 'error',
        text: 'تعذر إنشاء ملف ZIP للمجلد.',
      });
    } finally {
      setExportingZip(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مجلد الصور والملفات — إنشاء مجلدات Pixiv والوسوم تلقائياً"
      data-testid="pixiv-files-modal"
      className="fixed inset-0 z-70 flex items-center justify-center bg-black/75 p-2.5 sm:p-4"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#121318] text-zinc-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-zinc-800 bg-[#171922] px-4 py-3.5 sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <FolderOpen
                className="h-5 w-5 shrink-0 text-sky-400"
                aria-hidden="true"
              />
              <h2 className="font-display truncate text-base font-bold text-white sm:text-lg">
                مجلد الصور والملفات (Pixiv AI)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">
              إنشاء مجلد تلقائي بعنوان منشور Pixiv من الكيبورد + حفظ جميع الصور والوسوم
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="files-new-folder-btn"
              onClick={() => {
                setManualCreateOpen((v) => !v);
                setNotice(null);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">مجلد جديد</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              data-testid="close-files-modal-btn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700 bg-[#232530] text-zinc-200 hover:bg-zinc-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Active AI Auto-Folder Creation Panel with Keyboard Auto-Typing */}
          {activeDraft && (
            <form
              data-testid="ai-auto-folder-creator"
              onSubmit={handleCommitActiveDraft}
              className="space-y-3.5 rounded-2xl border border-sky-500/40 bg-gradient-to-b from-sky-950/40 to-[#181B24] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles
                    className="h-4 w-4 text-sky-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-white">
                    إنشاء مجلد تلقائي لمنشور Pixiv
                  </h3>
                </div>
                <span
                  data-testid="ai-folder-typing-badge"
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300 ring-1 ring-sky-400/30"
                >
                  <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {typingStage === 'done'
                      ? 'تم الإنشاء والحفظ'
                      : typingStage === 'saving'
                        ? 'جاري حفظ الصور والوسوم...'
                        : userTookOverKeyboard
                          ? 'الكتابة عبر لوحة المفاتيح'
                          : 'جاري كتابة العنوان تلقائياً...'}
                  </span>
                </span>
              </div>

              {/* 4-Step Automation Checklist */}
              <div className="grid gap-1.5 text-[11px] sm:grid-cols-2">
                {[
                  {
                    done: true,
                    label: '1. استخراج عنوان المنشور والوسوم من Pixiv',
                  },
                  {
                    done:
                      typingStage === 'done' ||
                      typingStage === 'saving' ||
                      draftTitle.length > 0,
                    label: '2. كتابة عنوان المجلد تلقائياً في حقل الكيبورد',
                  },
                  {
                    done: activeDraft.images.length > 0,
                    label: `3. تجهيز جميع صور المنشور (${activeDraft.images.length} صورة)`,
                  },
                  {
                    done: draftTags.length > 0,
                    label: `4. استخراج وسوم Pixiv (${draftTags.length} وسم)`,
                  },
                ].map((step) => (
                  <div
                    key={step.label}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${
                      step.done
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                        : 'border-zinc-800 bg-[#121318] text-zinc-400'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        step.done ? 'text-emerald-400' : 'text-zinc-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{step.label}</span>
                  </div>
                ))}
              </div>

              {/* Auto-Typed Folder Title Input (Keyboard Ready) */}
              <div>
                <label
                  htmlFor="ai-folder-title-input"
                  className="mb-1 flex items-center justify-between text-xs font-semibold text-zinc-200"
                >
                  <span>عنوان المجلد (يُكتب تلقائياً ويمكنك التعديل بكيبوردك)</span>
                  <span dir="ltr" className="font-mono text-[10px] text-sky-400">
                    Downloads/OfoqImages/{toSafeFolderDirName(draftTitle || activeDraft.extractedTitle)}
                  </span>
                </label>
                <input
                  ref={titleInputRef}
                  id="ai-folder-title-input"
                  data-testid="ai-folder-title-input"
                  type="text"
                  dir="ltr"
                  lang="en"
                  inputMode="text"
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={100}
                  value={draftTitle}
                  onChange={(e) => {
                    setUserTookOverKeyboard(true);
                    setDraftTitle(e.target.value);
                  }}
                  placeholder="English folder title..."
                  className="h-11 w-full rounded-xl border border-sky-500/60 bg-[#121318] px-3.5 text-sm font-bold text-white focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>

              {/* Extracted Pixiv Tags Preview & Quick Add */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                    <Tag className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    <span>وسوم المجلد ({draftTags.length})</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeDraft.images.length > 0 && (
                      <button
                        type="button"
                        data-testid="draft-generate-ai-tags-btn"
                        disabled={visionTaggingTarget !== null}
                        onClick={() => void handleGenerateDraftVisionTags()}
                        className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 px-2.5 text-[11px] font-bold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
                      >
                        {visionTaggingTarget === 'draft' ? (
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-3 w-3 text-sky-300" aria-hidden="true" />
                        )}
                        <span>
                          {visionTaggingTarget === 'draft'
                            ? 'جاري تحليل الصور...'
                            : 'توليد وسوم إنجليزية بالذكاء AI'}
                        </span>
                      </button>
                    )}
                    {draftTags.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            formatPixivTagsText(draftTags, 'hashtags'),
                            'draft-tags',
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 hover:underline"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>{copiedKey === 'draft-tags' ? 'تم النسخ' : 'نسخ الوسوم'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div
                  ref={draftTagsListRef}
                  data-testid="ai-draft-tags-list"
                  className="flex flex-wrap gap-1.5"
                >
                  {draftTags.map((tag) => (
                    <span
                      key={tag}
                      dir="ltr"
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-[11px] font-medium text-sky-200"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        aria-label={`إزالة وسم ${tag}`}
                        onClick={() =>
                          setDraftTags((prev) => prev.filter((t) => t !== tag))
                        }
                        className="text-sky-300/70 hover:text-rose-400"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={newDraftTag}
                      maxLength={50}
                      onChange={(e) => setNewDraftTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (newDraftTag.trim()) {
                            setDraftTags((prev) =>
                              normalizePixivTags([...prev, newDraftTag]),
                            );
                            setNewDraftTag('');
                          }
                        }
                      }}
                      placeholder="+ إضافة وسم"
                      aria-label="إضافة وسم جديد"
                      className="h-7 w-28 rounded-lg border border-zinc-700 bg-[#121318] px-2 text-[11px] text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Preview Strip of Extracted Images */}
              {activeDraft.images.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {activeDraft.images.slice(0, 8).map((img) => (
                    <img
                      key={img.url}
                      src={
                        img.requiresProxyPreview
                          ? buildProxyImageUrl(
                              img.previewUrl ?? img.url,
                              activeDraft.sourceUrl,
                            )
                          : img.previewUrl ?? img.url
                      }
                      alt={img.alt ?? activeDraft.extractedTitle}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 object-cover"
                    />
                  ))}
                  {activeDraft.images.length > 8 && (
                    <span className="inline-flex h-14 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-[#121318] px-3 text-xs font-bold text-zinc-300">
                      +{activeDraft.images.length - 8}
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  ref={confirmCreateBtnRef}
                  type="submit"
                  data-testid="ai-confirm-create-folder-btn"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    إنشاء المجلد وحفظ ({activeDraft.images.length} صورة + {draftTags.length} وسم)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConsumePendingDraft?.();
                    setActiveDraft(null);
                  }}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-zinc-700 bg-[#232530] px-4 text-xs font-semibold text-zinc-300 hover:bg-zinc-700"
                >
                  إلغاء
                </button>
              </div>
            </form>
          )}

          {/* Notice Banner */}
          {notice && (
            <p
              role="status"
              data-testid="pixiv-files-notice"
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                notice.type === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
              }`}
            >
              {notice.text}
            </p>
          )}

          {/* Manual Create Folder Form */}
          {manualCreateOpen && (
            <form
              data-testid="manual-create-folder-form"
              onSubmit={handleManualCreateFolder}
              className="space-y-3 rounded-xl border border-zinc-700 bg-[#1A1C26] p-4"
            >
              <h3 className="text-xs font-bold text-white">إنشاء مجلد جديد في الملفات</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="عنوان المجلد..."
                  aria-label="عنوان المجلد الجديد"
                  className="h-10 rounded-xl border border-zinc-700 bg-[#121318] px-3 text-xs text-white focus:border-sky-500 focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={manualAuthor}
                  onChange={(e) => setManualAuthor(e.target.value)}
                  placeholder="اسم المؤلف / الفنان (اختياري)..."
                  aria-label="اسم المؤلف"
                  className="h-10 rounded-xl border border-zinc-700 bg-[#121318] px-3 text-xs text-white focus:border-sky-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={manualTagsInput}
                  onChange={(e) => setManualTagsInput(e.target.value)}
                  placeholder="الوسوم (مثال: أنمي، خلفيات، Pixiv)"
                  aria-label="وسوم المجلد"
                  className="h-10 rounded-xl border border-zinc-700 bg-[#121318] px-3 text-xs text-white focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setManualCreateOpen(false)}
                  className="h-9 rounded-lg border border-zinc-700 px-3 text-xs text-zinc-300"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#2563EB] px-4 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>حفظ المجلد</span>
                </button>
              </div>
            </form>
          )}

          {/* Search & Filter Bar (by Tag or Author) */}
          {folders.length > 0 && (
            <div
              data-testid="files-search-filter-bar"
              className="space-y-2.5 rounded-2xl border border-zinc-800 bg-[#171923] p-3"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    data-testid="files-folder-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بعنوان المجلد أو الوسم (#tag) أو اسم المؤلف..."
                    aria-label="بحث في المجلدات حسب الوسوم أو اسم المؤلف"
                    className="h-9 w-full rounded-xl border border-zinc-700 bg-[#121318] pl-8 pr-9 text-xs text-white placeholder:text-zinc-500 focus:border-sky-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="مسح البحث"
                      className="absolute left-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex items-center">
                    <User
                      className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-sky-400"
                      aria-hidden="true"
                    />
                    <select
                      data-testid="files-author-filter-select"
                      aria-label="فلترة المجلدات حسب اسم المؤلف"
                      value={selectedAuthorFilter}
                      onChange={(e) => setSelectedAuthorFilter(e.target.value)}
                      className="h-9 rounded-xl border border-zinc-700 bg-[#121318] pl-3 pr-8 text-xs text-zinc-200 focus:border-sky-500 focus:outline-none"
                    >
                      <option value="">
                        كل المؤلفين ({uniqueAuthors.length})
                      </option>
                      {uniqueAuthors.map((item) => (
                        <option key={item.author} value={item.author}>
                          {item.author} ({item.count})
                        </option>
                      ))}
                    </select>
                  </div>

                  {onToggleAutoCreateImgbbAlbum && (
                    <button
                      type="button"
                      data-testid="files-auto-imgbb-toggle"
                      onClick={onToggleAutoCreateImgbbAlbum}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[11px] font-bold transition-colors ${
                        autoCreateImgbbAlbum
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                          : 'border-zinc-700 bg-[#1E202B] text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {autoCreateImgbbAlbum
                          ? 'مزامنة ألبوم ImgBB: مفعّل'
                          : 'مزامنة ألبوم ImgBB تلقائياً'}
                      </span>
                    </button>
                  )}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      data-testid="files-clear-filters-btn"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTagFilter(null);
                        setSelectedAuthorFilter('');
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/10 px-2.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                      <span>مسح الفلتر</span>
                    </button>
                  )}
                </div>
              </div>

              {uniqueTags.length > 0 && (
                <div
                  data-testid="files-tag-filter-strip"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400">
                    <Tag className="h-3 w-3 text-sky-400" aria-hidden="true" />
                    <span>فلترة بالوسوم:</span>
                  </span>
                  {uniqueTags.map((item) => {
                    const active =
                      selectedTagFilter?.toLowerCase() === item.tag.toLowerCase();
                    return (
                      <button
                        key={item.tag}
                        type="button"
                        data-testid={`files-tag-filter-${item.tag}`}
                        onClick={() =>
                          setSelectedTagFilter(active ? null : item.tag)
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-sky-400 bg-sky-500/25 text-white'
                            : 'border-zinc-700/80 bg-[#121318] text-sky-300 hover:border-sky-500/50 hover:bg-sky-500/10'
                        }`}
                      >
                        <Hash className="h-2.5 w-2.5 opacity-80" aria-hidden="true" />
                        <span>{item.tag}</span>
                        <span className="text-[10px] opacity-70">({item.count})</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Folders Chip Bar */}
          <div
            data-testid="pixiv-folders-strip"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              data-testid="files-folder-all"
              onClick={() => setSelectedFolderId('all')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ${
                selectedFolderId === 'all'
                  ? 'bg-sky-500 text-zinc-950'
                  : 'border border-zinc-700 bg-[#1B1D27] text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <Images className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                الكل ({filteredFolders.reduce((acc, f) => acc + f.images.length, 0)})
              </span>
            </button>

            {filteredFolders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                data-testid={`files-folder-chip-${folder.id}`}
                onClick={() => {
                  setSelectedFolderId(folder.id);
                  setEditingFolderId(null);
                  setEditingTagsFolderId(null);
                }}
                className={`inline-flex min-h-[36px] max-w-full items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ${
                  selectedFolderId === folder.id
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-zinc-700 bg-[#1B1D27] text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="max-w-[180px] truncate">{folder.title}</span>
                <span className="opacity-80">({folder.images.length})</span>
              </button>
            ))}

            {folders.length > 0 && filteredFolders.length === 0 && (
              <span
                data-testid="files-no-filter-matches"
                className="text-xs text-amber-300"
              >
                لا توجد مجلدات مطابقة للبحث أو الفلتر المحدد.
              </span>
            )}
          </div>

          {/* Selected Folder Details, Title Editor & Extracted Pixiv Tags */}
          {activeFolder && (
            <div
              data-testid="selected-pixiv-folder-panel"
              className="space-y-3 rounded-2xl border border-zinc-800 bg-[#1A1C26] p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-1">
                  {editingFolderId === activeFolder.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        data-testid="rename-pixiv-folder-input"
                        value={editTitleDraft}
                        maxLength={100}
                        onChange={(e) => setEditTitleDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveRename(activeFolder.id);
                          }
                        }}
                        aria-label="تعديل عنوان المجلد"
                        className="h-9 flex-1 rounded-lg border border-sky-500 bg-[#121318] px-3 text-xs font-bold text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        data-testid="save-pixiv-folder-rename-btn"
                        onClick={() => handleSaveRename(activeFolder.id)}
                        className="h-9 rounded-lg bg-emerald-500 px-3 text-xs font-bold text-zinc-950"
                      >
                        حفظ
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingFolderId(null)}
                        className="h-9 rounded-lg border border-zinc-700 px-2.5 text-xs text-zinc-300"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <h3
                      data-testid="selected-pixiv-folder-title"
                      className="text-sm font-bold text-white"
                    >
                      {activeFolder.title}
                    </h3>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                    {activeFolder.author && <span>الفنان: {activeFolder.author}</span>}
                    <span dir="ltr" className="font-mono text-zinc-500">
                      Downloads/OfoqImages/{activeFolder.safeDirName}
                    </span>
                    {onNavigateUrl && activeFolder.sourceUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateUrl(activeFolder.sourceUrl);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-sky-400 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span>فتح المنشور</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="download-pixiv-folder-zip-btn"
                    disabled={exportingZip}
                    onClick={() => void handleDownloadFolderZip(activeFolder)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 text-[11px] font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                  >
                    {exportingZip ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>تنزيل ZIP + الوسوم</span>
                  </button>

                  {onOpenImgbbWithFolder && (
                    <button
                      type="button"
                      data-testid="create-imgbb-album-from-folder-btn"
                      onClick={() => onOpenImgbbWithFolder(activeFolder)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/20"
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {activeFolder.images.length > 0
                          ? `رفع المجلد لألبوم ImgBB (${activeFolder.images.length})`
                          : 'إنشاء ألبوم ImgBB'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="rename-pixiv-folder-btn"
                    onClick={() => {
                      setEditingFolderId(activeFolder.id);
                      setEditTitleDraft(activeFolder.title);
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-700 bg-[#232530] px-2.5 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                  >
                    <Edit3 className="h-3 w-3" aria-hidden="true" />
                    <span>تعديل العنوان</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteFolder(activeFolder)}
                    aria-label={`حذف مجلد ${activeFolder.title}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>

              {/* Folder Tags Section */}
              <div className="space-y-2.5 border-t border-zinc-800 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                    <Tag className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    <span>وسوم المجلد ({activeFolder.tags.length})</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      ref={localVisionInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      className="hidden"
                      onChange={(e) => void handleLocalImagesVisionSelect(e)}
                    />
                    <button
                      type="button"
                      data-testid="generate-ai-vision-tags-btn"
                      disabled={
                        visionTaggingTarget !== null ||
                        autoTaggingFolderId === activeFolder.id ||
                        activeFolder.images.length === 0
                      }
                      onClick={() => void handleGenerateFolderVisionTags(activeFolder)}
                      title="تحليل صور المجلد بالرؤية الذكية وتوليد وسوم إنجليزية مطابقة لمواصفات الصور"
                      className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-sky-500/60 bg-sky-500/20 px-2.5 text-[11px] font-bold text-sky-200 hover:bg-sky-500/30 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {visionTaggingTarget === activeFolder.id ||
                      autoTaggingFolderId === activeFolder.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3 w-3 text-sky-300" aria-hidden="true" />
                      )}
                      <span>
                        {visionTaggingTarget === activeFolder.id ||
                        autoTaggingFolderId === activeFolder.id
                          ? 'جاري تحليل الصور...'
                          : 'توليد وسوم إنجليزية بالذكاء AI'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="upload-local-images-vision-tags-btn"
                      disabled={visionTaggingTarget !== null}
                      onClick={() => localVisionInputRef.current?.click()}
                      title="اختيار مجموعة صور من جهازك لتحليلها وتوليد وسوم إنجليزية لها"
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-zinc-700 bg-[#232530] px-2 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700 disabled:opacity-45"
                    >
                      <ImagePlus className="h-3 w-3 text-sky-400" aria-hidden="true" />
                      <span>من الجهاز</span>
                    </button>

                    <div
                      role="group"
                      aria-label="طريقة تطبيق وسوم الذكاء الاصطناعي"
                      className="inline-flex h-7 overflow-hidden rounded-lg border border-zinc-700 bg-[#121318] text-[10px] font-semibold"
                    >
                      <button
                        type="button"
                        data-testid="vision-mode-replace-btn"
                        onClick={() => setVisionApplyMode('replace')}
                        className={`px-2 transition-colors ${
                          visionApplyMode === 'replace'
                            ? 'bg-sky-600 text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        إنجليزي فقط
                      </button>
                      <button
                        type="button"
                        data-testid="vision-mode-merge-btn"
                        onClick={() => setVisionApplyMode('merge')}
                        className={`px-2 transition-colors ${
                          visionApplyMode === 'merge'
                            ? 'bg-sky-600 text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        دمج
                      </button>
                    </div>

                    {activeFolder.tags.length > 0 && (
                      <button
                        type="button"
                        data-testid="copy-folder-tags-btn"
                        onClick={() =>
                          void handleCopy(
                            formatPixivTagsText(activeFolder.tags, 'hashtags'),
                            `tags-${activeFolder.id}`,
                          )
                        }
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-zinc-700 bg-[#232530] px-2 text-[11px] font-medium text-sky-300 hover:bg-zinc-700"
                      >
                        {copiedKey === `tags-${activeFolder.id}` ? (
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>
                          {copiedKey === `tags-${activeFolder.id}`
                            ? 'تم النسخ'
                            : 'نسخ الكل'}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTagsFolderId(
                          editingTagsFolderId === activeFolder.id
                            ? null
                            : activeFolder.id,
                        );
                        setEditTagsDraft(activeFolder.tags.join(', '));
                      }}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-zinc-700 bg-[#232530] px-2 text-[11px] text-zinc-300 hover:bg-zinc-700"
                    >
                      <Edit3 className="h-3 w-3" aria-hidden="true" />
                      <span>تعديل</span>
                    </button>
                  </div>
                </div>

                {editingTagsFolderId === activeFolder.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editTagsDraft}
                      onChange={(e) => setEditTagsDraft(e.target.value)}
                      placeholder="افصل بين الوسوم بفاصلة..."
                      aria-label="تعديل وسوم المجلد"
                      className="h-9 flex-1 rounded-lg border border-sky-500 bg-[#121318] px-3 text-xs text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveTags(activeFolder.id)}
                      className="h-9 rounded-lg bg-emerald-500 px-3 text-xs font-bold text-zinc-950"
                    >
                      حفظ
                    </button>
                  </div>
                ) : activeFolder.tags.length > 0 ? (
                  <div
                    data-testid="selected-folder-tags-list"
                    className="flex flex-wrap gap-1.5"
                  >
                    {activeFolder.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => void handleCopy(`#${tag}`, `tag-${tag}`)}
                        title="اضغط لنسخ الوسم"
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-[#121318] px-2.5 py-1 text-[11px] font-medium text-sky-300 hover:border-sky-500/50 hover:bg-sky-500/10"
                      >
                        <Hash className="h-3 w-3 text-sky-500" aria-hidden="true" />
                        <span>{tag}</span>
                        {copiedKey === `tag-${tag}` && (
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-zinc-500">
                    لا توجد وسوم مسجلة لهذا المجلد بعد.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Images Grid inside Selected Folder / All Folders */}
          {visibleImages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#171922] px-4 py-10 text-center">
              <FolderOpen
                className="mx-auto mb-2.5 h-9 w-9 text-zinc-600"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-zinc-300">
                {folders.length === 0
                  ? 'لا توجد مجلدات Pixiv محفوظة بعد.'
                  : 'هذا المجلد لا يحتوي على صور بعد.'}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                افتح أي منشور صور في Pixiv ثم اضغط زر «AI تلقائي» ← «إنشاء مجلد Pixiv» لاستخراج العنوان والصور والوسوم تلقائياً.
              </p>
            </div>
          ) : (
            <div
              data-testid="pixiv-files-images-grid"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
            >
              {visibleImages.map((img, idx) => (
                <div
                  key={img.url}
                  className="overflow-hidden rounded-xl border border-zinc-800 bg-[#1A1C26]"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#121318]">
                    <img
                      src={
                        img.requiresProxyPreview
                          ? buildProxyImageUrl(
                              img.previewUrl ?? img.url,
                              activeFolder?.sourceUrl ?? 'https://www.pixiv.net/',
                            )
                          : img.previewUrl ?? img.url
                      }
                      alt={img.alt ?? `صورة ${idx + 1}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 px-2.5 py-2 text-[11px] text-zinc-300">
                    <span className="truncate font-medium">
                      {img.width && img.height
                        ? `${img.width}×${img.height}`
                        : `صورة #${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(img.url, `img-${img.url}`)}
                      aria-label={`نسخ رابط صورة ${idx + 1}`}
                      className="inline-flex h-6 items-center gap-1 rounded border border-zinc-700 bg-[#232530] px-1.5 text-[10px] text-zinc-200 hover:bg-zinc-700"
                    >
                      {copiedKey === `img-${img.url}` ? (
                        <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
