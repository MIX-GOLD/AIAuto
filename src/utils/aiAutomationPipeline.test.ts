import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AI_AUTO_DOWNLOAD_OPTIONS_SEQUENCE,
  AI_AUTO_POST_OPTIONS_IMGBB_STEPS,
  buildEnglishAlbumTitleFromPrefix,
  buildEnglishCustomFilenamePrefix,
  diffNewlyUploadedImageIds,
  getAutomationChainStatus,
  resolveLinkedToggleFlags,
  resolvePostBatchAction,
  type AiAutomationFlags,
} from './aiAutomationPipeline';

const BASE_OFF: AiAutomationFlags = {
  aiAutoCleanEnabled: false,
  aiAutoFolderEnabled: false,
  aiAutoImgbbAlbumEnabled: false,
  aiAutoMode: 'create_folder',
  aiPageDirection: 'off',
};

test('enabling auto-folder automatically links ImgBB album + English tags', () => {
  const res = resolveLinkedToggleFlags(BASE_OFF, 'toggle_auto_folder');
  assert.equal(res.next.aiAutoFolderEnabled, true);
  assert.equal(res.next.aiAutoImgbbAlbumEnabled, true);
  assert.equal(res.next.aiAutoMode, 'create_folder');
});

test('disabling auto-folder cleanly disables downstream ImgBB auto-album', () => {
  const res = resolveLinkedToggleFlags(
    {
      ...BASE_OFF,
      aiAutoFolderEnabled: true,
      aiAutoImgbbAlbumEnabled: true,
    },
    'toggle_auto_folder',
  );
  assert.equal(res.next.aiAutoFolderEnabled, false);
  assert.equal(res.next.aiAutoImgbbAlbumEnabled, false);
});

test('enabling ImgBB auto-album links prerequisite auto-folder ON', () => {
  const res = resolveLinkedToggleFlags(BASE_OFF, 'toggle_imgbb_album');
  assert.equal(res.next.aiAutoImgbbAlbumEnabled, true);
  assert.equal(res.next.aiAutoFolderEnabled, true);
  assert.equal(res.next.aiAutoMode, 'create_folder');
});

test('disabling ImgBB auto-album leaves auto-folder ON when user opts out of upload', () => {
  const res = resolveLinkedToggleFlags(
    {
      ...BASE_OFF,
      aiAutoFolderEnabled: true,
      aiAutoImgbbAlbumEnabled: true,
    },
    'toggle_imgbb_album',
  );
  assert.equal(res.next.aiAutoImgbbAlbumEnabled, false);
  assert.equal(res.next.aiAutoFolderEnabled, true);
});

test('enable_all_linked activates clean + folder + ImgBB + default next direction', () => {
  const res = resolveLinkedToggleFlags(BASE_OFF, 'enable_all_linked');
  assert.equal(res.next.aiAutoCleanEnabled, true);
  assert.equal(res.next.aiAutoFolderEnabled, true);
  assert.equal(res.next.aiAutoImgbbAlbumEnabled, true);
  assert.equal(res.next.aiPageDirection, 'next');
  assert.equal(res.next.aiAutoMode, 'create_folder');

  const status = getAutomationChainStatus(res.next);
  assert.equal(status.isFullyLinked, true);
  assert.equal(status.activeCount, 3);
  assert.equal(status.buttonLabelAr, 'AI · الكل');
  assert.equal(status.stages.englishTags, true);
  assert.equal(status.stages.batchUpload, true);
  assert.equal(status.stages.autoAdvance, true);
});

test('enable_all_linked preserves prev direction if user chose prev', () => {
  const res = resolveLinkedToggleFlags(
    { ...BASE_OFF, aiPageDirection: 'prev' },
    'enable_all_linked',
  );
  assert.equal(res.next.aiPageDirection, 'prev');
});

test('disable_all_linked turns every stage cleanly off', () => {
  const on = resolveLinkedToggleFlags(BASE_OFF, 'enable_all_linked').next;
  const off = resolveLinkedToggleFlags(on, 'disable_all_linked').next;
  assert.equal(off.aiAutoCleanEnabled, false);
  assert.equal(off.aiAutoFolderEnabled, false);
  assert.equal(off.aiAutoImgbbAlbumEnabled, false);
  assert.equal(off.aiPageDirection, 'off');
  assert.equal(getAutomationChainStatus(off).buttonLabelAr, 'AI تلقائي');
});

test('getAutomationChainStatus labels folder + ImgBB linked state distinctly', () => {
  const status = getAutomationChainStatus({
    ...BASE_OFF,
    aiAutoFolderEnabled: true,
    aiAutoImgbbAlbumEnabled: true,
  });
  assert.equal(status.isFolderChainActive, true);
  assert.equal(status.isFullyLinked, false);
  assert.equal(status.buttonLabelAr, 'AI · مجلد+ImgBB');
});

test('resolvePostBatchAction keeps modal open when failures occurred', () => {
  const res = resolvePostBatchAction({
    aiAutoCleanEnabled: true,
    aiAutoFolderEnabled: true,
    aiAutoImgbbAlbumEnabled: true,
    aiPageDirection: 'next',
    uploadedCount: 2,
    skippedCount: 1,
    failedCount: 1,
    currentUrl: 'https://www.pixiv.net/users/123/bookmarks/artworks?p=2',
  });
  assert.equal(res.action, 'stay_open');
  assert.equal(res.shouldCloseModal, false);
  assert.equal(res.nextUrl, null);
});

test('resolvePostBatchAction advances Pixiv page when full chain succeeds', () => {
  const res = resolvePostBatchAction({
    aiAutoCleanEnabled: true,
    aiAutoFolderEnabled: true,
    aiAutoImgbbAlbumEnabled: true,
    aiPageDirection: 'next',
    uploadedCount: 3,
    skippedCount: 0,
    failedCount: 0,
    currentUrl: 'https://www.pixiv.net/users/123/bookmarks/artworks?p=2',
  });
  assert.equal(res.action, 'advance_page');
  assert.equal(res.shouldCloseModal, true);
  assert.equal(res.nextUrl, 'https://www.pixiv.net/users/123/bookmarks/artworks?p=3');
});

test('resolvePostBatchAction closes cleanly when chained without auto-advance', () => {
  const res = resolvePostBatchAction({
    aiAutoCleanEnabled: false,
    aiAutoFolderEnabled: true,
    aiAutoImgbbAlbumEnabled: true,
    aiPageDirection: 'off',
    uploadedCount: 0,
    skippedCount: 4,
    failedCount: 0,
    currentUrl: 'https://www.pixiv.net/artworks/123456',
  });
  assert.equal(res.action, 'complete_only');
  assert.equal(res.shouldCloseModal, true);
  assert.equal(res.nextUrl, null);
});

test('AI_AUTO_DOWNLOAD_OPTIONS_SEQUENCE matches exact screenshot selection order', () => {
  assert.equal(AI_AUTO_DOWNLOAD_OPTIONS_SEQUENCE.length, 3);
  assert.deepEqual(
    AI_AUTO_DOWNLOAD_OPTIONS_SEQUENCE.map((s) => ({
      step: s.step,
      field: s.field,
      value: s.value,
      testId: s.testId,
    })),
    [
      { step: 1, field: 'priority', value: 'order', testId: 'priority-order-option' },
      { step: 2, field: 'filenameMode', value: 'custom', testId: 'filename-mode-custom' },
      { step: 3, field: 'outputFormat', value: 'original', testId: 'output-ext-original' },
    ],
  );
});

test('buildEnglishCustomFilenamePrefix strips Japanese text and falls back to English tags', () => {
  assert.equal(
    buildEnglishCustomFilenamePrefix(
      'ビキニのナミ',
      ['nami', 'ナミ', '水着', 'swimsuit', 'ONEPIECE', 'bikini'],
      '146524502',
    ),
    'nami_swimsuit_onepiece_',
  );
  assert.equal(
    buildEnglishCustomFilenamePrefix('ビキニのナミ', ['ナミ', '水着'], '146524502'),
    'pixiv_146524502_',
  );
});

test('AI_AUTO_POST_OPTIONS_IMGBB_STEPS runs Choose Folder -> ImgBB Cloud -> Create New Album in order', () => {
  assert.deepEqual(
    AI_AUTO_POST_OPTIONS_IMGBB_STEPS.map((s) => s.testId),
    ['options-choose-folder-btn', 'folder-card-imgbb', 'batch-imgbb-new-album-btn'],
  );
  assert.equal(
    buildEnglishAlbumTitleFromPrefix('nami_swimsuit_onepiece_', '146524502'),
    'nami swimsuit onepiece',
  );
  assert.equal(
    buildEnglishAlbumTitleFromPrefix('ビキニのナミ', '146524502'),
    'Pixiv 146524502',
  );
});

test('diffNewlyUploadedImageIds returns only newly uploaded IDs and excludes existing old photos', () => {
  const existing = ['old_1', 'old_2', 'old_3'];
  const current = ['new_2', 'new_1', 'old_1', 'old_2', 'old_3'];
  assert.deepEqual(diffNewlyUploadedImageIds(existing, current, 2), ['new_2', 'new_1']);
  assert.deepEqual(diffNewlyUploadedImageIds(existing, ['old_1', 'old_2', 'old_3'], 2), []);
});

