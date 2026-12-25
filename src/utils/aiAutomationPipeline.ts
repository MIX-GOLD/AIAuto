import type { AiAutoMode } from './pixivAutoFolder';
import {
  buildQuickStepPageUrl,
  type AiAutoPageDirection,
} from './pixivBookmarksCleaner';

export interface AiAutomationFlags {
  aiAutoCleanEnabled: boolean;
  aiAutoFolderEnabled: boolean;
  aiAutoImgbbAlbumEnabled: boolean;
  aiAutoMode: AiAutoMode;
  aiPageDirection: AiAutoPageDirection;
}

export type AiAutomationToggleAction =
  | 'toggle_auto_clean'
  | 'toggle_auto_folder'
  | 'toggle_imgbb_album'
  | 'enable_all_linked'
  | 'disable_all_linked';

export interface AiAutomationToggleResult {
  next: AiAutomationFlags;
  toastAr: string;
}

export type AiPipelineStage =
  | 'idle'
  | 'scanning_clean'
  | 'extracting_folder'
  | 'creating_imgbb_album'
  | 'generating_english_tags'
  | 'uploading_batch'
  | 'completed_advancing';

export interface AiAutomationChainStatus {
  activeCount: number;
  totalCount: 3;
  isAnyActive: boolean;
  isFolderChainActive: boolean;
  isFullyLinked: boolean;
  buttonLabelAr: string;
  stages: {
    clean: boolean;
    folder: boolean;
    imgbbAlbum: boolean;
    englishTags: boolean;
    batchUpload: boolean;
    autoAdvance: boolean;
  };
}

/**
 * Single deterministic toggle-linking rules shared between Web and Android.
 * Ensures downstream automation stages (ImgBB album + English tags + batch upload)
 * are never left orphaned without their prerequisite folder stage.
 */
export function resolveLinkedToggleFlags(
  current: AiAutomationFlags,
  action: AiAutomationToggleAction,
): AiAutomationToggleResult {
  switch (action) {
    case 'toggle_auto_clean': {
      const nextClean = !current.aiAutoCleanEnabled;
      const next: AiAutomationFlags = {
        ...current,
        aiAutoCleanEnabled: nextClean,
        aiAutoMode: nextClean ? 'clean_deleted' : current.aiAutoMode,
      };
      return {
        next,
        toastAr: nextClean
          ? current.aiAutoFolderEnabled && current.aiAutoImgbbAlbumEnabled
            ? 'تم تفعيل السلسلة الكاملة المرتبطة (تنظيف + مجلد + ألبوم ImgBB + وسوم إنجليزية)'
            : 'تم تفعيل التلقائي AI للعثور على الصور المحذوفة وإزالة زر القلب'
          : 'تم إيقاف تنظيف الصور المحذوفة AI',
      };
    }

    case 'toggle_auto_folder': {
      const nextFolder = !current.aiAutoFolderEnabled;
      const next: AiAutomationFlags = nextFolder
        ? {
            ...current,
            aiAutoFolderEnabled: true,
            aiAutoImgbbAlbumEnabled: true,
            aiAutoMode: 'create_folder',
          }
        : {
            ...current,
            aiAutoFolderEnabled: false,
            aiAutoImgbbAlbumEnabled: false,
          };
      return {
        next,
        toastAr: nextFolder
          ? 'تم تفعيل سلسلة مجلد Pixiv المرتبطة تلقائياً (إنشاء مجلد + ألبوم ImgBB + وسوم إنجليزية + رفع)'
          : 'تم إيقاف إنشاء مجلد Pixiv وألبوم ImgBB التلقائيين',
      };
    }

    case 'toggle_imgbb_album': {
      const nextImgbb = !current.aiAutoImgbbAlbumEnabled;
      const next: AiAutomationFlags = nextImgbb
        ? {
            ...current,
            aiAutoFolderEnabled: true,
            aiAutoImgbbAlbumEnabled: true,
            aiAutoMode: 'create_folder',
          }
        : {
            ...current,
            aiAutoImgbbAlbumEnabled: false,
          };
      return {
        next,
        toastAr: nextImgbb
          ? 'تم ربط وتفعيل ألبوم ImgBB التلقائي مع مجلد Pixiv والوسوم الإنجليزية والرفع'
          : 'تم إيقاف إنشاء ألبوم ImgBB التلقائي (يبقى إنشاء المجلد المحلي فقط)',
      };
    }

    case 'enable_all_linked': {
      const nextDir: AiAutoPageDirection =
        current.aiPageDirection === 'off' ? 'next' : current.aiPageDirection;
      return {
        next: {
          aiAutoCleanEnabled: true,
          aiAutoFolderEnabled: true,
          aiAutoImgbbAlbumEnabled: true,
          aiAutoMode: 'create_folder',
          aiPageDirection: nextDir,
        },
        toastAr:
          'تم ربط وتفعيل جميع أنواع الأتمتة معاً (تنظيف + مجلد + ألبوم ImgBB + وسوم إنجليزية + رفع + التالي)',
      };
    }

    case 'disable_all_linked': {
      return {
        next: {
          aiAutoCleanEnabled: false,
          aiAutoFolderEnabled: false,
          aiAutoImgbbAlbumEnabled: false,
          aiAutoMode: current.aiAutoMode,
          aiPageDirection: 'off',
        },
        toastAr: 'تم إيقاف جميع مراحل الأتمتة المرتبطة',
      };
    }
  }
}

export function getAutomationChainStatus(
  flags: AiAutomationFlags,
): AiAutomationChainStatus {
  const clean = Boolean(flags.aiAutoCleanEnabled);
  const folder = Boolean(flags.aiAutoFolderEnabled);
  const imgbbAlbum = Boolean(flags.aiAutoImgbbAlbumEnabled);
  const autoAdvance = clean && flags.aiPageDirection !== 'off';

  const activeCount = (clean ? 1 : 0) + (folder ? 1 : 0) + (imgbbAlbum ? 1 : 0);
  const isFolderChainActive = folder && imgbbAlbum;
  const isFullyLinked = clean && folder && imgbbAlbum;
  const isAnyActive = activeCount > 0;

  let buttonLabelAr = 'AI تلقائي';
  if (isFullyLinked) {
    buttonLabelAr = 'AI · الكل';
  } else if (isFolderChainActive) {
    buttonLabelAr = 'AI · مجلد+ImgBB';
  } else if (clean && folder) {
    buttonLabelAr = 'AI · الكل';
  } else if (folder) {
    buttonLabelAr = 'AI · مجلد';
  } else if (imgbbAlbum) {
    buttonLabelAr = 'AI · ImgBB';
  } else if (clean) {
    buttonLabelAr =
      flags.aiPageDirection === 'next'
        ? 'AI · التالي'
        : flags.aiPageDirection === 'prev'
          ? 'AI · السابق'
          : 'AI · تنظيف';
  }

  return {
    activeCount,
    totalCount: 3,
    isAnyActive,
    isFolderChainActive,
    isFullyLinked,
    buttonLabelAr,
    stages: {
      clean,
      folder,
      imgbbAlbum,
      englishTags: imgbbAlbum,
      batchUpload: imgbbAlbum,
      autoAdvance,
    },
  };
}

export interface PostBatchActionInput {
  aiAutoCleanEnabled: boolean;
  aiAutoFolderEnabled: boolean;
  aiAutoImgbbAlbumEnabled: boolean;
  aiPageDirection: AiAutoPageDirection;
  uploadedCount: number;
  skippedCount: number;
  failedCount: number;
  currentUrl: string;
}

export interface PostBatchActionResult {
  action: 'stay_open' | 'complete_only' | 'advance_page';
  shouldCloseModal: boolean;
  nextUrl: string | null;
  toastAr: string;
}

/**
 * Determines what the automation chain should do once an ImgBB batch upload finishes.
 * - Never auto-closes if any item failed (so the user can retry).
 * - When chained under AI Auto Folder / ImgBB, closes cleanly and optionally advances
 *   to the next/previous Pixiv page if AI Auto Clean + page direction are active.
 */
export function resolvePostBatchAction(
  input: PostBatchActionInput,
): PostBatchActionResult {
  const {
    aiAutoCleanEnabled,
    aiAutoFolderEnabled,
    aiAutoImgbbAlbumEnabled,
    aiPageDirection,
    uploadedCount,
    skippedCount,
    failedCount,
    currentUrl,
  } = input;

  if (failedCount > 0) {
    return {
      action: 'stay_open',
      shouldCloseModal: false,
      nextUrl: null,
      toastAr: `تم رفع ${uploadedCount} · تخطي ${skippedCount} · فشل ${failedCount} — بقيت النافذة مفتوحة لإعادة المحاولة`,
    };
  }

  const isChained = aiAutoFolderEnabled || aiAutoImgbbAlbumEnabled;
  const summaryParts: string[] = [];
  if (uploadedCount > 0) summaryParts.push(`رفع ${uploadedCount} صورة جديدة`);
  if (skippedCount > 0) summaryParts.push(`تخطي ${skippedCount} مرفوعة مسبقاً`);
  const summaryText =
    summaryParts.length > 0 ? summaryParts.join(' · ') : 'اكتملت المزامنة';

  if (isChained && aiAutoCleanEnabled && aiPageDirection !== 'off') {
    const nextUrl = buildQuickStepPageUrl(currentUrl, aiPageDirection);
    if (nextUrl) {
      return {
        action: 'advance_page',
        shouldCloseModal: true,
        nextUrl,
        toastAr: `اكتملت السلسلة (${summaryText}) — جاري الانتقال تلقائياً إلى الصفحة ${aiPageDirection === 'prev' ? 'السابقة' : 'التالية'}...`,
      };
    }
  }

  if (isChained) {
    return {
      action: 'complete_only',
      shouldCloseModal: true,
      nextUrl: null,
      toastAr: `اكتملت السلسلة التلقائية (${summaryText}) بنجاح!`,
    };
  }

  return {
    action: 'complete_only',
    shouldCloseModal: false,
    nextUrl: null,
    toastAr: `تمت العملية (${summaryText}) بنجاح!`,
  };
}

export interface AutoDownloadOptionStep {
  step: 1 | 2 | 3;
  field: 'priority' | 'filenameMode' | 'outputFormat';
  value: 'order' | 'custom' | 'original';
  labelAr: string;
  testId: string;
}

/**
 * Exact deterministic option selection sequence inside the "خيار التحميل" sheet:
 * 1) أولوية ترتيب الصور (order)
 * 2) اسم الملف -> مخصص (custom, English prefix)
 * 3) امتداد الملف -> أصلي مطابق لصورة الموقع (original)
 */
export const AI_AUTO_DOWNLOAD_OPTIONS_SEQUENCE: readonly AutoDownloadOptionStep[] =
  [
    {
      step: 1,
      field: 'priority',
      value: 'order',
      labelAr: 'أولوية ترتيب الصور',
      testId: 'priority-order-option',
    },
    {
      step: 2,
      field: 'filenameMode',
      value: 'custom',
      labelAr: 'مخصص',
      testId: 'filename-mode-custom',
    },
    {
      step: 3,
      field: 'outputFormat',
      value: 'original',
      labelAr: 'أصلي (مطابق لصورة الموقع)',
      testId: 'output-ext-original',
    },
  ] as const;

export function buildEnglishCustomFilenamePrefix(
  rawTitle: string,
  rawTags: string[] = [],
  fallbackId = '',
): string {
  const cleanTokens = (value: string): string[] =>
    value
      .replace(/[^\x20-\x7E]+/g, ' ')
      .replace(/[^A-Za-z0-9\s_-]+/g, ' ')
      .split(/[\s_-]+/)
      .map((part) => part.trim().toLowerCase())
      .filter((part) => part.length >= 2 && /[a-z]/.test(part));

  const seen = new Set<string>();
  const picked: string[] = [];

  for (const token of cleanTokens(rawTitle)) {
    if (!seen.has(token)) {
      seen.add(token);
      picked.push(token);
    }
    if (picked.length >= 3) break;
  }

  if (picked.length < 2) {
    for (const tag of rawTags) {
      for (const token of cleanTokens(tag)) {
        if (!seen.has(token)) {
          seen.add(token);
          picked.push(token);
        }
        if (picked.length >= 3) break;
      }
      if (picked.length >= 3) break;
    }
  }

  if (picked.length > 0) {
    return `${picked.join('_')}_`;
  }

  const safeId = fallbackId.replace(/[^A-Za-z0-9]+/g, '');
  return safeId ? `pixiv_${safeId}_` : 'pixiv_artwork_';
}

export interface AutoPostOptionsStep {
  step: number;
  id: 'choose_folder' | 'imgbb_cloud' | 'create_new_album';
  labelAr: string;
  testId: string;
}

/**
 * Exact deterministic sequence AFTER the 3 download options are locked:
 * 4) اختيار مجلد الحفظ (options-choose-folder-btn)
 * 5) ImgBB سحابي (حفظ + فتح ImgBB) (folder-card-imgbb)
 * 6) + إنشاء ألبوم ImgBB جديد (batch-imgbb-new-album-btn) — English title, tags after upload
 */
export const AI_AUTO_POST_OPTIONS_IMGBB_STEPS: readonly AutoPostOptionsStep[] = [
  {
    step: 4,
    id: 'choose_folder',
    labelAr: 'اختيار مجلد الحفظ',
    testId: 'options-choose-folder-btn',
  },
  {
    step: 5,
    id: 'imgbb_cloud',
    labelAr: 'ImgBB سحابي (حفظ + فتح ImgBB)',
    testId: 'folder-card-imgbb',
  },
  {
    step: 6,
    id: 'create_new_album',
    labelAr: '+ إنشاء ألبوم ImgBB جديد',
    testId: 'batch-imgbb-new-album-btn',
  },
] as const;

export function buildEnglishAlbumTitleFromPrefix(
  prefix: string,
  fallbackId = '',
): string {
  const cleaned = prefix
    .replace(/[^\x20-\x7E]+/g, ' ')
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 60);
  }
  const safeId = fallbackId.replace(/[^A-Za-z0-9]+/g, '');
  return safeId ? `Pixiv ${safeId}` : 'Pixiv Artwork';
}

/**
 * Returns ONLY image IDs/keys present in currentIds that were NOT in existingIds.
 * Used after ImgBB upload completes so old profile photos are never mixed with the new batch.
 */
export function diffNewlyUploadedImageIds(
  existingIds: readonly string[],
  currentIds: readonly string[],
  expectedCount?: number,
): string[] {
  const oldSet = new Set(existingIds.map((id) => id.trim()).filter(Boolean));
  const seen = new Set<string>();
  const fresh: string[] = [];

  for (const raw of currentIds) {
    const id = raw.trim();
    if (!id || oldSet.has(id) || seen.has(id)) continue;
    seen.add(id);
    fresh.push(id);
    if (typeof expectedCount === 'number' && expectedCount > 0 && fresh.length >= expectedCount) {
      break;
    }
  }

  return fresh;
}


