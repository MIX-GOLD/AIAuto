import type {
  DownloadExecutionOptions,
  DownloadFormat,
  ExtractedImageItem,
} from '../types/gallery';
import { buildDownloadFilename } from './urlSafety';
import { buildFormattedDownloadFilename, sanitizeFilePart } from './imageFilterSort';
import { createZipBlob, type ZipInputFile } from './zipBuilder';
import type { ImgbbUploadResult } from './imgbbClient';
import {
  IMGBB_HISTORY_STORAGE_KEY,
  loadImgbbHistoryFromStorage,
} from './appSettings';

function inferExtensionFromMime(mimeType: string): string {
  const clean = mimeType.split(';')[0].trim().toLowerCase();
  if (clean === 'image/png') return 'png';
  if (clean === 'image/webp') return 'webp';
  if (clean === 'image/gif') return 'gif';
  if (clean === 'image/avif') return 'avif';
  if (clean === 'image/bmp') return 'bmp';
  return 'jpg';
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر فك ترميز الصورة للتحويل'));
    img.src = src;
  });
}

function triggerBrowserDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

export function buildProxyImageUrl(imageUrl: string, refererUrl?: string): string {
  const params = new URLSearchParams({ url: imageUrl });
  if (refererUrl) {
    params.set('referer', refererUrl);
  }
  return `/api/fetch-image?${params.toString()}`;
}

export async function prepareExtractedImageFile(
  image: ExtractedImageItem,
  format: DownloadFormat,
  refererUrl?: string,
  customFilenameOverride?: (detectedExt: string) => string,
): Promise<{ blob: Blob; filename: string }> {
  const response = await fetch(buildProxyImageUrl(image.url, refererUrl));

  if (!response.ok) {
    const errData = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(errData?.error ?? 'تعذر تنزيل الصورة المحددة.');
  }

  const sourceBlob = await response.blob();
  const baseLabel = image.alt.trim() || image.id;
  const detectedExt = inferExtensionFromMime(
    sourceBlob.type || response.headers.get('content-type') || '',
  );

  if (format === 'original') {
    const filename = customFilenameOverride
      ? customFilenameOverride(detectedExt)
      : buildDownloadFilename(baseLabel, 'original', detectedExt);
    return { blob: sourceBlob, filename };
  }

  const tempUrl = URL.createObjectURL(sourceBlob);
  try {
    const img = await loadImageElement(tempUrl);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('المتصفح لا يدعم تحويل تنسيق الصورة.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const mimeType =
      format === 'png'
        ? 'image/png'
        : format === 'webp'
          ? 'image/webp'
          : 'image/jpeg';
    const quality = format === 'png' ? undefined : 0.92;

    const convertedBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error('تعذر إنشاء ملف التحميل.'));
          }
        },
        mimeType,
        quality,
      );
    });

    const outExt = format === 'jpeg' ? 'jpg' : format;
    const filename = customFilenameOverride
      ? customFilenameOverride(outExt)
      : buildDownloadFilename(baseLabel, format);
    return { blob: convertedBlob, filename };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

export async function downloadExtractedImage(
  image: ExtractedImageItem,
  format: DownloadFormat,
  refererUrl?: string,
): Promise<string> {
  const { blob, filename } = await prepareExtractedImageFile(
    image,
    format,
    refererUrl,
  );
  triggerBrowserDownload(blob, filename);
  return filename;
}

export async function downloadMultipleExtractedImages(
  images: ExtractedImageItem[],
  format: DownloadFormat,
  onProgress?: (done: number, total: number) => void,
  refererUrl?: string,
): Promise<{ downloadedCount: number; failedCount: number }> {
  let downloadedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < images.length; i++) {
    try {
      await downloadExtractedImage(images[i], format, refererUrl);
      downloadedCount += 1;
    } catch {
      failedCount += 1;
    }
    onProgress?.(i + 1, images.length);
    if (i < images.length - 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 220));
    }
  }

  return { downloadedCount, failedCount };
}

export async function downloadImagesAsZip(
  images: ExtractedImageItem[],
  format: DownloadFormat,
  onProgress?: (done: number, total: number) => void,
  refererUrl?: string,
  advancedOptions?: Pick<
    DownloadExecutionOptions,
    'priority' | 'filenameMode' | 'customConfig' | 'templatePattern' | 'customFolderName' | 'folderTarget'
  > & { pageTitle?: string },
): Promise<{ downloadedCount: number; failedCount: number; zipFilename: string }> {
  const entries: ZipInputFile[] = [];
  const usedNames = new Set<string>();
  let failedCount = 0;
  const concurrency = advancedOptions?.priority === 'speed' ? 4 : 1;
  let doneCount = 0;

  const prepareOne = async (img: ExtractedImageItem, idx: number) => {
    try {
      const { blob, filename } = await prepareExtractedImageFile(
        img,
        format,
        refererUrl,
        advancedOptions
          ? (detectedExt) =>
              buildFormattedDownloadFilename({
                image: img,
                index: idx,
                pageUrl: refererUrl || img.url,
                pageTitle: advancedOptions.pageTitle,
                filenameMode: advancedOptions.filenameMode,
                customConfig: advancedOptions.customConfig,
                templatePattern: advancedOptions.templatePattern,
                outputFormat: format,
                detectedExt,
              })
          : undefined,
      );
      const buffer = await blob.arrayBuffer();
      return { ok: true as const, filename, buffer: new Uint8Array(buffer) };
    } catch {
      return { ok: false as const };
    } finally {
      doneCount += 1;
      onProgress?.(doneCount, images.length);
    }
  };

  const results: Array<Awaited<ReturnType<typeof prepareOne>>> = new Array(images.length);
  for (let start = 0; start < images.length; start += concurrency) {
    const slice = images.slice(start, start + concurrency);
    const batch = await Promise.all(
      slice.map((img, offset) => prepareOne(img, start + offset)),
    );
    batch.forEach((res, offset) => {
      results[start + offset] = res;
    });
  }

  const folderPrefix =
    advancedOptions?.folderTarget === 'NewFolder' && advancedOptions.customFolderName
      ? `${sanitizeFilePart(advancedOptions.customFolderName, 32)}/`
      : advancedOptions?.folderTarget === 'WebImage'
        ? 'WebImage/'
        : '';

  for (const res of results) {
    if (!res.ok) {
      failedCount += 1;
      continue;
    }
    let uniqueName = `${folderPrefix}${res.filename}`;
    let suffix = 2;
    while (usedNames.has(uniqueName)) {
      const dotIdx = uniqueName.lastIndexOf('.');
      uniqueName =
        dotIdx > 0
          ? `${uniqueName.slice(0, dotIdx)}_${suffix}${uniqueName.slice(dotIdx)}`
          : `${uniqueName}_${suffix}`;
      suffix += 1;
    }
    usedNames.add(uniqueName);
    entries.push({ path: uniqueName, content: res.buffer });
  }

  if (entries.length === 0) {
    throw new Error('تعذر تجهيز الصور لإنشاء ملف ZIP.');
  }

  const zipBlob = createZipBlob(entries);
  const labelPart =
    advancedOptions?.folderTarget === 'NewFolder' && advancedOptions.customFolderName
      ? sanitizeFilePart(advancedOptions.customFolderName, 24)
      : 'OfoqImages';
  const zipFilename = `${labelPart}-${new Date().toISOString().slice(0, 10)}.zip`;
  triggerBrowserDownload(zipBlob, zipFilename);

  return {
    downloadedCount: entries.length,
    failedCount,
    zipFilename,
  };
}

interface DirectoryHandleLike {
  getDirectoryHandle?: (name: string, opts?: { create?: boolean }) => Promise<DirectoryHandleLike>;
  getFileHandle: (
    name: string,
    opts?: { create?: boolean },
  ) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
}

export async function downloadWithAdvancedOptions(
  images: ExtractedImageItem[],
  refererUrl: string,
  pageTitle: string,
  options: DownloadExecutionOptions,
  onProgress?: (done: number, total: number) => void,
): Promise<{
  downloadedCount: number;
  failedCount: number;
  summaryText: string;
}> {
  if (options.folderTarget === 'ZipArchive') {
    const zipRes = await downloadImagesAsZip(
      images,
      options.outputFormat,
      onProgress,
      refererUrl,
      {
        priority: options.priority,
        filenameMode: options.filenameMode,
        customConfig: options.customConfig,
        templatePattern: options.templatePattern,
        folderTarget: options.folderTarget,
        customFolderName: options.customFolderName,
        pageTitle,
      },
    );
    return {
      downloadedCount: zipRes.downloadedCount,
      failedCount: zipRes.failedCount,
      summaryText:
        zipRes.failedCount > 0
          ? `تم حفظ ${zipRes.zipFilename} (${zipRes.downloadedCount} صور، وتعذر ${zipRes.failedCount}).`
          : `تم حفظ ${zipRes.zipFilename} (${zipRes.downloadedCount} صور) بنجاح.`,
    };
  }

  // Optional native directory picker on desktop/Chrome when user chooses SDCard or NewFolder
  let targetDirHandle: DirectoryHandleLike | null = null;
  if (
    (options.folderTarget === 'SDCard' || options.folderTarget === 'NewFolder') &&
    typeof window !== 'undefined' &&
    'showDirectoryPicker' in window
  ) {
    try {
      const picker = (window as unknown as { showDirectoryPicker: () => Promise<DirectoryHandleLike> })
        .showDirectoryPicker;
      const rootDir = await picker();
      if (
        options.folderTarget === 'NewFolder' &&
        options.customFolderName?.trim() &&
        rootDir.getDirectoryHandle
      ) {
        targetDirHandle = await rootDir.getDirectoryHandle(
          sanitizeFilePart(options.customFolderName, 32),
          { create: true },
        );
      } else {
        targetDirHandle = rootDir;
      }
    } catch {
      // User cancelled picker or API restricted in iframe -> fall back cleanly to browser download
      targetDirHandle = null;
    }
  }

  let downloadedCount = 0;
  let failedCount = 0;
  let doneCount = 0;
  const usedNames = new Set<string>();
  const concurrency = options.priority === 'speed' ? 4 : 1;

  const folderLabelPrefix =
    options.folderTarget === 'NewFolder' && options.customFolderName?.trim() && !targetDirHandle
      ? `${sanitizeFilePart(options.customFolderName, 24)}_`
      : options.folderTarget === 'WebImage' && !targetDirHandle
        ? 'WebImage_'
        : '';

  const processOne = async (img: ExtractedImageItem, index: number) => {
    try {
      const { blob, filename } = await prepareExtractedImageFile(
        img,
        options.outputFormat,
        refererUrl,
        (detectedExt) =>
          buildFormattedDownloadFilename({
            image: img,
            index,
            pageUrl: refererUrl,
            pageTitle,
            filenameMode: options.filenameMode,
            customConfig: options.customConfig,
            templatePattern: options.templatePattern,
            outputFormat: options.outputFormat,
            detectedExt,
          }),
      );

      let finalName = `${folderLabelPrefix}${filename}`;
      let suffix = 2;
      while (usedNames.has(finalName)) {
        const dotIdx = finalName.lastIndexOf('.');
        finalName =
          dotIdx > 0
            ? `${finalName.slice(0, dotIdx)}_${suffix}${finalName.slice(dotIdx)}`
            : `${finalName}_${suffix}`;
        suffix += 1;
      }
      usedNames.add(finalName);

      if (targetDirHandle) {
        const fileHandle = await targetDirHandle.getFileHandle(finalName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
      } else {
        triggerBrowserDownload(blob, finalName);
      }
      downloadedCount += 1;
    } catch {
      failedCount += 1;
    } finally {
      doneCount += 1;
      onProgress?.(doneCount, images.length);
    }
  };

  for (let start = 0; start < images.length; start += concurrency) {
    const slice = images.slice(start, start + concurrency);
    await Promise.all(slice.map((img, offset) => processOne(img, start + offset)));
    if (concurrency === 1 && !targetDirHandle && start + 1 < images.length) {
      await new Promise((resolve) => window.setTimeout(resolve, 200));
    }
  }

  const folderReadable =
    options.folderTarget === 'NewFolder' && options.customFolderName
      ? options.customFolderName
      : options.folderTarget;

  return {
    downloadedCount,
    failedCount,
    summaryText:
      downloadedCount > 0 && failedCount === 0
        ? `تم حفظ ${downloadedCount} صور بنجاح (${folderReadable}).`
        : downloadedCount > 0
          ? `تم حفظ ${downloadedCount} صور (${folderReadable})، وتعذر حفظ ${failedCount}.`
          : 'تعذر حفظ الصور المحددة.',
  };
}

export interface BatchImgbbUploadOptions {
  albumId?: string;
  titlePrefix?: string;
}

export async function uploadExtractedImagesToImgbb(
  images: ExtractedImageItem[],
  refererUrl?: string,
  expiration?: string,
  onProgress?: (done: number, total: number) => void,
  options?: BatchImgbbUploadOptions,
): Promise<{
  results: ImgbbUploadResult[];
  failedCount: number;
  lastError?: string;
}> {
  const results: ImgbbUploadResult[] = [];
  let failedCount = 0;
  let lastError: string | undefined;
  const cleanPrefix = options?.titlePrefix?.trim() || '';

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const computedTitle = cleanPrefix
      ? `${cleanPrefix} ${i + 1}`
      : img.alt?.trim() || img.id || undefined;
    try {
      const res = await fetch('/api/imgbb/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: img.url,
          referer: refererUrl || undefined,
          name: computedTitle,
          title: computedTitle,
          albumId: options?.albumId || undefined,
          expiration: expiration || undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { result?: ImgbbUploadResult; error?: string }
        | null;
      if (!res.ok || !data?.result) {
        throw new Error(data?.error ?? 'تعذر رفع الصورة إلى ImgBB.');
      }
      results.push({
        ...data.result,
        albumId: options?.albumId || data.result.albumId,
      });
    } catch (err) {
      failedCount += 1;
      lastError =
        err instanceof Error ? err.message : 'تعذر رفع الصورة إلى ImgBB.';
    }
    onProgress?.(i + 1, images.length);
  }

  if (results.length > 0 && typeof window !== 'undefined') {
    try {
      const existing = loadImgbbHistoryFromStorage();
      const seen = new Set<string>();
      const merged: ImgbbUploadResult[] = [];
      for (const item of [...results, ...existing]) {
        if (!seen.has(item.url)) {
          seen.add(item.url);
          merged.push(item);
        }
        if (merged.length >= 100) break;
      }
      window.localStorage.setItem(
        IMGBB_HISTORY_STORAGE_KEY,
        JSON.stringify(merged),
      );
    } catch {
      // Ignore storage error
    }
  }

  return { results, failedCount, lastError };
}
