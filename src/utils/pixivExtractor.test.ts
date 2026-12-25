import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parsePixivArtworkData,
  parsePixivArtworkId,
  parsePixivFeedData,
  parsePixivPageTarget,
} from './pixivExtractor.ts';

test('parsePixivPageTarget and parsePixivArtworkId route all Pixiv URL types', () => {
  assert.equal(
    parsePixivArtworkId('https://www.pixiv.net/en/artworks/136672244'),
    '136672244',
  );
  assert.deepEqual(
    parsePixivPageTarget('https://www.pixiv.net/'),
    { kind: 'home' },
  );
  assert.deepEqual(
    parsePixivPageTarget('https://www.pixiv.net/illustration'),
    { kind: 'illustrations' },
  );
  assert.deepEqual(
    parsePixivPageTarget('https://www.pixiv.net/en/manga'),
    { kind: 'manga' },
  );
  assert.deepEqual(
    parsePixivPageTarget('https://www.pixiv.net/discovery?mode=all'),
    { kind: 'discovery', mode: 'all' },
  );
  assert.deepEqual(
    parsePixivPageTarget('https://www.pixiv.net/en/tags/Ty%20Lee/artworks'),
    { kind: 'search', query: 'Ty Lee' },
  );
  assert.deepEqual(
    parsePixivPageTarget('https://accounts.pixiv.net/login'),
    { kind: 'login' },
  );
  assert.equal(
    parsePixivPageTarget('https://en.wikipedia.org/wiki/Sahara'),
    null,
  );
});

test('parsePixivArtworkData extracts all artwork pages with original URLs and metadata', () => {
  const parsed = parsePixivArtworkData({
    artworkId: '136672244',
    illustPayload: {
      body: {
        illustTitle: 'Ty Lee',
        userName: 'GoldDragonAI',
        tags: {
          tags: [{ tag: 'summer' }, { tag: 'beach' }],
        },
      },
    },
    pagesPayload: {
      body: [
        {
          urls: {
            regular: 'https://i.pximg.net/img-master/136672244_p0_master1200.jpg',
            original: 'https://i.pximg.net/img-original/136672244_p0.jpg',
          },
          width: 2737,
          height: 4000,
        },
        {
          urls: {
            regular: 'https://i.pximg.net/img-master/136672244_p1_master1200.jpg',
            original: 'https://i.pximg.net/img-original/136672244_p1.jpg',
          },
          width: 2737,
          height: 4000,
        },
      ],
    },
  });

  assert.ok(parsed);
  assert.equal(parsed.viewer.title, 'Ty Lee');
  assert.equal(parsed.viewer.author, 'GoldDragonAI');
  assert.equal(parsed.viewer.totalPages, 2);
  assert.deepEqual(parsed.viewer.tags, ['summer', 'beach']);
  assert.equal(parsed.images.length, 2);
  assert.equal(parsed.images[0].url, 'https://i.pximg.net/img-original/136672244_p0.jpg');
  assert.equal(parsed.images[0].requiresProxyPreview, true);
});

test('parsePixivArtworkData with includeAllQualities emits original (768x1536), regular (600x1200), small, and og:image', () => {
  const parsed = parsePixivArtworkData({
    artworkId: '998877',
    includeAllQualities: true,
    ogImageUrl: 'https://embed.pixiv.net/artwork.php?illust_id=998877',
    illustPayload: {
      body: {
        illustTitle: 'Sakura Different Styles',
        userName: 'Project Alice',
      },
    },
    pagesPayload: {
      body: [
        {
          urls: {
            small: 'https://i.pximg.net/c/540x540_70/img-master/998877_p0_master1200.jpg',
            regular: 'https://i.pximg.net/img-master/998877_p0_master1200.jpg',
            original: 'https://i.pximg.net/img-original/998877_p0.png',
          },
          width: 768,
          height: 1536,
        },
      ],
    },
  });

  assert.ok(parsed);
  assert.equal(parsed.viewer.totalPages, 1);
  assert.equal(parsed.images.length, 4);
  assert.equal(parsed.images[0].url, 'https://embed.pixiv.net/artwork.php?illust_id=998877');
  assert.equal(parsed.images[1].url, 'https://i.pximg.net/img-original/998877_p0.png');
  assert.equal(parsed.images[1].initialWidth, 768);
  assert.equal(parsed.images[1].initialHeight, 1536);
  assert.equal(parsed.images[2].url, 'https://i.pximg.net/img-master/998877_p0_master1200.jpg');
  assert.equal(parsed.images[2].initialWidth, 600);
  assert.equal(parsed.images[2].initialHeight, 1200);
  assert.equal(parsed.images[3].initialWidth, 270);
  assert.equal(parsed.images[3].initialHeight, 540);
});

test('parsePixivFeedData parses discovery and ranking payloads into interactive feed items', () => {
  const discovery = parsePixivFeedData({
    section: 'discovery',
    heading: 'Discovery',
    payload: {
      body: {
        illusts: [
          {
            id: '153064614',
            title: 'Artwork One',
            userName: 'ArtistA',
            url: 'https://i.pximg.net/c/360x360_70/img-master/153064614_p0.jpg',
            width: 1200,
            height: 1600,
            pageCount: 7,
          },
        ],
      },
    },
  });

  assert.ok(discovery);
  assert.equal(discovery.viewer.items.length, 1);
  assert.equal(
    discovery.viewer.items[0].artworkUrl,
    'https://www.pixiv.net/en/artworks/153064614',
  );
  assert.equal(discovery.viewer.items[0].pageCount, 7);
  assert.equal(discovery.images[0].requiresProxyPreview, true);

  const ranking = parsePixivFeedData({
    section: 'home',
    heading: 'Pixiv Home',
    payload: {
      contents: [
        {
          illust_id: 153006759,
          title: 'Daily Top',
          user_name: 'Anmi',
          url: 'https://i.pximg.net/c/480x960/img-master/153006759_p0.jpg',
          width: 900,
          height: 1200,
          illust_page_count: '3',
        },
      ],
    },
  });

  assert.ok(ranking);
  assert.equal(ranking.viewer.items[0].title, 'Daily Top');
  assert.equal(ranking.viewer.items[0].pageCount, 3);
});
