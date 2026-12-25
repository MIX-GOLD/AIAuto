import test from 'node:test';
import assert from 'node:assert/strict';
import type { ExtractedImageItem, ImageRuntimeMetadata } from '../types/gallery.ts';
import {
  filterAndSortExtractedImages,
  formatBytesLabel,
  inferImageFormatFromMime,
  inferImageFormatFromUrl,
} from './imageFilterSort.ts';

const SAMPLE_ITEMS: ExtractedImageItem[] = [
  { id: 'img-1', url: 'https://example.com/a.jpg', alt: 'Photo A', initialWidth: 1600, initialHeight: 900 },
  { id: 'img-2', url: 'https://example.com/b.png', alt: 'Icon B', initialWidth: 120, initialHeight: 120 },
  { id: 'img-3', url: 'https://example.com/c.webp?w=600', alt: 'Banner C', initialWidth: 600, initialHeight: 400 },
];

const SAMPLE_META: Record<string, ImageRuntimeMetadata> = {
  'img-1': { width: 1600, height: 900, sizeBytes: 250 * 1024, format: 'jpg' },
  'img-2': { width: 120, height: 120, sizeBytes: 18 * 1024, format: 'png' },
  'img-3': { width: 600, height: 400, sizeBytes: 120 * 1024, format: 'webp' },
};

test('inferImageFormatFromUrl and inferImageFormatFromMime detect image formats', () => {
  assert.equal(inferImageFormatFromUrl('https://cdn.site/pic.jpeg?v=1'), 'jpg');
  assert.equal(inferImageFormatFromUrl('https://cdn.site/pic.png'), 'png');
  assert.equal(inferImageFormatFromUrl('https://cdn.site/pic?format=webp'), 'webp');
  assert.equal(inferImageFormatFromMime('image/jpeg; charset=utf-8'), 'jpg');
  assert.equal(inferImageFormatFromMime('image/webp'), 'webp');
  assert.equal(formatBytesLabel(153600), '150 KB');
  assert.equal(formatBytesLabel(1572864), '1.5 MB');
});

test('filterAndSortExtractedImages filters by format, dimensions, and file size', () => {
  const byPng = filterAndSortExtractedImages(SAMPLE_ITEMS, SAMPLE_META, {
    formatFilter: 'png',
    dimensionFilter: 'all',
    sizeFilter: 'all',
    sortBy: 'default',
  });
  assert.deepEqual(byPng.map((i) => i.id), ['img-2']);

  const byLargeDim = filterAndSortExtractedImages(SAMPLE_ITEMS, SAMPLE_META, {
    formatFilter: 'all',
    dimensionFilter: 'large',
    sizeFilter: 'all',
    sortBy: 'default',
  });
  assert.deepEqual(byLargeDim.map((i) => i.id), ['img-1']);

  const byMediumDim = filterAndSortExtractedImages(SAMPLE_ITEMS, SAMPLE_META, {
    formatFilter: 'all',
    dimensionFilter: 'medium',
    sizeFilter: 'all',
    sortBy: 'default',
  });
  assert.deepEqual(byMediumDim.map((i) => i.id), ['img-3']);

  const byLargeSize = filterAndSortExtractedImages(SAMPLE_ITEMS, SAMPLE_META, {
    formatFilter: 'all',
    dimensionFilter: 'all',
    sizeFilter: 'large',
    sortBy: 'size-asc',
  });
  assert.deepEqual(byLargeSize.map((i) => i.id), ['img-3', 'img-1']);
});

test('filterAndSortExtractedImages sorts by dimensions and format', () => {
  const sortedDimDesc = filterAndSortExtractedImages(SAMPLE_ITEMS, SAMPLE_META, {
    formatFilter: 'all',
    dimensionFilter: 'all',
    sizeFilter: 'all',
    sortBy: 'dimensions-desc',
  });
  assert.deepEqual(sortedDimDesc.map((i) => i.id), ['img-1', 'img-3', 'img-2']);

  const sortedFormat = filterAndSortExtractedImages(SAMPLE_ITEMS, SAMPLE_META, {
    formatFilter: 'all',
    dimensionFilter: 'all',
    sizeFilter: 'all',
    sortBy: 'format',
  });
  assert.deepEqual(sortedFormat.map((i) => i.id), ['img-1', 'img-2', 'img-3']);
});

import {
  buildFormattedDownloadFilename,
  deduplicateGalleryImages,
  extractUrlTokenChips,
  filterAndSortAdvancedGalleryImages,
  getImageDuplicateGroupKey,
  isLikelyAdIconOrBanner,
} from './imageFilterSort.ts';

test('isLikelyAdIconOrBanner hides trackers, tiny icons, and ad domains while preserving real artwork', () => {
  const tinyIcon: ExtractedImageItem = {
    id: 'tiny',
    url: 'https://s.pximg.net/touch/bundle/favicon.png',
    alt: 'icon',
    initialWidth: 32,
    initialHeight: 32,
  };
  const realArt: ExtractedImageItem = {
    id: 'art',
    url: 'https://i.pximg.net/img-master/img/2026/02/23/05/148061237_p0_master1200.jpg',
    alt: 'Artwork',
    initialWidth: 1200,
    initialHeight: 851,
  };
  assert.equal(
    isLikelyAdIconOrBanner(tinyIcon, { width: 32, height: 32, format: 'png' }),
    true,
  );
  assert.equal(
    isLikelyAdIconOrBanner(realArt, { width: 1200, height: 851, format: 'jpg' }),
    false,
  );
});

test('extractUrlTokenChips and filterAndSortAdvancedGalleryImages filter by URL tokens, min dimensions, and sort criteria', () => {
  const items: ExtractedImageItem[] = [
    {
      id: 'a1',
      url: 'https://i.pximg.net/img-master/2026/a1.jpg',
      alt: 'Art 1',
      initialWidth: 1200,
      initialHeight: 851,
    },
    {
      id: 'a2',
      url: 'https://i.pximg.net/img-master/2026/a2.png',
      alt: 'Art 2',
      initialWidth: 850,
      initialHeight: 748,
    },
    {
      id: 'a3',
      url: 'https://s.pximg.net/touch/bundle/icon.png',
      alt: 'UI Icon',
      initialWidth: 48,
      initialHeight: 48,
    },
  ];
  const meta: Record<string, ImageRuntimeMetadata> = {
    a1: { width: 1200, height: 851, sizeBytes: 109 * 1024, format: 'jpg' },
    a2: { width: 850, height: 748, sizeBytes: 243 * 1024, format: 'png' },
    a3: { width: 48, height: 48, sizeBytes: 1200, format: 'png' },
  };
  const tokens = extractUrlTokenChips(items);
  assert.equal(tokens.some((t) => t.token === 'i.pximg.net' && t.count === 2), true);

  const res = filterAndSortAdvancedGalleryImages(items, meta, {
    hideAdsAndIcons: true,
    selectedFormats: [],
    minWidth: 200,
    minHeight: 200,
    urlToken: 'i.pximg.net',
    sortKey: 'bytes',
    sortDirection: 'desc',
  });
  assert.equal(res.hiddenAdsCount, 1);
  assert.deepEqual(res.items.map((x) => x.id), ['a2', 'a1']);
});

test('buildFormattedDownloadFilename formats default, original, custom zero-padded, and template names', () => {
  const item: ExtractedImageItem = {
    id: 'img-1',
    url: 'https://i.pximg.net/img-master/img/148061237_p0_master1200.jpg',
    alt: 'Sample Art',
  };
  const fixedDate = new Date(2026, 11, 14, 21, 13, 44);
  assert.equal(
    buildFormattedDownloadFilename({
      image: item,
      index: 0,
      pageUrl: 'https://www.pixiv.net/artworks/148061237',
      filenameMode: 'original',
      customConfig: { prefix: 'prefix', startIndex: 0, zeroPad: false },
      templatePattern: '{site}_{date}_{n}',
      outputFormat: 'original',
      detectedExt: 'jpg',
      now: fixedDate,
    }),
    '148061237_p0_master1200.jpg',
  );
  assert.equal(
    buildFormattedDownloadFilename({
      image: item,
      index: 1,
      pageUrl: 'https://www.pixiv.net/artworks/148061237',
      filenameMode: 'custom',
      customConfig: { prefix: 'sample', startIndex: 0, zeroPad: true },
      templatePattern: '{site}_{date}_{n}',
      outputFormat: 'png',
      detectedExt: 'jpg',
      now: fixedDate,
    }),
    'sample002.png',
  );
  assert.equal(
    buildFormattedDownloadFilename({
      image: item,
      index: 0,
      pageUrl: 'https://www.pixiv.net/artworks/148061237',
      filenameMode: 'template',
      customConfig: { prefix: 'prefix', startIndex: 0, zeroPad: false },
      templatePattern: '{site}_{date}_{n}',
      outputFormat: 'jpeg',
      detectedExt: 'png',
      now: fixedDate,
    }),
    'www.pixiv.net_20261214_1.jpg',
  );
});

test('getImageDuplicateGroupKey groups Pixiv variants, WordPress sizes, and CDN query variants without merging distinct images', () => {
  assert.equal(
    getImageDuplicateGroupKey('https://i.pximg.net/img-original/img/2026/12/10/152787603_p0.png'),
    'pixiv:152787603_p0',
  );
  assert.equal(
    getImageDuplicateGroupKey('https://i.pximg.net/img-master/img/2026/12/10/152787603_p0_master1200.jpg'),
    'pixiv:152787603_p0',
  );
  assert.equal(
    getImageDuplicateGroupKey('https://i.pximg.net/c/540x540_70/img-master/img/2026/12/10/152787603_p0_master1200.jpg'),
    'pixiv:152787603_p0',
  );
  assert.equal(
    getImageDuplicateGroupKey('https://embed.pixiv.net/artwork.php?illust_id=152787603'),
    'pixiv:152787603_p0',
  );
  assert.equal(
    getImageDuplicateGroupKey('https://i.pximg.net/img-original/img/2026/12/10/152787603_p1.jpg'),
    'pixiv:152787603_p1',
  );

  // WordPress / CDN size variants
  assert.equal(
    getImageDuplicateGroupKey('https://blog.example.com/uploads/sunset-300x200.jpg'),
    getImageDuplicateGroupKey('https://blog.example.com/uploads/sunset-1200x800.webp'),
  );
  assert.equal(
    getImageDuplicateGroupKey('https://pbs.twimg.com/media/AbCdEf?format=jpg&name=small'),
    getImageDuplicateGroupKey('https://pbs.twimg.com/media/AbCdEf?format=png&name=orig'),
  );
  assert.notEqual(
    getImageDuplicateGroupKey('https://cdn.example.com/img.php?id=101&w=400'),
    getImageDuplicateGroupKey('https://cdn.example.com/img.php?id=102&w=400'),
  );
});

test('deduplicateGalleryImages and filterAndSortAdvancedGalleryImages select best or lowest quality per duplicate group', () => {
  const items: ExtractedImageItem[] = [
    {
      id: 'p0-og',
      url: 'https://embed.pixiv.net/artwork.php?illust_id=152787603',
      alt: 'OG',
      initialWidth: 1200,
      initialHeight: 630,
    },
    {
      id: 'p0-orig',
      url: 'https://i.pximg.net/img-original/img/2026/12/10/152787603_p0.png',
      alt: 'P0 orig',
      initialWidth: 2240,
      initialHeight: 1792,
    },
    {
      id: 'p0-reg',
      url: 'https://i.pximg.net/img-master/img/2026/12/10/152787603_p0_master1200.jpg',
      alt: 'P0 reg',
      initialWidth: 1200,
      initialHeight: 960,
    },
    {
      id: 'p0-small',
      url: 'https://i.pximg.net/c/540x540_70/img-master/img/2026/12/10/152787603_p0_master1200.jpg',
      alt: 'P0 small',
      initialWidth: 540,
      initialHeight: 432,
    },
    {
      id: 'p1-orig',
      url: 'https://i.pximg.net/img-original/img/2026/12/10/152787603_p1.jpg',
      alt: 'P1 orig',
      initialWidth: 1402,
      initialHeight: 1122,
    },
    {
      id: 'p1-small',
      url: 'https://i.pximg.net/c/540x540_70/img-master/img/2026/12/10/152787603_p1_master1200.jpg',
      alt: 'P1 small',
      initialWidth: 540,
      initialHeight: 432,
    },
  ];
  const meta: Record<string, ImageRuntimeMetadata> = {
    'p0-og': { width: 1200, height: 630, sizeBytes: 1_600_000, format: 'png' },
    'p0-orig': { width: 2240, height: 1792, sizeBytes: 4_800_000, format: 'png' },
    'p0-reg': { width: 1200, height: 960, sizeBytes: 420_000, format: 'jpg' },
    'p0-small': { width: 540, height: 432, sizeBytes: 62_000, format: 'jpg' },
    'p1-orig': { width: 1402, height: 1122, sizeBytes: 1_300_000, format: 'jpg' },
    'p1-small': { width: 540, height: 432, sizeBytes: 58_000, format: 'jpg' },
  };

  const bestRes = deduplicateGalleryImages(items, meta, 'best');
  assert.equal(bestRes.removedCount, 4);
  assert.deepEqual(bestRes.items.map((x) => x.id), ['p0-orig', 'p1-orig']);

  const lowestRes = deduplicateGalleryImages(items, meta, 'lowest');
  assert.equal(lowestRes.removedCount, 4);
  assert.deepEqual(lowestRes.items.map((x) => x.id), ['p0-small', 'p1-small']);

  const filteredBest = filterAndSortAdvancedGalleryImages(items, meta, {
    hideAdsAndIcons: true,
    removeDuplicates: true,
    duplicateQuality: 'best',
    selectedFormats: [],
    minWidth: 200,
    minHeight: 200,
    urlToken: 'all',
    sortKey: 'order1',
    sortDirection: 'asc',
  });
  assert.equal(filteredBest.duplicateCount, 4);
  assert.deepEqual(filteredBest.items.map((x) => x.id), ['p0-orig', 'p1-orig']);

  const filteredOff = filterAndSortAdvancedGalleryImages(items, meta, {
    hideAdsAndIcons: true,
    removeDuplicates: false,
    duplicateQuality: 'best',
    selectedFormats: [],
    minWidth: 200,
    minHeight: 200,
    urlToken: 'all',
    sortKey: 'order1',
    sortDirection: 'asc',
  });
  assert.equal(filteredOff.duplicateCount, 4);
  assert.equal(filteredOff.items.length, 6);
});


