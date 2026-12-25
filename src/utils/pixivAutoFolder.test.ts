import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IMGBB_WEBVIEW_AUTO_ALBUM_JS,
  IMGBB_WEBVIEW_AUTO_UPLOAD_JS,
  buildImgbbAlbumPayloadFromFolder,
  buildPixivFolderTagsTxt,
  collectUniqueFolderAuthors,
  collectUniqueFolderTags,
  createOrUpdatePixivFolder,
  deletePixivFolder,
  extractBestQualityPostImages,
  filterPixivSmartFolders,
  formatImgbbAlbumShortTitle,
  formatPixivTagsText,
  isImgbbUserProfileUrl,
  normalizePixivTags,
  renamePixivFolder,
  sanitizeImgbbAccountUrl,
  sanitizePixivFolders,
  toSafeFolderDirName,
  updatePixivFolderTags,
} from './pixivAutoFolder';
import { parsePixivArtworkData } from './pixivExtractor';

test('normalizePixivTags strips hashtags, deduplicates case-insensitively, and formats outputs', () => {
  const tags = normalizePixivTags(['#NicoRobin', 'ONE PIECE', 'nicorobin', '  #beach  ', '']);
  assert.deepEqual(tags, ['NicoRobin', 'ONE PIECE', 'beach']);
  assert.equal(
    formatPixivTagsText(tags, 'hashtags'),
    '#NicoRobin #ONE_PIECE #beach',
  );
  assert.equal(formatPixivTagsText(tags, 'comma'), 'NicoRobin, ONE PIECE, beach');
});

test('parsePixivArtworkData extracts both original and translated English tags without truncation', () => {
  const parsed = parsePixivArtworkData({
    artworkId: '152787603',
    illustPayload: {
      body: {
        illustTitle: 'Sakura Different Styles',
        userName: 'Project Alice',
        tags: {
          tags: [
            { tag: '春野サクラ', translation: { en: 'Sakura Haruno' } },
            { tag: 'NARUTO', translation: { en: 'NARUTO' } },
            { tag: 'AI生成', translation: { en: 'AI-generated' } },
          ],
        },
      },
    },
    pagesPayload: {
      body: [
        {
          urls: {
            original: 'https://i.pximg.net/img-original/152787603_p0.png',
            regular: 'https://i.pximg.net/img-master/152787603_p0_master1200.jpg',
          },
          width: 768,
          height: 1536,
        },
      ],
    },
  });

  assert.ok(parsed);
  assert.deepEqual(parsed.viewer.tags, [
    '春野サクラ',
    'Sakura Haruno',
    'NARUTO',
    'AI生成',
    'AI-generated',
  ]);
});

test('extractBestQualityPostImages drops OG embed previews and picks highest-res variant per page', () => {
  const images = extractBestQualityPostImages([
    {
      id: 'og',
      url: 'https://embed.pixiv.net/artwork.php?illust_id=152787603',
      alt: 'OG',
    },
    {
      id: 'p0-reg',
      url: 'https://i.pximg.net/img-master/152787603_p0_master1200.jpg',
      alt: 'p0 regular',
      initialWidth: 600,
      initialHeight: 1200,
    },
    {
      id: 'p0-orig',
      url: 'https://i.pximg.net/img-original/152787603_p0.png',
      alt: 'p0 original',
      initialWidth: 768,
      initialHeight: 1536,
    },
  ]);

  assert.equal(images.length, 1);
  assert.equal(images[0].url, 'https://i.pximg.net/img-original/152787603_p0.png');
  assert.equal(images[0].width, 768);
});

test('createOrUpdatePixivFolder, renamePixivFolder, updatePixivFolderTags, and deletePixivFolder manage folders cleanly', () => {
  assert.throws(() =>
    createOrUpdatePixivFolder([], {
      title: '   ',
      sourceUrl: 'https://www.pixiv.net/en/artworks/152787603',
      tags: [],
      images: [],
    }),
  );

  const created = createOrUpdatePixivFolder(
    [],
    {
      title: 'Sakura: Different / Styles?',
      artworkId: '152787603',
      sourceUrl: 'https://www.pixiv.net/en/artworks/152787603',
      author: 'Project Alice',
      tags: ['Sakura', 'NARUTO'],
      images: [
        {
          id: 'p0',
          url: 'https://i.pximg.net/img-original/152787603_p0.png',
          width: 768,
          height: 1536,
        },
        {
          id: 'bad',
          url: 'javascript:alert(1)',
        },
      ],
    },
    1000,
  );

  assert.equal(created.folder.safeDirName, toSafeFolderDirName('Sakura: Different / Styles?'));
  assert.equal(created.folder.images.length, 1);
  assert.deepEqual(created.folder.tags, ['Sakura', 'NARUTO']);

  const renamed = renamePixivFolder(
    created.folders,
    created.folder.id,
    'مجلد ساكورا HD',
    2000,
  );
  assert.equal(renamed[0].title, 'مجلد ساكورا HD');
  assert.equal(renamed[0].safeDirName, 'مجلد_ساكورا_HD');

  const retagged = updatePixivFolderTags(
    renamed,
    created.folder.id,
    '#ساكورا, أنمي, NARUTO',
    3000,
  );
  assert.deepEqual(retagged[0].tags, ['ساكورا', 'أنمي', 'NARUTO']);

  const tagsTxt = buildPixivFolderTagsTxt(retagged[0]);
  assert.match(tagsTxt, /Title: مجلد ساكورا HD/);
  assert.match(tagsTxt, /#ساكورا/);

  const sanitized = sanitizePixivFolders([
    ...retagged,
    { id: 'bad', title: '', images: [] },
  ]);
  assert.equal(sanitized.length, 1);

  const afterDelete = deletePixivFolder(retagged, created.folder.id);
  assert.equal(afterDelete.length, 0);
});

test('filterPixivSmartFolders filters by search query, Pixiv tag, and author accurately', () => {
  const step1 = createOrUpdatePixivFolder([], {
    title: 'ニコ・ロビン',
    author: '姫川まりん',
    sourceUrl: 'https://www.pixiv.net/en/artworks/152787603',
    tags: ['ニコ・ロビン', 'nico robin', 'OnePiece'],
    images: [],
  });
  const step2 = createOrUpdatePixivFolder(step1.folders, {
    title: 'Sakura Spring',
    author: 'ArtistB',
    sourceUrl: 'https://www.pixiv.net/en/artworks/999000111',
    tags: ['Naruto', 'Sakura', 'OnePiece'],
    images: [],
  });

  const all = step2.folders;
  assert.equal(filterPixivSmartFolders(all, { query: 'robin' }).length, 1);
  assert.equal(filterPixivSmartFolders(all, { query: '#naruto' }).length, 1);
  assert.equal(filterPixivSmartFolders(all, { query: '姫川まりん' }).length, 1);
  assert.equal(filterPixivSmartFolders(all, { author: 'ArtistB' }).length, 1);
  assert.equal(filterPixivSmartFolders(all, { tag: 'onepiece' }).length, 2);
  assert.equal(
    filterPixivSmartFolders(all, { tag: 'OnePiece', author: '姫川まりん' }).length,
    1,
  );

  const authors = collectUniqueFolderAuthors(all);
  assert.equal(authors.length, 2);
  const tags = collectUniqueFolderTags(all);
  assert.equal(tags[0].tag, 'OnePiece');
  assert.equal(tags[0].count, 2);
});

test('ImgBB profile URL sanitization, album payload mapping, and Kotlin-safe WebView script', () => {
  assert.equal(
    sanitizeImgbbAccountUrl('https://s-e-x-nsfw.imgbb.com/'),
    'https://s-e-x-nsfw.imgbb.com/',
  );
  assert.equal(sanitizeImgbbAccountUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeImgbbAccountUrl('https://evil.example.com/'), undefined);
  assert.equal(isImgbbUserProfileUrl('https://s-e-x-nsfw.imgbb.com/'), true);
  assert.equal(isImgbbUserProfileUrl('https://imgbb.com/login'), false);

  assert.equal(
    formatImgbbAlbumShortTitle('nico robin / December 3rd, 2026 - pixiv'),
    'nico robin December',
  );
  assert.equal(
    formatImgbbAlbumShortTitle('Sakura / May 1st, 2026 | pixiv'),
    'Sakura May',
  );

  const payload = buildImgbbAlbumPayloadFromFolder({
    title: 'nico robin / December 3rd, 2026 - pixiv',
    author: '姫川まりん',
    tags: ['ニコ・ロビン', 'Nico Robin', 'skirt', 'sunglasses', 'bikini'],
  });
  assert.equal(payload.albumName, 'nico robin December');
  assert.equal(payload.albumDescription, 'nico robin, skirt, sunglasses, bikini');
  assert.equal(payload.privacy, 'public');

  // Must embed cleanly inside Kotlin triple-quoted raw strings without unescaped $ or """
  assert.equal(IMGBB_WEBVIEW_AUTO_ALBUM_JS.includes('$'), false);
  assert.equal(IMGBB_WEBVIEW_AUTO_ALBUM_JS.includes('"""'), false);
  assert.match(IMGBB_WEBVIEW_AUTO_ALBUM_JS, /إجراءات/);
  assert.match(IMGBB_WEBVIEW_AUTO_ALBUM_JS, /إنشاء ألبوم/);
  assert.match(IMGBB_WEBVIEW_AUTO_ALBUM_JS, /تقديم/);
  assert.match(IMGBB_WEBVIEW_AUTO_ALBUM_JS, /onImgbbRequestEnglishTags/);
  assert.match(IMGBB_WEBVIEW_AUTO_ALBUM_JS, /__ofoqResolveImgbbTags/);
  assert.match(IMGBB_WEBVIEW_AUTO_ALBUM_JS, /__ofoq_imgbb_rtl_fix/);

  assert.equal(IMGBB_WEBVIEW_AUTO_UPLOAD_JS.includes('$'), false);
  assert.equal(IMGBB_WEBVIEW_AUTO_UPLOAD_JS.includes('"""'), false);
  assert.match(IMGBB_WEBVIEW_AUTO_UPLOAD_JS, /onImgbbBatchProgress/);
});

