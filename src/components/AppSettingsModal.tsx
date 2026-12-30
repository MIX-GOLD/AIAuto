import React, { useEffect, useMemo, useState } from 'react';
import {
  Bug,
  Check,
  Copy,
  Download,
  Info,
  KeyRound,
  Settings,
  ShieldCheck,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import {
  APP_BUILD_METADATA,
  IMGBB_ALBUMS_STORAGE_KEY,
  IMGBB_HISTORY_STORAGE_KEY,
  buildDebugSummaryText,
  exportAppBackupJson,
  loadGalleryPreferencesFromStorage,
  loadImgbbHistoryFromStorage,
  parseAppBackupJson,
  saveGalleryPreferencesToStorage,
  type RestoredAppBackup,
  type UserAppSettings,
} from '../utils/appSettings';
import {
  loadImgbbAlbumsFromStorage,
  saveImgbbAlbumsToStorage,
} from '../utils/imgbbClient';
import {
  loadAiCleanedLogFromStorage,
  loadBookmarksFromStorage,
  loadHistoryFromStorage,
  loadRecentClosedFromStorage,
  saveAiCleanedLogToStorage,
  saveBookmarksToStorage,
  saveHistoryToStorage,
  saveRecentClosedFromStorage,
} from '../utils/browserData';
import {
  loadPixivFoldersFromStorage,
  savePixivFoldersToStorage,
} from '../utils/pixivAutoFolder';

interface AppSettingsModalProps {
  settings: UserAppSettings;
  onUpdateSettings: (next: UserAppSettings) => void;
  aiAutoCleanEnabled?: boolean;
  onToggleAiAutoClean?: () => void;
  onBackupRestored?: (restored: RestoredAppBackup) => void;
  onOpenMobileApp: () => void;
  onClose: () => void;
}

export const AppSettingsModal: React.FC<AppSettingsModalProps> = ({
  settings,
  onUpdateSettings,
  aiAutoCleanEnabled = false,
  onToggleAiAutoClean,
  onBackupRestored,
  onOpenMobileApp,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'debug' | 'general'>('debug');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [backupCounts, setBackupCounts] = useState(() => ({
    imgbbHistory: loadImgbbHistoryFromStorage().length,
    imgbbAlbums: loadImgbbAlbumsFromStorage().length,
    folders: loadPixivFoldersFromStorage().length,
    bookmarks: loadBookmarksFromStorage().length,
    visits: loadHistoryFromStorage().length,
    recentClosed: loadRecentClosedFromStorage().length,
    aiCleanedLog: loadAiCleanedLogFromStorage().length,
  }));
  const imgbbCount = backupCounts.imgbbHistory;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const runtimeInfo = useMemo(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const isStandalone =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & { standalone?: boolean })
          .standalone === true);

    return {
      origin,
      displayMode: (isStandalone ? 'standalone' : 'browser') as
        | 'standalone'
        | 'browser',
      userAgent:
        typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    };
  }, []);

  const debugSummaryText = useMemo(
    () =>
      buildDebugSummaryText({
        origin: runtimeInfo.origin,
        displayMode: runtimeInfo.displayMode,
        savedImgbbCount: imgbbCount,
        userAgent: runtimeInfo.userAgent,
      }),
    [runtimeInfo, imgbbCount],
  );

  const handleCopy = async (value: string, id: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const refreshBackupCounts = () => {
    setBackupCounts({
      imgbbHistory: loadImgbbHistoryFromStorage().length,
      imgbbAlbums: loadImgbbAlbumsFromStorage().length,
      folders: loadPixivFoldersFromStorage().length,
      bookmarks: loadBookmarksFromStorage().length,
      visits: loadHistoryFromStorage().length,
      recentClosed: loadRecentClosedFromStorage().length,
      aiCleanedLog: loadAiCleanedLogFromStorage().length,
    });
  };

  const handleExportBackup = () => {
    setBackupNotice(null);
    const imgbbHistory = loadImgbbHistoryFromStorage();
    const imgbbAlbums = loadImgbbAlbumsFromStorage();
    const galleryPrefs = loadGalleryPreferencesFromStorage();
    const folders = loadPixivFoldersFromStorage();
    const bookmarks = loadBookmarksFromStorage();
    const visits = loadHistoryFromStorage();
    const recentClosed = loadRecentClosedFromStorage();
    const aiCleanedLog = loadAiCleanedLogFromStorage();
    const json = exportAppBackupJson(
      settings,
      imgbbHistory,
      new Date().toISOString(),
      imgbbAlbums,
      { galleryPrefs, folders, bookmarks, visits, recentClosed, aiCleanedLog },
    );
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ofoq-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    refreshBackupCounts();
    setBackupNotice({
      type: 'success',
      text: `تم تصدير النسخة الموحدة بنجاح (${imgbbAlbums.length} ألبوم، ${folders.length} مجلد، ${bookmarks.length} إشارة، ${visits.length} زيارة، ${imgbbHistory.length} رابط ImgBB، ${aiCleanedLog.length} سجل تنظيف).`,
    });
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupNotice(null);

    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (typeof reader.result !== 'string') {
          throw new Error('تعذر قراءة الملف.');
        }
        const restored = parseAppBackupJson(reader.result);
        onUpdateSettings(restored.settings);
        try {
          localStorage.setItem(
            IMGBB_HISTORY_STORAGE_KEY,
            JSON.stringify(restored.imgbbHistory),
          );
          if (restored.presentSections.galleryPrefs && restored.galleryPrefs) {
            saveGalleryPreferencesToStorage(restored.galleryPrefs);
          }
          if (restored.presentSections.imgbbAlbums) {
            if (restored.imgbbAlbums.length > 0) {
              saveImgbbAlbumsToStorage(restored.imgbbAlbums);
            } else {
              localStorage.removeItem(IMGBB_ALBUMS_STORAGE_KEY);
            }
          }
          if (restored.presentSections.folders) {
            savePixivFoldersToStorage(restored.folders);
          }
          if (restored.presentSections.bookmarks) {
            saveBookmarksToStorage(restored.bookmarks);
          }
          if (restored.presentSections.visits) {
            saveHistoryToStorage(restored.visits);
          }
          if (restored.presentSections.recentClosed) {
            saveRecentClosedFromStorage(restored.recentClosed);
          }
          if (restored.presentSections.aiCleanedLog) {
            saveAiCleanedLogToStorage(restored.aiCleanedLog);
          }
        } catch {
          // Ignore storage error
        }
        onBackupRestored?.(restored);
        refreshBackupCounts();
        setBackupNotice({
          type: 'success',
          text: `تمت استعادة النسخة بنجاح: الإعدادات، ${restored.imgbbAlbums.length} ألبوم، ${restored.folders.length} مجلد، ${restored.bookmarks.length} إشارة، ${restored.visits.length} زيارة، ${restored.imgbbHistory.length} رابط ImgBB، ${restored.aiCleanedLog.length} سجل تنظيف.`,
        });
      } catch (err) {
        setBackupNotice({
          type: 'error',
          text:
            err instanceof Error
              ? err.message
              : 'تعذر استيراد النسخة الاحتياطية.',
        });
      }
    };
    reader.onerror = () => {
      setBackupNotice({
        type: 'error',
        text: 'تعذر قراءة ملف النسخة الاحتياطية.',
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="الإعدادات ومعلومات التطبيق والتصحيح"
      data-testid="app-settings-modal"
      className="fixed inset-0 z-70 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#141720] text-zinc-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#181C27] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-white sm:text-lg">
              الإعدادات ومعلومات التطبيق (Debug & About)
            </h2>
            <p className="text-xs text-zinc-400">
              إصدار التطبيق، معرفات التصحيح، ومفتاح التشغيل لتحديث آمن دون فقدان البيانات
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            data-testid="close-settings-modal-btn"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/10 bg-[#212636] text-zinc-300 transition-colors hover:bg-[#2A3042] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#11131B] px-4 py-2.5 sm:px-5">
          <button
            type="button"
            data-testid="settings-tab-debug"
            onClick={() => setActiveTab('debug')}
            className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-[11px] font-semibold transition-colors sm:flex-initial sm:px-3.5 sm:text-xs ${
              activeTab === 'debug'
                ? 'bg-[#2563EB] text-white'
                : 'border border-white/10 bg-[#1B1F2C] text-zinc-300 hover:bg-[#232838] hover:text-white'
            }`}
          >
            <Bug className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>التطبيق والتصحيح</span>
          </button>
          <button
            type="button"
            data-testid="settings-tab-general"
            onClick={() => setActiveTab('general')}
            className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-[11px] font-semibold transition-colors sm:flex-initial sm:px-3.5 sm:text-xs ${
              activeTab === 'general'
                ? 'bg-[#2563EB] text-white'
                : 'border border-white/10 bg-[#1B1F2C] text-zinc-300 hover:bg-[#232838] hover:text-white'
            }`}
          >
            <Settings className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>الإعدادات والنسخ</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {activeTab === 'debug' ? (
            <>
              {/* Version Cards */}
              <div
                data-testid="debug-version-section"
                className="grid gap-3 sm:grid-cols-2"
              >
                <div className="rounded-2xl border border-white/10 bg-[#1B1F2C] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
                    <Info className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    <span>إصدار تطبيق الويب (Web / PWA)</span>
                  </div>
                  <p
                    dir="ltr"
                    data-testid="debug-web-version"
                    className="font-mono text-sm font-bold text-white"
                  >
                    v{APP_BUILD_METADATA.webVersion}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    وضع التشغيل:{' '}
                    {runtimeInfo.displayMode === 'standalone'
                      ? 'تطبيق مثبّت (Standalone)'
                      : 'متصفح الويب'}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1B1F2C] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
                    <Smartphone
                      className="h-3.5 w-3.5 text-sky-400"
                      aria-hidden="true"
                    />
                    <span>إصدار الأندرويد (Android APK)</span>
                  </div>
                  <p
                    dir="ltr"
                    data-testid="debug-android-version"
                    className="font-mono text-sm font-bold text-white"
                  >
                    v{APP_BUILD_METADATA.androidVersionName} (versionCode{' '}
                    {APP_BUILD_METADATA.androidVersionCode})
                  </p>
                  <p dir="ltr" className="mt-1 font-mono text-[11px] text-zinc-400">
                    minSdk {APP_BUILD_METADATA.androidMinSdk} · targetSdk{' '}
                    {APP_BUILD_METADATA.androidTargetSdk}
                  </p>
                </div>
              </div>

              {/* Debug Identifiers */}
              <div
                data-testid="debug-identifiers-section"
                className="space-y-2 rounded-2xl border border-white/10 bg-[#1B1F2C] p-4"
              >
                <h3 className="text-xs font-bold text-white">
                  معرفات التصحيح والتخزين (Debug Identifiers)
                </h3>
                {[
                  {
                    id: 'pkg',
                    label: 'معرف حزمة الأندرويد (applicationId)',
                    value: APP_BUILD_METADATA.androidPackageId,
                  },
                  {
                    id: 'origin',
                    label: 'نطاق تخزين الويب (Origin & Scope)',
                    value: `${runtimeInfo.origin || '-'} (${APP_BUILD_METADATA.pwaScope})`,
                  },
                  {
                    id: 'web-keys',
                    label: 'مفاتيح بيانات الويب المحلية',
                    value: `${APP_BUILD_METADATA.storageKeys.join(' , ')} (${imgbbCount} محفوظ)`,
                  },
                  {
                    id: 'android-keys',
                    label: 'مخازن الأندرويد ومجلد الحفظ',
                    value: `${APP_BUILD_METADATA.androidPrefsStores.join(' , ')} · ${APP_BUILD_METADATA.androidDownloadsDir}`,
                  },
                ].map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#11131B] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-zinc-400">
                        {row.label}
                      </p>
                      <p
                        dir="ltr"
                        className="truncate font-mono text-xs text-zinc-100"
                      >
                        {row.value}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopy(row.value, row.id)}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-[#1F2433] px-2.5 text-[11px] font-medium text-zinc-200 hover:bg-[#2A3044]"
                    >
                      {copiedId === row.id ? (
                        <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{copiedId === row.id ? 'تم' : 'نسخ'}</span>
                    </button>
                  </div>
                ))}
              </div>

              {/* Signing / Run Key & Safe Update Guide */}
              <div
                data-testid="debug-runkey-section"
                className="space-y-2.5 rounded-2xl border border-sky-500/25 bg-[#152036] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <KeyRound className="h-4 w-4 text-sky-400" aria-hidden="true" />
                    <span>مفتاح التشغيل والتوقيع (Run & Signing Key)</span>
                  </div>
                  <span
                    dir="ltr"
                    data-testid="debug-signing-alias"
                    className="rounded-lg border border-sky-400/25 bg-[#0F1626] px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300"
                  >
                    {APP_BUILD_METADATA.androidSigningAlias}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-300">
                  لتحديث التطبيق مستقبلاً دون فقدان البيانات أو الكوكيز أو السجل:
                  حافظ على نفس معرف الحزمة{' '}
                  <span dir="ltr" className="font-mono font-semibold text-white">
                    {APP_BUILD_METADATA.androidPackageId}
                  </span>{' '}
                  ومفتاح التوقيع نفسه مع رفع رقم{' '}
                  <span dir="ltr" className="font-mono font-semibold text-white">
                    versionCode
                  </span>{' '}
                  عند كل إصدار APK جديد (كما تحفظ شاشة الإعدادات داخل الأندرويد بصمة SHA-256 الحية لمفتاح التشغيل المثبّت على هاتفك).
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="copy-debug-report-btn"
                    onClick={() => void handleCopy(debugSummaryText, 'full-report')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    {copiedId === 'full-report' ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copiedId === 'full-report'
                        ? 'تم نسخ تقرير التصحيح'
                        : 'نسخ تقرير التصحيح الكامل'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenMobileApp();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B2233] px-3.5 text-xs font-semibold text-zinc-100 hover:bg-[#252E44]"
                  >
                    <Smartphone className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    <span>حزمة الأندرويد (APK)</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Preferences */}
              <div className="space-y-3 rounded-2xl border border-white/10 bg-[#1B1F2C] p-4">
                <h3 className="text-xs font-bold text-white">
                  تفضيلات التصفح والبحث
                </h3>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    وضع البحث الافتراضي عند فتح التطبيق
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="settings-default-web"
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          defaultGoogleMode: 'web',
                        })
                      }
                      className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold transition-colors ${
                        settings.defaultGoogleMode === 'web'
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-white/10 bg-[#11131B] text-zinc-300 hover:bg-[#222738]'
                      }`}
                    >
                      بحث الويب (الكل)
                    </button>
                    <button
                      type="button"
                      data-testid="settings-default-images"
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          defaultGoogleMode: 'images',
                        })
                      }
                      className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold transition-colors ${
                        settings.defaultGoogleMode === 'images'
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-white/10 bg-[#11131B] text-zinc-300 hover:bg-[#222738]'
                      }`}
                    >
                      بحث الصور
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#11131B] px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      فتح الروابط تلقائياً عند الكتابة أو اللصق
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      يفتح أي رابط موقع فور لصقه دون الحاجة للضغط على زر فتح
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    data-testid="settings-auto-open-toggle"
                    checked={settings.autoOpenPastedUrl}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        autoOpenPastedUrl: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-zinc-600 accent-[#2563EB]"
                  />
                </label>

                <div className="rounded-xl border border-white/10 bg-[#11131B] px-3 py-2.5">
                  <p className="text-xs font-semibold text-white">
                    جودة صور AI Auto (توفير الإنترنت)
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">
                    اختر أقل جودة لمنع تحميل أو تحليل الصور الأصلية الثقيلة عند تشغيل AI Auto
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="settings-ai-quality-best"
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          aiAutoQualityMode: 'best',
                        })
                      }
                      className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition ${
                        (settings.aiAutoQualityMode ?? 'best') === 'best'
                          ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                          : 'border-white/10 bg-[#181920] text-zinc-300 hover:bg-white/5'
                      }`}
                    >
                      أعلى جودة (الأصلية)
                    </button>
                    <button
                      type="button"
                      data-testid="settings-ai-quality-lowest"
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          aiAutoQualityMode: 'lowest',
                        })
                      }
                      className={`rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition ${
                        settings.aiAutoQualityMode === 'lowest'
                          ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                          : 'border-white/10 bg-[#181920] text-zinc-300 hover:bg-white/5'
                      }`}
                    >
                      أقل جودة (توفير البيانات)
                    </button>
                  </div>
                </div>

                {onToggleAiAutoClean && (
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#11131B] px-3 py-2.5">
                    <div>
                      <p className="text-xs font-semibold text-white">
                        تنظيف الصور المحذوفة بالذكاء الاصطناعي تلقائياً (AI)
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        يعثر على الصور المحذوفة أو الخاصة في المفضلة ويزيل زر القلب تلقائياً
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      data-testid="settings-ai-auto-clean-toggle"
                      checked={aiAutoCleanEnabled}
                      onChange={onToggleAiAutoClean}
                      className="h-4 w-4 rounded border-emerald-500 accent-emerald-500"
                    />
                  </label>
                )}
              </div>

              {/* Backup & Restore */}
              <div className="space-y-3 rounded-2xl border border-white/10 bg-[#1B1F2C] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <ShieldCheck
                    className="h-4 w-4 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>النسخ الاحتياطي ونقل البيانات قبل التحديث</span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-300">
                  صدّر نسخة JSON موحدة متوافقة مع الويب والأندرويد تضم إعداداتك وتفضيلات المعرض وألبومات وروابط ImgBB والمجلدات والإشارات والسجل والتبويبات المغلقة وسجل تنظيف AI.
                </p>

                <div
                  data-testid="backup-counts-summary"
                  className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#11131B] p-2.5 text-[11px] text-zinc-300 sm:grid-cols-3"
                >
                  {[
                    { label: 'ألبومات ImgBB', value: backupCounts.imgbbAlbums },
                    { label: 'روابط ImgBB', value: backupCounts.imgbbHistory },
                    { label: 'المجلدات', value: backupCounts.folders },
                    { label: 'الإشارات', value: backupCounts.bookmarks },
                    { label: 'السجل', value: backupCounts.visits },
                    { label: 'تنظيف AI', value: backupCounts.aiCleanedLog },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#181C27]/80 px-2.5 py-1.5"
                    >
                      <span className="truncate">{item.label}</span>
                      <strong dir="ltr" className="font-mono text-white tabular-nums">
                        {item.value}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="export-backup-btn"
                    onClick={handleExportBackup}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>تصدير نسخة احتياطية (JSON)</span>
                  </button>

                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-[#11131B] px-3.5 text-xs font-semibold text-zinc-200 hover:bg-[#222738]">
                    <Upload className="h-4 w-4 text-sky-400" aria-hidden="true" />
                    <span>استعادة من ملف JSON</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      data-testid="import-backup-input"
                      onChange={handleImportBackup}
                      className="sr-only"
                    />
                  </label>
                </div>

                {backupNotice && (
                  <p
                    role="status"
                    data-testid="backup-status-msg"
                    className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                      backupNotice.type === 'success'
                        ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
                        : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
                    }`}
                  >
                    {backupNotice.text}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
