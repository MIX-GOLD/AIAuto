import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_BUILD_METADATA,
  DEFAULT_GALLERY_PREFERENCES,
  DEFAULT_USER_SETTINGS,
  buildDebugSummaryText,
  exportAppBackupJson,
  parseAppBackupJson,
  sanitizeGalleryPreferences,
  sanitizeUserSettings,
} from './appSettings';

test('sanitizeUserSettings clamps invalid fields safely to defaults', () => {
  assert.deepEqual(sanitizeUserSettings(null), DEFAULT_USER_SETTINGS);
  assert.deepEqual(
    sanitizeUserSettings({ defaultGoogleMode: 'invalid', autoOpenPastedUrl: 'yes' }),
    DEFAULT_USER_SETTINGS,
  );
  assert.deepEqual(
    sanitizeUserSettings({ defaultGoogleMode: 'images', autoOpenPastedUrl: false }),
    { defaultGoogleMode: 'images', autoOpenPastedUrl: false },
  );
});

test('sanitizeGalleryPreferences preserves all user gallery filter, layout, and column settings and clamps invalid values', () => {
  assert.deepEqual(sanitizeGalleryPreferences(null), DEFAULT_GALLERY_PREFERENCES);

  const custom = sanitizeGalleryPreferences({
    hideAdsAndIcons: false,
    removeDuplicates: true,
    duplicateQuality: 'lowest',
    selectedFormats: ['png', 'jpg', 'png', 'invalid'],
    minWidth: 0,
    minHeight: 350,
    sortKey: 'width',
    sortDirection: 'desc',
    viewLayout: 'masonry',
    columnCount: 4,
    priorityMode: 'order',
    filenameMode: 'custom',
    customFilenameConfig: { prefix: 'pixiv_', startIndex: 5, zeroPad: false },
    templatePattern: '{site}_{n}',
    outputFormat: 'png',
  });

  assert.equal(custom.hideAdsAndIcons, false);
  assert.equal(custom.removeDuplicates, true);
  assert.equal(custom.duplicateQuality, 'lowest');
  assert.deepEqual(custom.selectedFormats, ['png', 'jpg']);
  assert.equal(custom.minWidth, 0);
  assert.equal(custom.minHeight, 350);
  assert.equal(custom.sortKey, 'width');
  assert.equal(custom.sortDirection, 'desc');
  assert.equal(custom.viewLayout, 'masonry');
  assert.equal(custom.columnCount, 4);
  assert.equal(custom.priorityMode, 'order');
  assert.equal(custom.filenameMode, 'custom');
  assert.deepEqual(custom.customFilenameConfig, {
    prefix: 'pixiv_',
    startIndex: 5,
    zeroPad: false,
  });
  assert.equal(custom.templatePattern, '{site}_{n}');
  assert.equal(custom.outputFormat, 'png');

  const clamped = sanitizeGalleryPreferences({
    columnCount: 99,
    minWidth: -50,
    minHeight: 99999,
    sortKey: 'bad',
    viewLayout: 'unknown',
  });
  assert.equal(clamped.columnCount, 5);
  assert.equal(clamped.minWidth, 0);
  assert.equal(clamped.minHeight, 4000);
  assert.equal(clamped.sortKey, 'order2');
  assert.equal(clamped.viewLayout, 'grid');
});

test('exportAppBackupJson and parseAppBackupJson round-trip valid settings and sanitize unsafe URLs', () => {
  const json = exportAppBackupJson(
    { defaultGoogleMode: 'images', autoOpenPastedUrl: false },
    [
      {
        id: 'abc',
        title: 'valid',
        url: 'https://i.ibb.co/demo/valid.png',
        displayUrl: 'https://i.ibb.co/demo/valid.png',
        viewerUrl: 'https://ibb.co/abc',
        thumbUrl: 'https://i.ibb.co/demo/valid.png',
        deleteUrl: 'javascript:alert(1)',
        expirationSeconds: 600,
      },
      {
        id: 'bad',
        title: 'xss',
        url: 'javascript:alert(1)',
        displayUrl: 'https://i.ibb.co/demo/bad.png',
        viewerUrl: 'https://ibb.co/bad',
        thumbUrl: 'https://i.ibb.co/demo/bad.png',
      },
    ],
    '2026-12-12T10:00:00.000Z',
  );

  const restored = parseAppBackupJson(json);
  assert.deepEqual(restored.settings, {
    defaultGoogleMode: 'images',
    autoOpenPastedUrl: false,
  });
  assert.equal(restored.imgbbHistory.length, 1);
  assert.equal(restored.imgbbHistory[0].url, 'https://i.ibb.co/demo/valid.png');
  assert.equal(restored.imgbbHistory[0].deleteUrl, undefined);
});

test('parseAppBackupJson rejects invalid JSON or unsupported schemaVersion', () => {
  assert.throws(() => parseAppBackupJson('{bad'), /JSON/);
  assert.throws(
    () => parseAppBackupJson(JSON.stringify({ schemaVersion: 99 })),
    /غير مدعوم/,
  );
});

test('buildDebugSummaryText includes version, Android applicationId, signing alias, and storage keys', () => {
  const text = buildDebugSummaryText({
    origin: 'https://ofoq.example.com',
    displayMode: 'standalone',
    savedImgbbCount: 4,
  });

  assert.match(text, new RegExp(APP_BUILD_METADATA.webVersion));
  assert.match(text, new RegExp(APP_BUILD_METADATA.androidPackageId));
  assert.match(text, new RegExp(APP_BUILD_METADATA.androidSigningAlias));
  assert.match(text, /ofoq_settings_v1/);
  assert.match(text, /ofoq_gallery_prefs_v1/);
  assert.match(text, /ImgBB history items: 4/);
});
