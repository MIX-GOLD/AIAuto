import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isUrlBookmarked,
  pushRecentlyClosedTab,
  recordHistoryEntry,
  sanitizeBookmarks,
  sanitizeHistory,
  toggleBookmark,
} from './browserData';

test('toggleBookmark adds, matches normalized URLs, and removes bookmarks', () => {
  let bookmarks = sanitizeBookmarks([]);
  const first = toggleBookmark(bookmarks, {
    title: 'Pixiv Discovery',
    url: 'https://www.pixiv.net/',
  });
  assert.equal(first.added, true);
  bookmarks = first.bookmarks;
  assert.equal(isUrlBookmarked(bookmarks, 'https://www.pixiv.net'), true);

  const second = toggleBookmark(bookmarks, {
    title: 'Pixiv Discovery',
    url: 'https://www.pixiv.net',
  });
  assert.equal(second.added, false);
  assert.equal(second.bookmarks.length, 0);
});

test('recordHistoryEntry ignores incognito tabs and deduplicates consecutive identical URLs', () => {
  let history = sanitizeHistory([]);
  history = recordHistoryEntry(history, {
    title: 'Secret Tab',
    url: 'https://www.pixiv.net/artworks/123',
    incognito: true,
  });
  assert.equal(history.length, 0);

  history = recordHistoryEntry(history, {
    title: 'Pixiv',
    url: 'https://www.pixiv.net/',
    incognito: false,
  });
  history = recordHistoryEntry(history, {
    title: 'Pixiv Updated',
    url: 'https://www.pixiv.net',
    incognito: false,
  });
  assert.equal(history.length, 1);
  assert.equal(history[0].title, 'Pixiv Updated');

  history = recordHistoryEntry(history, {
    title: 'GitHub',
    url: 'https://github.com/',
    incognito: false,
  });
  assert.equal(history.length, 2);
  assert.equal(history[0].title, 'GitHub');
});

test('pushRecentlyClosedTab omits incognito tabs and keeps regular closed tabs', () => {
  const recent1 = pushRecentlyClosedTab([], {
    id: 't1',
    title: 'Private',
    queryInput: 'https://example.com',
    mode: 'web',
    kind: 'website',
    url: 'https://example.com',
    groupId: null,
    incognito: true,
    createdAt: Date.now(),
  });
  assert.equal(recent1.length, 0);

  const recent2 = pushRecentlyClosedTab(recent1, {
    id: 't2',
    title: 'GitHub',
    queryInput: 'https://github.com/',
    mode: 'web',
    kind: 'website',
    url: 'https://github.com/',
    groupId: null,
    incognito: false,
    createdAt: Date.now(),
  });
  assert.equal(recent2.length, 1);
  assert.equal(recent2[0].url, 'https://github.com/');
});

test('recordHistoryEntry and sanitizeHistory store safe thumbnails and reject unsafe URLs', () => {
  let history = sanitizeHistory([]);
  history = recordHistoryEntry(history, {
    title: 'Pixiv Artwork',
    url: 'https://www.pixiv.net/artworks/777',
    thumbnailUrl: 'https://i.pximg.net/img-master/777_p0.jpg',
    requiresProxyPreview: true,
  });
  assert.equal(history[0].thumbnailUrl, 'https://i.pximg.net/img-master/777_p0.jpg');
  assert.equal(history[0].requiresProxyPreview, true);

  // Consecutive visit without thumbnail keeps existing thumbnail
  history = recordHistoryEntry(history, {
    title: 'Pixiv Artwork Reloaded',
    url: 'https://www.pixiv.net/artworks/777',
  });
  assert.equal(history.length, 1);
  assert.equal(history[0].thumbnailUrl, 'https://i.pximg.net/img-master/777_p0.jpg');

  // Unsafe javascript: thumbnail is stripped during sanitizeHistory
  const sanitized = sanitizeHistory([
    {
      id: 'h1',
      title: 'Test',
      url: 'https://example.com',
      visitedAt: Date.now(),
      thumbnailUrl: 'javascript:alert(1)',
    },
  ]);
  assert.equal(sanitized.length, 1);
  assert.equal(sanitized[0].thumbnailUrl, undefined);
});

test('buildGoogleHistoryTitle and parseGoogleSearchUrl round-trip Google web and image searches', async () => {
  const { buildGoogleHistoryTitle, parseGoogleSearchUrl } = await import('./browserData');

  assert.equal(buildGoogleHistoryTitle('anime art', 'web'), 'بحث جوجل: anime art');
  assert.equal(buildGoogleHistoryTitle('sunset', 'images'), 'صور جوجل: sunset');
  assert.equal(buildGoogleHistoryTitle('', 'images'), 'صور جوجل');

  assert.deepEqual(
    parseGoogleSearchUrl('https://www.google.com/search?q=anime+art'),
    { query: 'anime art', mode: 'web' },
  );
  assert.deepEqual(
    parseGoogleSearchUrl('https://www.google.com/search?tbm=isch&q=sunset'),
    { query: 'sunset', mode: 'images' },
  );
  assert.deepEqual(
    parseGoogleSearchUrl('https://www.google.com/imghp'),
    { query: '', mode: 'images' },
  );
  assert.equal(
    parseGoogleSearchUrl('https://www.pixiv.net/en/users/123/bookmarks/artworks'),
    null,
  );
});


