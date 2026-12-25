import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractImagesFromHtml,
  extractPageTitle,
} from './htmlImageExtractor';

test('extractPageTitle extracts and cleans page title', () => {
  const html = '<html><head><title>  Sahara &amp; Dunes  </title></head></html>';
  assert.equal(extractPageTitle(html), 'Sahara & Dunes');
});

test('extractImagesFromHtml resolves relative, srcset, og:image, and filters trackers/svg', () => {
  const html = `
    <html>
      <head>
        <meta property="og:image" content="https://cdn.example.com/hero.jpg" />
      </head>
      <body>
        <img src="/images/desert.jpg" alt="Desert Dunes" width="800" height="600" />
        <img data-src="//images.example.org/mountain.webp" alt="Mountain" />
        <img srcset="/small.jpg 400w, /large.jpg 1600w" src="/small.jpg" alt="Responsive" />
        <img src="/icons/logo.svg" alt="Vector Icon" />
        <img src="/pixel.gif" width="1" height="1" />
        <img src="javascript:alert(1)" />
        <img src="/images/desert.jpg" alt="Duplicate" />
      </body>
    </html>
  `;

  const images = extractImagesFromHtml(html, 'https://example.com/article/sahara');
  assert.deepEqual(
    images.map((img) => ({ url: img.url, alt: img.alt })),
    [
      { url: 'https://cdn.example.com/hero.jpg', alt: 'صورة مميزة من الصفحة' },
      { url: 'https://example.com/images/desert.jpg', alt: 'Desert Dunes' },
      { url: 'https://images.example.org/mountain.webp', alt: 'Mountain' },
      { url: 'https://example.com/large.jpg', alt: 'Responsive' },
    ],
  );
});

test('extractImagesFromHtml with includeAllQualities emits all srcset, picture, and linked quality variants', () => {
  const html = `
    <html>
      <body>
        <picture>
          <source srcset="/art-1536.png 768w, /art-1200.jpg 600w" type="image/jpeg" />
          <img srcset="/thumb-600.jpg 600w, /full-1536.png 768w" src="/fallback.jpg" alt="Artwork" />
        </picture>
        <a href="/download/full-res.png">Full PNG</a>
      </body>
    </html>
  `;

  const images = extractImagesFromHtml(html, 'https://example.com/post/1', 120, {
    includeAllQualities: true,
  });

  assert.deepEqual(
    images.map((img) => ({ url: img.url, initialWidth: img.initialWidth })),
    [
      { url: 'https://example.com/full-1536.png', initialWidth: 768 },
      { url: 'https://example.com/thumb-600.jpg', initialWidth: 600 },
      { url: 'https://example.com/fallback.jpg', initialWidth: undefined },
      { url: 'https://example.com/art-1536.png', initialWidth: 768 },
      { url: 'https://example.com/art-1200.jpg', initialWidth: 600 },
      { url: 'https://example.com/download/full-res.png', initialWidth: undefined },
    ],
  );
});
