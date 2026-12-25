import React, { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import {
  AI_HANDOFF_PROMPT,
  ANDROID_APP_RELEASE_NAME,
  ANDROID_REPO_NAME,
  ANDROID_SOURCE_FILES,
  ANDROID_VERSION_NAME,
  ANDROID_ZIP_FILENAME,
  GITHUB_WORKFLOW_PATH,
  GITHUB_WORKFLOW_YAML,
  getAndroidProjectZipEntries,
} from '../utils/androidTemplateFiles';
import { createZipBlob } from '../utils/zipBuilder';

interface MobileAppModalProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallPWA: () => Promise<boolean>;
  onClose: () => void;
}

export const MobileAppModal: React.FC<MobileAppModalProps> = ({
  isInstallable,
  isInstalled,
  isIOS,
  onInstallPWA,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'pwa' | 'android-code'>('pwa');
  const [selectedFileId, setSelectedFileId] = useState<string>('home-activity');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);
  const [zipExported, setZipExported] = useState(false);
  const isInsideIframe =
    typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const activeFile =
    ANDROID_SOURCE_FILES.find((f) => f.id === selectedFileId) ??
    ANDROID_SOURCE_FILES[0];

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleCopyCode = async () => {
    await copyText(activeFile.code, activeFile.id);
  };

  const handleDownloadSourceFile = () => {
    const blob = new Blob([activeFile.code], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile.filename.split('/').pop() || activeFile.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadWorkflowFile = () => {
    const blob = new Blob([GITHUB_WORKFLOW_YAML], {
      type: 'text/yaml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'build-apk.yml';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAndroidZip = () => {
    const blob = createZipBlob(getAndroidProjectZipEntries());
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = ANDROID_ZIP_FILENAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setZipExported(true);
    window.setTimeout(() => setZipExported(false), 3000);
  };

  const handleInstallClick = async () => {
    setInstalling(true);
    try {
      await onInstallPWA();
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تطبيق الهاتف ونسخة الأندرويد"
      data-testid="mobile-app-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#141720] text-zinc-100 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#181C27] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-white sm:text-lg">
              تطبيق الهاتف والأندرويد
            </h2>
            <p className="text-xs text-zinc-400">
              تثبيت تطبيق الويب أو بناء ملف APK مجاناً من الهاتف
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/10 bg-[#212636] text-zinc-300 transition-colors hover:bg-[#2A3042] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#11131B] px-4 py-2.5 sm:px-5">
          <button
            type="button"
            data-testid="modal-tab-pwa"
            onClick={() => setActiveTab('pwa')}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-[11px] font-semibold transition-colors sm:text-xs ${
              activeTab === 'pwa'
                ? 'bg-[#2563EB] text-white'
                : 'border border-white/10 bg-[#1B1F2C] text-zinc-300 hover:bg-[#232838] hover:text-white'
            }`}
          >
            <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>تثبيت على الهاتف</span>
          </button>
          <button
            type="button"
            data-testid="modal-tab-android-code"
            onClick={() => setActiveTab('android-code')}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-[11px] font-semibold transition-colors sm:text-xs ${
              activeTab === 'android-code'
                ? 'bg-[#2563EB] text-white'
                : 'border border-white/10 bg-[#1B1F2C] text-zinc-300 hover:bg-[#232838] hover:text-white'
            }`}
          >
            <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>تطبيق أندرويد (APK)</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {activeTab === 'pwa' ? (
            <div className="space-y-4">
              {isInstalled ? (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-4 text-sm text-emerald-200">
                  التطبيق مثبّت بالفعل ويعمل الآن كتطبيق مستقل على جهازك.
                </div>
              ) : isInstallable ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-500/30 bg-[#152036] p-4">
                  <div>
                    <p className="text-sm font-bold text-white">
                      جاهز للتثبيت المباشر على جهازك
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-300">
                      يعمل بوضع ملء الشاشة من الشاشة الرئيسية مع أيقونة مستقلة
                      ووصول أسرع.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="pwa-install-trigger-btn"
                    disabled={installing}
                    onClick={() => void handleInstallClick()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>تثبيت التطبيق الآن</span>
                  </button>
                </div>
              ) : isInsideIframe ? (
                <div className="rounded-2xl border border-sky-500/25 bg-[#152036] p-4">
                  <p className="text-sm font-bold text-white">
                    فتح التطبيق من الهاتف مجاناً
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                    للحصول على ملف <strong className="text-white">APK</strong> حقيقي مجاناً من هاتفك
                    بدون كمبيوتر أو بطاقة، اضغط الزر بالأسفل للانتقال مباشرةً
                    إلى حزمة المشروع الجاهزة.
                  </p>
                  <button
                    type="button"
                    data-testid="jump-to-android-apk-btn"
                    onClick={() => setActiveTab('android-code')}
                    className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    <span>الانتقال إلى تحميل الأندرويد (APK)</span>
                  </button>
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#1B1F2C] p-4">
                  <h3 className="text-sm font-bold text-white">
                    التثبيت على أندرويد (Chrome)
                  </h3>
                  <ol className="mt-2.5 list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-zinc-300">
                    <li>افتح هذا الموقع في متصفح Google Chrome على هاتفك.</li>
                    <li>اضغط على زر القائمة (⋮) أعلى أو أسفل الشاشة.</li>
                    <li>
                      اختر <strong className="text-white">التثبيت وإنشاء اختصار</strong> أو{' '}
                      <strong className="text-white">إضافة إلى الشاشة الرئيسية</strong>.
                    </li>
                  </ol>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1B1F2C] p-4">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <Share className="h-4 w-4 text-sky-400" aria-hidden="true" />
                    <span>
                      التثبيت على آيفون وآيباد{' '}
                      {isIOS ? '(جهازك الحالي)' : '(Safari)'}
                    </span>
                  </h3>
                  <ol className="mt-2.5 list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-zinc-300">
                    <li>اضغط على زر المشاركة في شريط متصفح Safari.</li>
                    <li>
                      مرّر للأسفل واختر <strong className="text-white">إضافة إلى الصفحة الرئيسية</strong>
                      .
                    </li>
                    <li>اضغط <strong className="text-white">إضافة</strong> ليظهر التطبيق على شاشتك.</li>
                  </ol>
                </div>
              </div>

              <p className="rounded-2xl border border-white/10 bg-[#1B1F2C] p-3.5 text-xs leading-relaxed text-zinc-300">
                ملاحظة مهمة: للحصول على متصفح أندرويد مستقل يتيح{' '}
                <strong className="text-white">تسجيل الدخول الكامل داخل Pixiv</strong> وتحميل الصور
                مباشرة إلى معرض الهاتف بدون قيود المتصفح، استخدم تبويب{' '}
                <strong className="text-white">تطبيق أندرويد (APK)</strong> لبناء ملف APK مجاناً من
                هاتفك.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Primary Phone APK Builder Card */}
              <div className="rounded-2xl border border-sky-500/25 bg-[#152036] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white">
                      {ANDROID_APP_RELEASE_NAME} v{ANDROID_VERSION_NAME} — بناء APK جديد على GitHub
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                      حمّل مشروع الأندرويد الجاهز في ملف واحد{' '}
                      <span
                        dir="ltr"
                        className="font-mono font-semibold text-sky-300 whitespace-nowrap"
                      >
                        {ANDROID_ZIP_FILENAME}
                      </span>{' '}
                      (مستودع مقترح:{' '}
                      <span
                        dir="ltr"
                        className="font-mono font-semibold text-white whitespace-nowrap"
                      >
                        {ANDROID_REPO_NAME}
                      </span>
                      ) وابنه مجاناً عبر GitHub Actions.
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid="download-android-zip-btn"
                    onClick={handleDownloadAndroidZip}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    {zipExported ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <FileArchive className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {zipExported
                        ? 'تم تنزيل المشروع المضغوط'
                        : 'تحميل مشروع الأندرويد (ZIP)'}
                    </span>
                  </button>
                </div>

                {/* Quick copy buttons for GitHub mobile UI */}
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    data-testid="copy-workflow-path-btn"
                    onClick={() =>
                      void copyText(GITHUB_WORKFLOW_PATH, 'workflow-path')
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B2336] px-3 text-xs font-medium text-zinc-200 hover:bg-[#253049]"
                  >
                    {copiedId === 'workflow-path' ? (
                      <Check
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copiedId === 'workflow-path'
                        ? 'تم نسخ اسم المسار'
                        : 'نسخ المسار: build-apk.yml'}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="copy-workflow-btn"
                    onClick={() =>
                      void copyText(GITHUB_WORKFLOW_YAML, 'workflow-yaml')
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B2336] px-3 text-xs font-medium text-zinc-200 hover:bg-[#253049]"
                  >
                    {copiedId === 'workflow-yaml' ? (
                      <Check
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copiedId === 'workflow-yaml'
                        ? 'تم نسخ كود البناء'
                        : 'نسخ كود البناء التلقائي'}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="download-workflow-btn"
                    onClick={handleDownloadWorkflowFile}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/15 px-3 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تحميل build-apk.yml</span>
                  </button>

                  <button
                    type="button"
                    data-testid="copy-repo-name-btn"
                    onClick={() => void copyText(ANDROID_REPO_NAME, 'repo-name')}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B2336] px-3 text-xs font-medium text-zinc-200 hover:bg-[#253049]"
                  >
                    {copiedId === 'repo-name' ? (
                      <Check
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copiedId === 'repo-name'
                        ? 'تم نسخ اسم المستودع'
                        : `نسخ الاسم: ${ANDROID_REPO_NAME}`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Ready Prompt for Claude / Manus / GPT */}
              <div className="rounded-2xl border border-sky-500/20 bg-[#141A29] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white">
                      برومبت جاهز لـ Claude أو Manus أو GPT
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      مرفق أيضاً داخل ملف الـ ZIP باسم{' '}
                      <span dir="ltr" className="font-mono text-sky-300">
                        AI_PROMPT.md
                      </span>{' '}
                      حتى يقرأه أي مساعد ذكي فوراً.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="copy-ai-prompt-btn"
                    onClick={() => void copyText(AI_HANDOFF_PROMPT, 'ai-prompt')}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/20 px-3.5 text-xs font-bold text-sky-200 border border-sky-400/30 hover:bg-sky-500/30"
                  >
                    {copiedId === 'ai-prompt' ? (
                      <Check
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copiedId === 'ai-prompt'
                        ? 'تم نسخ البرومبت'
                        : 'نسخ البرومبت'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Repository Setup Guide — Two Explicit Methods */}
              <div className="rounded-2xl border border-white/10 bg-[#1B1F2C] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">
                    إعداد مستودع{' '}
                    <span dir="ltr" className="font-mono text-sky-300">
                      {ANDROID_REPO_NAME}
                    </span>{' '}
                    لاستخراج APK (مجاناً):
                  </h3>
                  <a
                    href="https://github.com/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="open-github-new-repo-link"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#11131B] px-3 text-xs font-semibold text-zinc-100 hover:bg-[#222738]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    <span>إنشاء مستودع على GitHub</span>
                  </a>
                </div>

                <div
                  data-testid="workflow-zip-warning"
                  className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100"
                >
                  <strong className="text-amber-300">تنبيه مهم:</strong>{' '}
                  لا يشغّل GitHub ملف البناء التلقائي (Workflow) طالما بقي مضغوطاً داخل ملف{' '}
                  <span dir="ltr" className="font-mono text-white">
                    {ANDROID_ZIP_FILENAME}
                  </span>
                  . يجب أن يكون ملف{' '}
                  <span
                    dir="ltr"
                    className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-200 whitespace-nowrap"
                  >
                    {GITHUB_WORKFLOW_PATH}
                  </span>{' '}
                  موجوداً كملف فعلي داخل جذر المستودع قبل بدء البناء.
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {/* Method 1 */}
                  <div
                    data-testid="repo-method-1"
                    className="rounded-xl border border-white/10 bg-[#141720] p-3.5"
                  >
                    <h4 className="text-xs font-bold text-sky-300">
                      الطريقة 1: رفع ZIP + إضافة Workflow مستقلاً
                    </h4>
                    <ol className="mt-2 list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-zinc-300">
                      <li>
                        أنشئ مستودعاً باسم{' '}
                        <span dir="ltr" className="font-mono font-semibold text-white">
                          {ANDROID_REPO_NAME}
                        </span>
                        .
                      </li>
                      <li>
                        ارفع ملف{' '}
                        <span dir="ltr" className="font-mono text-sky-300">
                          {ANDROID_ZIP_FILENAME}
                        </span>{' '}
                        إلى جذر المستودع ثم اضغط <strong className="text-white">Commit changes</strong>.
                      </li>
                      <li>
                        أضف ملف الـ Workflow مستقلاً بالمسار{' '}
                        <span dir="ltr" className="font-mono text-[11px] text-sky-300">
                          {GITHUB_WORKFLOW_PATH}
                        </span>{' '}
                        عبر <strong className="text-white">Add file</strong> ←{' '}
                        <strong className="text-white">Create new file</strong> (أو برفع الملف من زر{' '}
                        <strong className="text-white">تحميل build-apk.yml</strong>) ثم اضغط{' '}
                        <strong className="text-white">Commit changes</strong>.
                      </li>
                    </ol>
                  </div>

                  {/* Method 2 */}
                  <div
                    data-testid="repo-method-2"
                    className="rounded-xl border border-white/10 bg-[#141720] p-3.5"
                  >
                    <h4 className="text-xs font-bold text-emerald-300">
                      الطريقة 2: فك ضغط ZIP ورفع المشروع كاملاً
                    </h4>
                    <ol className="mt-2 list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-zinc-300">
                      <li>
                        فك ضغط ملف{' '}
                        <span dir="ltr" className="font-mono text-sky-300">
                          {ANDROID_ZIP_FILENAME}
                        </span>{' '}
                        على جهازك أو هاتفك.
                      </li>
                      <li>
                        ارفع جميع الملفات والمجلدات المستخرجة إلى جذر مستودع{' '}
                        <span dir="ltr" className="font-mono font-semibold text-white">
                          {ANDROID_REPO_NAME}
                        </span>
                        .
                      </li>
                      <li>
                        تأكد من الحفاظ على المجلد{' '}
                        <span dir="ltr" className="font-mono text-[11px] text-emerald-300">
                          .github/workflows/
                        </span>{' '}
                        وبداخله ملف <span dir="ltr" className="font-mono text-white">build-apk.yml</span>{' '}
                        ثم احفظ التغييرات.
                      </li>
                    </ol>
                  </div>
                </div>

                <p className="mt-3 rounded-xl border border-sky-500/20 bg-[#152036] p-3 text-xs leading-relaxed text-zinc-200">
                  <strong className="text-white">الخطوة الأخيرة:</strong> افتح تبويب{' '}
                  <strong className="text-white">Actions</strong> داخل مستودع{' '}
                  <span dir="ltr" className="font-mono text-sky-300">
                    {ANDROID_REPO_NAME}
                  </span>
                  ، وانتظر انتهاء مهمة <strong className="text-white">Build OfoqSmart APK</strong>{' '}
                  (~دقيقتين)، ثم اضغط على Artifact باسم{' '}
                  <strong className="text-white">OfoqSmart-APK</strong> لتحميل ملف{' '}
                  <span dir="ltr" className="font-mono text-sky-300">
                    OfoqSmart-v{ANDROID_VERSION_NAME}.apk
                  </span>
                  .
                </p>
              </div>

              {/* Individual Source File Inspector */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <label htmlFor="android-file-select" className="sr-only">
                      اختيار ملف من مشروع الأندرويد
                    </label>
                    <select
                      id="android-file-select"
                      data-testid="android-file-select"
                      dir="ltr"
                      value={activeFile.id}
                      onChange={(e) => setSelectedFileId(e.target.value)}
                      className="h-9 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#11131B] px-2.5 font-mono text-xs font-medium text-zinc-100 focus:border-[#2563EB] focus:outline-none sm:max-w-xs"
                    >
                      {ANDROID_SOURCE_FILES.map((file) => (
                        <option key={file.id} value={file.id}>
                          {file.filename} ({file.repoPath})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="copy-android-code-btn"
                      onClick={() => void handleCopyCode()}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B1F2C] px-3 text-xs font-medium text-zinc-200 hover:bg-[#242A3B]"
                    >
                      {copiedId === activeFile.id ? (
                        <Check
                          className="h-3.5 w-3.5 text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {copiedId === activeFile.id ? 'تم النسخ' : 'نسخ الكود'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="download-android-file-btn"
                      onClick={handleDownloadSourceFile}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B1F2C] px-3 text-xs font-medium text-zinc-200 hover:bg-[#242A3B]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>تحميل الملف</span>
                    </button>
                  </div>
                </div>

                <p dir="ltr" className="font-mono text-[11px] text-zinc-400">
                  {activeFile.repoPath}
                </p>

                <pre
                  dir="ltr"
                  className="max-h-[36vh] overflow-auto rounded-2xl border border-white/10 bg-[#0B0D13] p-4 font-mono text-xs leading-relaxed text-zinc-100"
                >
                  <code>{activeFile.code}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
