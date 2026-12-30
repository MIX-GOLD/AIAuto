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
    { defaultGoogleMode: 'images', autoOpenPastedUrl: false, aiAutoQualityMode: 'best' },
  );
  assert.deepEqual(
    sanitizeUserSettings({ defaultGoogleMode: 'web', autoOpenPastedUrl: true, aiAutoQualityMode: 'lowest' }),
    { defaultGoogleMode: 'web', autoOpenPastedUrl: true, aiAutoQualityMode: 'lowest' },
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
    aiAutoQualityMode: 'best',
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

test('exportAppBackupJson and parseAppBackupJson round-trip unified schemaVersion 2 and import Android backups', () => {
  const json = exportAppBackupJson(
    { defaultGoogleMode: 'images', autoOpenPastedUrl: true },
    [
      {
        id: 'img1',
        title: 'art',
        url: 'https://i.ibb.co/demo/art.png',
        displayUrl: 'https://i.ibb.co/demo/art.png',
        viewerUrl: 'https://ibb.co/img1',
        thumbUrl: 'https://i.ibb.co/demo/art.png',
      },
    ],
    '2026-12-29T16:00:00.000Z',
    [
      {
        id: 'alb1',
        title: 'My Album',
        imgbbAlbumUrl: 'https://ibb.co/album/alb1',
        description: 'desc',
        privacy: 'public',
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      },
    ],
    {
      galleryPrefs: {
        ...DEFAULT_GALLERY_PREFERENCES,
        columnCount: 4,
        viewLayout: 'masonry',
      },
      folders: [
        {
          id: 'fld1',
          title: 'Pixiv Folder',
          safeDirName: 'Pixiv Folder',
          sourceUrl: 'https://www.pixiv.net/artworks/12345',
          tags: ['anime', 'portrait'],
          images: [{ id: 'p1', url: 'https://i.pximg.net/img-original/1.png' }],
          createdAt: 1700000000000,
          updatedAt: 1700000001000,
        },
      ],
      bookmarks: [
        { id: 'bm1', title: 'Pixiv', url: 'https://www.pixiv.net/', createdAt: 1700000000000 },
      ],
      visits: [
        { id: 'v1', title: 'Artwork', url: 'https://www.pixiv.net/artworks/12345', visitedAt: 1700000000000 },
      ],
      recentClosed: [
        { id: 'r1', title: 'Closed', queryInput: '', mode: 'web', kind: 'website', url: 'https://example.com/', closedAt: 1700000000000 },
      ],
      aiCleanedLog: [
        { id: 'c1', title: 'Deleted work', url: 'https://www.pixiv.net/artworks/999', reason: 'removed', cleanedAt: 1700000000000 },
      ],
    },
  );

  const rawObj = JSON.parse(json);
  assert.equal(rawObj.schemaVersion, 2);
  assert.equal(rawObj.versionName, APP_BUILD_METADATA.androidVersionName);
  assert.equal(rawObj.versionCode, APP_BUILD_METADATA.androidVersionCode);

  const restored = parseAppBackupJson(json);
  assert.equal(restored.schemaVersion, 2);
  assert.equal(restored.galleryPrefs?.columnCount, 4);
  assert.equal(restored.imgbbAlbums.length, 1);
  assert.equal(restored.folders.length, 1);
  assert.equal(restored.bookmarks.length, 1);
  assert.equal(restored.visits.length, 1);
  assert.equal(restored.recentClosed.length, 1);
  assert.equal(restored.aiCleanedLog.length, 1);
  assert.equal(restored.presentSections.folders, true);
  assert.equal(restored.presentSections.bookmarks, true);
  assert.equal(restored.presentSections.aiCleanedLog, true);

  // Legacy Android JSON backup (no schemaVersion, string timestamps, missing ids)
  const androidLegacy = JSON.stringify({
    appId: 'com.ofoq.imagedownloader',
    versionName: '3.0.7',
    homeMode: 'images',
    bookmarks: [
      { title: 'Saved', url: 'https://www.pixiv.net/bookmarks', createdAt: '2026-12-29 10:00' },
      { title: 'Unsafe', url: 'javascript:alert(1)', createdAt: '2026-12-29 10:01' },
    ],
    visits: [
      { title: 'Visited', url: 'https://example.org/page', visitedAt: '2026-12-29 10:02' },
    ],
    recentClosed: [
      { title: 'Tab', url: 'https://example.com/tab', closedAt: '10:03' },
    ],
    aiCleanedLog: [
      { title: 'Dead Artwork', url: 'https://www.pixiv.net/artworks/404', reason: 'HTTP 404', cleanedAt: '2026-12-29 10:05' },
    ],
  });
  const fromAndroid = parseAppBackupJson(androidLegacy);
  assert.equal(fromAndroid.settings.defaultGoogleMode, 'images');
  assert.equal(fromAndroid.bookmarks.length, 1);
  assert.equal(fromAndroid.visits.length, 1);
  assert.equal(fromAndroid.recentClosed.length, 1);
  assert.equal(fromAndroid.aiCleanedLog.length, 1);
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
