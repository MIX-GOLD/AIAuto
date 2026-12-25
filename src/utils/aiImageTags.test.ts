import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractEnglishFallbackTagsFromTitle,
  formatEnglishTagsForImgbbDescription,
  mergeOrReplaceFolderTags,
  normalizeVisionMimeType,
  parseVisionTagsJsonResponse,
  resolveEnglishFolderTitle,
  sanitizeEnglishVisionTags,
  sanitizeSingleEnglishTag,
  selectRepresentativeImageUrls,
} from './aiImageTags';

test('selectRepresentativeImageUrls deduplicates, validates protocol, and samples evenly across large sets', () => {
  const urls = Array.from({ length: 12 }, (_, i) => `https://i.pximg.net/img/p${i}.jpg`);
  const sampled = selectRepresentativeImageUrls(
    ['javascript:alert(1)', 'not-a-url', urls[0], ...urls],
    6,
  );

  assert.equal(sampled.length, 6);
  assert.equal(sampled[0], 'https://i.pximg.net/img/p0.jpg');
  assert.equal(sampled[sampled.length - 1], 'https://i.pximg.net/img/p11.jpg');
  assert.equal(new Set(sampled).size, 6);
});

test('selectRepresentativeImageUrls preserves all valid URLs when under maxCount', () => {
  const urls = [
    'https://example.com/1.png',
    'https://example.com/2.webp',
    'https://example.com/1.png',
  ];
  assert.deepEqual(selectRepresentativeImageUrls(urls, 6), [
    'https://example.com/1.png',
    'https://example.com/2.webp',
  ]);
});

test('sanitizeSingleEnglishTag enforces strict English-only ASCII tags', () => {
  assert.equal(sanitizeSingleEnglishTag('#Anime_Girl'), 'anime girl');
  assert.equal(sanitizeSingleEnglishTag('  Sunset Beach  '), 'sunset beach');
  assert.equal(sanitizeSingleEnglishTag('long-hair'), 'long-hair');

  // Non-English scripts must be rejected
  assert.equal(sanitizeSingleEnglishTag('ワンピース'), null);
  assert.equal(sanitizeSingleEnglishTag('أنمي شاطئ'), null);
  assert.equal(sanitizeSingleEnglishTag('anime شاطئ'), null);
  assert.equal(sanitizeSingleEnglishTag('beach 🌊'), null);

  // Generic filler, pure numbers, or long sentences must be rejected
  assert.equal(sanitizeSingleEnglishTag('image'), null);
  assert.equal(sanitizeSingleEnglishTag('2026'), null);
  assert.equal(sanitizeSingleEnglishTag('a very long descriptive sentence with six words'), null);
});

test('sanitizeEnglishVisionTags deduplicates case-insensitively and drops non-English items', () => {
  const result = sanitizeEnglishVisionTags(
    [
      '#Anime',
      'anime',
      'ロングヘア',
      'black hair',
      'Black_Hair',
      'شاطئ',
      'beach volleyball',
      'sunglasses',
      'ocean background',
      'photo',
      'blue sky',
    ],
    10,
  );

  assert.deepEqual(result, [
    'anime',
    'black hair',
    'beach volleyball',
    'sunglasses',
    'ocean background',
    'blue sky',
  ]);
});

test('parseVisionTagsJsonResponse handles raw JSON, fenced JSON, and array JSON', () => {
  assert.deepEqual(
    parseVisionTagsJsonResponse(
      '{"tags":["Anime Style","Black Hair","海","Sunset","sunglasses"]}',
    ),
    ['anime style', 'black hair', 'sunset', 'sunglasses'],
  );

  assert.deepEqual(
    parseVisionTagsJsonResponse(
      '```json\n{"tags": ["#Swimsuit", "Tropical Beach", "واجهة"]}\n```',
    ),
    ['swimsuit', 'tropical beach'],
  );

  assert.deepEqual(
    parseVisionTagsJsonResponse('["portrait", "smiling", "outdoor"]'),
    ['portrait', 'smiling', 'outdoor'],
  );

  assert.deepEqual(parseVisionTagsJsonResponse('not json at all'), []);
});

test('mergeOrReplaceFolderTags supports both English-only replace and deduplicated merge', () => {
  const existing = ['ワンピース', 'Anime', 'Pixiv'];
  const generated = ['anime', 'beach', 'black hair'];

  assert.deepEqual(mergeOrReplaceFolderTags(existing, generated, 'replace'), [
    'anime',
    'beach',
    'black hair',
  ]);

  assert.deepEqual(mergeOrReplaceFolderTags(existing, generated, 'merge'), [
    'ワンピース',
    'Anime',
    'Pixiv',
    'beach',
    'black hair',
  ]);
});

test('normalizeVisionMimeType accepts Gemini-supported image MIME types only', () => {
  assert.equal(normalizeVisionMimeType('image/jpg; charset=binary'), 'image/jpeg');
  assert.equal(normalizeVisionMimeType('image/PNG'), 'image/png');
  assert.equal(normalizeVisionMimeType('image/webp'), 'image/webp');
  assert.equal(normalizeVisionMimeType('image/gif'), 'image/gif');
  assert.equal(normalizeVisionMimeType('image/svg+xml'), null);
  assert.equal(normalizeVisionMimeType('text/html'), null);
});

test('formatEnglishTagsForImgbbDescription produces strictly English comma-separated tags without hashtags', () => {
  assert.equal(
    formatEnglishTagsForImgbbDescription([
      'ニコ・ロビン',
      '#Nico Robin',
      'skirt',
      'أنمي',
      'sunglasses',
      'bikini',
    ]),
    'nico robin, skirt, sunglasses, bikini',
  );

  // When tags are only Japanese/Arabic or empty, extract clean English fallback tokens from title
  assert.deepEqual(
    extractEnglishFallbackTagsFromTitle('nico robin / December 3rd, 2026 - pixiv'),
    ['nico robin', 'nico', 'robin'],
  );
  assert.equal(
    formatEnglishTagsForImgbbDescription(
      ['ニコ・ロビン', 'ワンピース'],
      'nico robin / December 3rd, 2026 - pixiv',
    ),
    'nico robin, nico, robin',
  );
});

test('resolveEnglishFolderTitle converts Japanese Pixiv titles to English using English tags', () => {
  assert.equal(
    resolveEnglishFolderTitle(
      'ビキニのナミ',
      ['nami', 'ナミ', '水着', 'swimsuit', 'ONEPIECE', 'ビキニ', 'bikini'],
      '12345',
    ),
    'nami swimsuit onepiece',
  );
  assert.equal(
    resolveEnglishFolderTitle('nico robin / December 3rd, 2026 - pixiv', []),
    'nico robin December',
  );
  assert.equal(
    resolveEnglishFolderTitle('タイトルのみ', ['日本語タグ'], '987654'),
    'Pixiv 987654',
  );
});
