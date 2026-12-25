import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBatchItemTitle,
  createImgbbAlbum,
  createImgbbBatchQueue,
  deleteImgbbAlbum,
  findDuplicateImgbbUpload,
  findExistingImgbbAlbumForFolder,
  formatAlbumLinksForExport,
  moveImgbbImageToAlbum,
  normalizeImgbbDedupeUrl,
  parseImgbbApiResponse,
  removeImgbbImage,
  renameImgbbImageTitle,
  resetFailedBatchItems,
  sanitizeImgbbAlbums,
  sanitizeImgbbName,
  stripBase64DataUrlPrefix,
  summarizeImgbbBatchProgress,
  updateImgbbAlbum,
  updateImgbbBatchItem,
  validateImgbbExpiration,
  type ImgbbUploadResult,
} from './imgbbClient';

test('validateImgbbExpiration enforces ImgBB bounds (60 to 15552000 seconds)', () => {
  assert.equal(validateImgbbExpiration(''), undefined);
  assert.equal(validateImgbbExpiration(undefined), undefined);
  assert.equal(validateImgbbExpiration(600), 600);
  assert.equal(validateImgbbExpiration('60'), 60);
  assert.equal(validateImgbbExpiration(15552000), 15552000);
  assert.throws(() => validateImgbbExpiration(30));
  assert.throws(() => validateImgbbExpiration(99999999));
  assert.throws(() => validateImgbbExpiration('abc'));
});

test('sanitizeImgbbName strips control chars and limits length', () => {
  assert.equal(sanitizeImgbbName('  artwork\n01  '), 'artwork 01');
  assert.equal(sanitizeImgbbName('   '), undefined);
});

test('stripBase64DataUrlPrefix extracts MIME type and base64 payload', () => {
  const res = stripBase64DataUrlPrefix(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==',
  );
  assert.equal(res.mimeType, 'image/png');
  assert.equal(res.base64, 'iVBORw0KGgoAAAANSUhEUg==');
});

test('parseImgbbApiResponse parses ImgBB v1 JSON and drops unsafe non-http URLs', () => {
  const parsed = parseImgbbApiResponse({
    data: {
      id: '2ndCYJK',
      title: 'sample',
      url_viewer: 'https://ibb.co/2ndCYJK',
      url: 'https://i.ibb.co/w04Prt6/sample.png',
      display_url: 'https://i.ibb.co/98W13PY/sample.png',
      width: '800',
      height: '600',
      size: '12345',
      expiration: '600',
      thumb: { url: 'https://i.ibb.co/2ndCYJK/sample.png' },
      delete_url: 'javascript:alert(1)',
    },
    success: true,
    status: 200,
  });

  assert.equal(parsed.id, '2ndCYJK');
  assert.equal(parsed.url, 'https://i.ibb.co/w04Prt6/sample.png');
  assert.equal(parsed.viewerUrl, 'https://ibb.co/2ndCYJK');
  assert.equal(parsed.width, 800);
  assert.equal(parsed.height, 600);
  assert.equal(parsed.sizeBytes, 12345);
  assert.equal(parsed.expirationSeconds, 600);
  assert.equal(parsed.deleteUrl, undefined);
});

test('createImgbbAlbum and updateImgbbAlbum validate titles and block unsafe album URLs', () => {
  assert.throws(() => createImgbbAlbum([], { title: '   ' }));
  assert.throws(() =>
    createImgbbAlbum([], {
      title: 'ألبوم صور',
      imgbbAlbumUrl: 'javascript:alert(1)',
    }),
  );

  const created = createImgbbAlbum(
    [],
    {
      id: 'alb_anime',
      title: 'خلفيات أنمي',
      description: 'مجموعة صور عالية الدقة',
      privacy: 'private',
      imgbbAlbumUrl: 'https://ibb.co/album/abc123',
    },
    1000,
  );

  assert.equal(created.album.id, 'alb_anime');
  assert.equal(created.album.title, 'خلفيات أنمي');
  assert.equal(created.album.privacy, 'private');
  assert.equal(created.album.imgbbAlbumUrl, 'https://ibb.co/album/abc123');
  assert.equal(created.albums.length, 1);

  const renamed = updateImgbbAlbum(
    created.albums,
    'alb_anime',
    {
      title: 'ألبوم أنمي HD',
      privacy: 'hidden',
      imgbbAlbumUrl: '',
    },
    2000,
  );

  assert.equal(renamed[0].title, 'ألبوم أنمي HD');
  assert.equal(renamed[0].privacy, 'hidden');
  assert.equal(renamed[0].imgbbAlbumUrl, undefined);
  assert.equal(renamed[0].updatedAt, 2000);

  assert.throws(() =>
    updateImgbbAlbum(renamed, 'alb_anime', { title: '   ' }),
  );
  assert.throws(() =>
    updateImgbbAlbum(renamed, 'alb_anime', { imgbbAlbumUrl: 'data:text/html,hi' }),
  );
});

test('renameImgbbImageTitle, moveImgbbImageToAlbum, and deleteImgbbAlbum keep saved links intact', () => {
  const { albums } = createImgbbAlbum([], { id: 'alb_1', title: 'ألبومي' }, 100);
  const initialHistory: ImgbbUploadResult[] = [
    {
      id: 'img_1',
      title: 'original-name',
      url: 'https://i.ibb.co/demo/one.png',
      displayUrl: 'https://i.ibb.co/demo/one.png',
      viewerUrl: 'https://ibb.co/img_1',
      albumId: 'alb_1',
    },
  ];

  const renamed = renameImgbbImageTitle(initialHistory, 'img_1', 'عنوان معدل');
  assert.equal(renamed[0].title, 'عنوان معدل');
  assert.equal(renamed[0].originalTitle, 'original-name');
  assert.throws(() => renameImgbbImageTitle(renamed, 'img_1', '   '));

  const moved = moveImgbbImageToAlbum(renamed, 'img_1', undefined);
  assert.equal(moved[0].albumId, undefined);

  const movedBack = moveImgbbImageToAlbum(moved, 'img_1', 'alb_1');
  assert.equal(movedBack[0].albumId, 'alb_1');

  const afterDelete = deleteImgbbAlbum(albums, movedBack, 'alb_1');
  assert.equal(afterDelete.albums.length, 0);
  assert.equal(afterDelete.history.length, 1);
  assert.equal(afterDelete.history[0].albumId, undefined);

  const removed = removeImgbbImage(afterDelete.history, 'img_1');
  assert.equal(removed.length, 0);
});

test('formatAlbumLinksForExport escapes HTML entities and supports all link formats', () => {
  const items: ImgbbUploadResult[] = [
    {
      id: 'x1',
      title: 'Sakura "<script>" & Art',
      url: 'https://i.ibb.co/demo/sakura.png',
      displayUrl: 'https://i.ibb.co/demo/sakura.png',
      viewerUrl: 'https://ibb.co/x1',
    },
  ];

  assert.equal(
    formatAlbumLinksForExport(items, 'direct'),
    'https://i.ibb.co/demo/sakura.png',
  );
  assert.equal(
    formatAlbumLinksForExport(items, 'viewer'),
    'https://ibb.co/x1',
  );
  assert.equal(
    formatAlbumLinksForExport(items, 'bbcode'),
    '[url=https://ibb.co/x1][img]https://i.ibb.co/demo/sakura.png[/img][/url]',
  );
  const html = formatAlbumLinksForExport(items, 'html');
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /&amp; Art/);

  const md = formatAlbumLinksForExport(items, 'markdown');
  assert.match(md, /^\[!\[.*\]\(https:\/\/i\.ibb\.co\/demo\/sakura\.png\)\]\(https:\/\/ibb\.co\/x1\)$/);
});

test('ImgBB batch queue deduplicates URLs, tracks progress, and resets failed items for retry', () => {
  assert.equal(buildBatchItemTitle('ニコ・ロビン', 0, 3), 'ニコ・ロビン (1/3)');
  assert.equal(buildBatchItemTitle('ニコ・ロビン', 0, 1), 'ニコ・ロビン');

  const q0 = createImgbbBatchQueue('ニコ・ロビン', [
    { url: 'https://i.pximg.net/img-original/1_p0.jpg' },
    { url: 'https://i.pximg.net/img-original/1_p0.jpg' }, // duplicate
    { url: 'javascript:alert(1)' }, // unsafe
    { url: 'https://i.pximg.net/img-original/1_p1.jpg' },
    { url: 'https://i.pximg.net/img-original/1_p2.jpg' },
  ]);

  assert.equal(q0.length, 3);
  assert.equal(q0[0].title, 'ニコ・ロビン (1/3)');
  assert.equal(q0[2].title, 'ニコ・ロビン (3/3)');
  assert.deepEqual(summarizeImgbbBatchProgress(q0), {
    total: 3,
    pending: 3,
    uploading: 0,
    uploaded: 0,
    skipped: 0,
    failed: 0,
    completed: 0,
    percent: 0,
    isFinished: false,
  });

  let q1 = updateImgbbBatchItem(q0, 'batch_1', { status: 'uploaded' });
  q1 = updateImgbbBatchItem(q1, 'batch_2', {
    status: 'failed',
    error: 'Network error',
  });
  q1 = updateImgbbBatchItem(q1, 'batch_3', { status: 'uploading' });

  const mid = summarizeImgbbBatchProgress(q1);
  assert.equal(mid.uploaded, 1);
  assert.equal(mid.failed, 1);
  assert.equal(mid.uploading, 1);
  assert.equal(mid.completed, 2);
  assert.equal(mid.percent, 67);
  assert.equal(mid.isFinished, false);

  const q2 = updateImgbbBatchItem(q1, 'batch_3', { status: 'uploaded' });
  assert.equal(summarizeImgbbBatchProgress(q2).percent, 100);
  assert.equal(summarizeImgbbBatchProgress(q2).isFinished, true);

  const retried = resetFailedBatchItems(q2);
  assert.equal(retried[1].status, 'pending');
  assert.equal(retried[1].error, undefined);
  assert.equal(retried[0].status, 'uploaded');
  assert.equal(summarizeImgbbBatchProgress(retried).pending, 1);
});

test('ImgBB duplicate guards reuse existing folder albums and skip previously uploaded images', () => {
  assert.equal(
    normalizeImgbbDedupeUrl('HTTPS://I.PXIMG.NET/img/1_p0.jpg#section'),
    'https://i.pximg.net/img/1_p0.jpg',
  );

  const { albums } = createImgbbAlbum(
    [],
    {
      id: 'alb_pixiv_152',
      title: 'Nico Robin Set',
      sourceFolderKey: '152787603',
    },
    1000,
  );

  // Match by sourceFolderKey even if folder title was edited
  const matchedByKey = findExistingImgbbAlbumForFolder(albums, {
    title: 'Renamed Title',
    sourceFolderKey: '152787603',
  });
  assert.equal(matchedByKey?.id, 'alb_pixiv_152');

  // Match by case-insensitive normalized title when key is omitted
  const matchedByTitle = findExistingImgbbAlbumForFolder(albums, {
    title: '  nico   robin set  ',
  });
  assert.equal(matchedByTitle?.id, 'alb_pixiv_152');

  const history: ImgbbUploadResult[] = [
    {
      id: 'ibb_existing_1',
      title: 'Nico Robin (1/2)',
      url: 'https://i.ibb.co/demo/uploaded_1.jpg',
      displayUrl: 'https://i.ibb.co/demo/uploaded_1.jpg',
      viewerUrl: 'https://ibb.co/ibb_existing_1',
      albumId: 'alb_pixiv_152',
      sourceUrl: 'https://i.pximg.net/img/1_p0.jpg',
    },
  ];

  assert.equal(
    findDuplicateImgbbUpload(history, 'https://i.pximg.net/img/1_p0.jpg#frag')?.id,
    'ibb_existing_1',
  );
  assert.equal(
    findDuplicateImgbbUpload(history, 'https://i.pximg.net/img/1_p1.jpg'),
    undefined,
  );

  const queue = createImgbbBatchQueue(
    'Nico Robin Set',
    [
      { url: 'https://i.pximg.net/img/1_p0.jpg' },
      { url: 'https://i.pximg.net/img/1_p1.jpg' },
    ],
    history,
  );

  assert.equal(queue[0].status, 'skipped');
  assert.equal(queue[0].result?.id, 'ibb_existing_1');
  assert.equal(queue[1].status, 'pending');

  const summary = summarizeImgbbBatchProgress(queue);
  assert.equal(summary.skipped, 1);
  assert.equal(summary.pending, 1);
  assert.equal(summary.completed, 1);
  assert.equal(summary.percent, 50);
  assert.equal(summary.isFinished, false);
});

test('sanitizeImgbbAlbums and createImgbbAlbum deduplicate repeated album titles like Nico Ruben', () => {
  const deduped = sanitizeImgbbAlbums([
    {
      id: 'alb_1',
      title: 'Nico Ruben',
      privacy: 'public',
      createdAt: 100,
      updatedAt: 100,
    },
    {
      id: 'alb_2',
      title: '  nico   ruben  ',
      description: 'Nico Robin, bikini',
      imgbbAlbumUrl: 'https://ibb.co/album/abc',
      privacy: 'public',
      createdAt: 200,
      updatedAt: 300,
    },
  ]);

  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].title, 'Nico Ruben');
  assert.equal(deduped[0].description, 'Nico Robin, bikini');
  assert.equal(deduped[0].imgbbAlbumUrl, 'https://ibb.co/album/abc');
  assert.equal(deduped[0].updatedAt, 300);

  const afterCreate = createImgbbAlbum(deduped, {
    title: 'nico ruben',
    description: 'Nico Robin, skirt, sunglasses',
  });
  assert.equal(afterCreate.albums.length, 1);
  assert.equal(afterCreate.album.id, 'alb_1');
  assert.equal(afterCreate.album.description, 'Nico Robin, skirt, sunglasses');
});

