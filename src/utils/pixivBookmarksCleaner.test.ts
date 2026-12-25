import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPixivBookmarksPageUrl,
  buildPixivPageNumberUrl,
  buildQuickStepPageUrl,
  clampAiDeleteSpeedMs,
  clampAiPageSpeedMs,
  computeSlowScrollCheckpoints,
  cycleAiSpeedPreset,
  evaluateFeedPageLoadReadiness,
  findDeletedBookmarkIds,
  formatCountdownSeconds,
  getAiDeleteIntervalMs,
  getAiHumanSearchStepMs,
  getAiPageIntervalMs,
  getAiPageLoadMaxWaitMs,
  getAiPageLoadSettleMs,
  getAiPreDeleteApproachMs,
  getAiSpeedLabelAr,
  getPixivPageNumber,
  getVisiblePaginationWindow,
  isPixivDeletedOrPrivateEntry,
  isPixivFeedCardDeleted,
  sanitizeAiSpeedPreset,
} from './pixivBookmarksCleaner.ts';

test('isPixivDeletedOrPrivateEntry detects Japanese deleted/private cards and keeps valid R-18 works intact', () => {
  const deletedJp = isPixivDeletedOrPrivateEntry({
    id: '9001',
    title: '削除済み もしくは 非公開',
    thumbUrl: 'https://s.pximg.net/www/images/limit_unknown_360.png',
    isBookmarkable: false,
  });
  assert.equal(deletedJp.isDeletedOrPrivate, true);

  const dashTitle = isPixivDeletedOrPrivateEntry({
    id: '9002',
    title: '-----',
    thumbUrl: '',
  });
  assert.equal(dashTitle.isDeletedOrPrivate, true);

  const validArtwork = isPixivDeletedOrPrivateEntry({
    id: '153006759',
    title: 'Valid R-18 Illustration',
    thumbUrl: 'https://i.pximg.net/c/360x360_70/img-master/153006759_p0.jpg',
    isBookmarkable: true,
    pageCount: 9,
  });
  assert.equal(validArtwork.isDeletedOrPrivate, false);
});

test('findDeletedBookmarkIds returns only dead/deleted entries from a mixed bookmark list', () => {
  const deleted = findDeletedBookmarkIds([
    {
      id: '101',
      title: 'Keep Me',
      thumbUrl: 'https://i.pximg.net/c/360x360_70/img-master/101_p0.jpg',
      isBookmarkable: true,
    },
    {
      id: '102',
      title: 'Work 102',
      statusText: '削除済み もしくは 非公開',
      thumbUrl: 'https://s.pximg.net/www/images/limit_unknown.png',
    },
    {
      id: '103',
      title: 'Private Work',
      thumbUrl: 'https://i.pximg.net/img-master/103.jpg',
      isBookmarkable: false,
    },
  ]);

  assert.deepEqual(
    deleted.map((d) => d.id),
    ['102', '103'],
  );
});

test('isPixivFeedCardDeleted never flags valid R-18 PixivFeedItem cards as deleted', () => {
  assert.equal(
    isPixivFeedCardDeleted({
      id: '1001',
      title: 'Valid R-18 Artwork',
      thumbUrl: 'https://i.pximg.net/c/250x250_80_a2/img-master/img/valid.jpg',
      isDeletedOrPrivate: false,
    }),
    false,
  );

  assert.equal(
    isPixivFeedCardDeleted({
      id: '1001b',
      title: 'Valid R-18 Artwork Without Flag',
      thumbUrl: 'https://i.pximg.net/c/250x250_80_a2/img-master/img/valid.jpg',
      pageCount: 9,
    }),
    false,
  );

  assert.equal(
    isPixivFeedCardDeleted({
      id: '1002',
      title: '削除済み もしくは 非公開',
      thumbUrl: 'https://s.pximg.net/www/images/limit_unknown_360.png',
      isDeletedOrPrivate: true,
    }),
    true,
  );
});

test('buildPixivBookmarksPageUrl increments/decrements p query param and blocks going before page 1', () => {
  assert.equal(
    getPixivPageNumber('https://www.pixiv.net/en/users/12345/bookmarks/artworks'),
    1,
  );
  assert.equal(
    getPixivPageNumber('https://www.pixiv.net/en/users/12345/bookmarks/artworks?p=264'),
    264,
  );
  assert.equal(
    buildPixivBookmarksPageUrl(
      'https://www.pixiv.net/en/users/12345/bookmarks/artworks?p=264',
      'next',
    ),
    'https://www.pixiv.net/en/users/12345/bookmarks/artworks?p=265',
  );
  assert.equal(
    buildPixivBookmarksPageUrl(
      'https://www.pixiv.net/en/users/12345/bookmarks/artworks?p=264',
      'prev',
    ),
    'https://www.pixiv.net/en/users/12345/bookmarks/artworks?p=263',
  );
  assert.equal(
    buildPixivBookmarksPageUrl(
      'https://www.pixiv.net/en/users/12345/bookmarks/artworks',
      'prev',
    ),
    null,
  );
  assert.equal(
    buildPixivBookmarksPageUrl(
      'https://www.pixiv.net/en/users/12345/bookmarks/artworks?p=10',
      'off',
    ),
    null,
  );
  assert.equal(
    buildPixivBookmarksPageUrl('https://example.com/?p=2', 'next'),
    null,
  );
});

test('getVisiblePaginationWindow, buildPixivPageNumberUrl, and buildQuickStepPageUrl generate screenshot-style page buttons', () => {
  assert.deepEqual(getVisiblePaginationWindow(1), [1, 2, 3, 4, 5]);
  assert.deepEqual(getVisiblePaginationWindow(2), [1, 2, 3, 4, 5]);
  assert.deepEqual(getVisiblePaginationWindow(265), [263, 264, 265, 266, 267]);

  assert.equal(
    buildPixivPageNumberUrl(
      'https://www.pixiv.net/en/users/12345/bookmarks/artworks?p=265',
      267,
    ),
    'https://www.pixiv.net/en/users/12345/bookmarks/artworks?p=267',
  );
  assert.equal(
    buildPixivPageNumberUrl(
      'https://www.pixiv.net/en/users/12345/bookmarks/artworks',
      0,
    ),
    null,
  );

  assert.equal(
    buildQuickStepPageUrl('https://example.com/gallery?page=4', 'next'),
    'https://example.com/gallery?page=5',
  );
  assert.equal(
    buildQuickStepPageUrl('https://example.com/gallery?page=1', 'prev'),
    null,
  );
});

test('AI speed presets, interval delays, cycler, and countdown formatting behave monotonically', () => {
  assert.equal(sanitizeAiSpeedPreset('fast'), 'fast');
  assert.equal(sanitizeAiSpeedPreset('unknown'), 'normal');

  assert.ok(getAiDeleteIntervalMs('slow') > getAiDeleteIntervalMs('normal'));
  assert.ok(getAiDeleteIntervalMs('normal') > getAiDeleteIntervalMs('fast'));

  assert.ok(getAiPageIntervalMs('slow') > getAiPageIntervalMs('normal'));
  assert.ok(getAiPageIntervalMs('normal') > getAiPageIntervalMs('fast'));

  assert.equal(cycleAiSpeedPreset('slow'), 'normal');
  assert.equal(cycleAiSpeedPreset('normal'), 'fast');
  assert.equal(cycleAiSpeedPreset('fast'), 'slow');

  assert.equal(getAiSpeedLabelAr('slow'), 'بطيء');
  assert.equal(getAiSpeedLabelAr('normal'), 'متوسط');
  assert.equal(getAiSpeedLabelAr('fast'), 'سريع');

  assert.equal(formatCountdownSeconds(1850), '1.9 ث');
  assert.equal(formatCountdownSeconds(-200), '0.0 ث');
});

test('evaluateFeedPageLoadReadiness blocks cleaning until external fetch finishes, images settle, and human settle window passes', () => {
  const settle = getAiPageLoadSettleMs('normal');
  const maxWait = getAiPageLoadMaxWaitMs('normal');
  assert.ok(getAiPageLoadSettleMs('slow') > settle);
  assert.ok(settle > getAiPageLoadSettleMs('fast'));
  assert.ok(maxWait >= settle);

  // External page navigation still loading -> never ready even if elapsed is huge
  const loadingExt = evaluateFeedPageLoadReadiness({
    isExternalPageLoading: true,
    expectedImageCount: 8,
    settledImageCount: 8,
    elapsedSinceNavMs: 10000,
    settleMs: settle,
    maxWaitMs: maxWait,
  });
  assert.equal(loadingExt.ready, false);

  // Page HTML arrived, but thumbnails are still loading -> wait!
  const loadingImgs = evaluateFeedPageLoadReadiness({
    isExternalPageLoading: false,
    expectedImageCount: 8,
    settledImageCount: 3,
    elapsedSinceNavMs: settle + 300,
    settleMs: settle,
    maxWaitMs: maxWait,
  });
  assert.equal(loadingImgs.ready, false);
  assert.ok(loadingImgs.remainingMs > 0);

  // All thumbnails loaded immediately (e.g. cached), but human settle pause hasn't elapsed yet -> wait!
  const beforeHumanSettle = evaluateFeedPageLoadReadiness({
    isExternalPageLoading: false,
    expectedImageCount: 8,
    settledImageCount: 8,
    elapsedSinceNavMs: 250,
    settleMs: settle,
    maxWaitMs: maxWait,
  });
  assert.equal(beforeHumanSettle.ready, false);
  assert.equal(beforeHumanSettle.remainingMs, settle - 250);

  // Thumbnails loaded AND human settle pause elapsed -> ready!
  const allReady = evaluateFeedPageLoadReadiness({
    isExternalPageLoading: false,
    expectedImageCount: 8,
    settledImageCount: 8,
    elapsedSinceNavMs: settle,
    settleMs: settle,
    maxWaitMs: maxWait,
  });
  assert.equal(allReady.ready, true);
  assert.equal(allReady.remainingMs, 0);

  // Fallback: even if one broken thumbnail hangs past maxWaitMs, never deadlock
  const timedOutFallback = evaluateFeedPageLoadReadiness({
    isExternalPageLoading: false,
    expectedImageCount: 8,
    settledImageCount: 5,
    elapsedSinceNavMs: maxWait,
    settleMs: settle,
    maxWaitMs: maxWait,
  });
  assert.equal(timedOutFallback.ready, true);
});

test('slow human scroll helpers produce monotonic ease-in-out checkpoints and generous wait times', () => {
  assert.ok(getAiPageLoadSettleMs('normal') >= 2500);
  assert.ok(getAiPageLoadMaxWaitMs('normal') >= 9000);
  assert.ok(getAiHumanSearchStepMs('slow') > getAiHumanSearchStepMs('normal'));
  assert.ok(getAiHumanSearchStepMs('normal') > getAiHumanSearchStepMs('fast'));
  assert.ok(getAiPreDeleteApproachMs('slow') > getAiPreDeleteApproachMs('normal'));
  assert.ok(getAiPreDeleteApproachMs('normal') > getAiPreDeleteApproachMs('fast'));

  const pts = computeSlowScrollCheckpoints(100, 1100, 5);
  assert.equal(pts.length, 5);
  assert.equal(pts[pts.length - 1], 1100);
  for (let i = 1; i < pts.length; i++) {
    assert.ok(pts[i] >= pts[i - 1], `checkpoint ${i} should increase monotonically`);
  }
});

test('continuous Range Slider numeric speed values snap, clamp, and interpolate monotonically', () => {
  assert.equal(clampAiDeleteSpeedMs(null), 1850);
  assert.equal(clampAiDeleteSpeedMs(undefined), 1850);
  assert.equal(clampAiDeleteSpeedMs(''), 1850);
  assert.equal(clampAiDeleteSpeedMs(100), 400);
  assert.equal(clampAiDeleteSpeedMs(9000), 5000);
  assert.equal(clampAiDeleteSpeedMs(1449), 1400);
  assert.equal(clampAiDeleteSpeedMs('slow'), 3200);

  assert.equal(clampAiPageSpeedMs(null), 2200);
  assert.equal(clampAiPageSpeedMs(undefined), 2200);
  assert.equal(clampAiPageSpeedMs(''), 2200);
  assert.equal(clampAiPageSpeedMs(200), 500);
  assert.equal(clampAiPageSpeedMs(9999), 6000);
  assert.equal(clampAiPageSpeedMs(2650), 2700);
  assert.equal(clampAiPageSpeedMs('fast'), 1000);

  assert.equal(getAiSpeedLabelAr(800), 'سريع');
  assert.equal(getAiSpeedLabelAr(1900), 'متوسط');
  assert.equal(getAiSpeedLabelAr(3600), 'بطيء');

  assert.ok(getAiPageLoadSettleMs(1000) < getAiPageLoadSettleMs(2200));
  assert.ok(getAiPageLoadSettleMs(2200) < getAiPageLoadSettleMs(4000));
  assert.ok(getAiPreDeleteApproachMs(900) < getAiPreDeleteApproachMs(1900));
  assert.ok(getAiPreDeleteApproachMs(1900) < getAiPreDeleteApproachMs(3200));
});



