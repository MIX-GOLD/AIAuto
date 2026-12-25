import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseImageHeaderInfo,
  parseTotalBytesFromContentRange,
} from './imageHeaderParser.ts';

test('parseImageHeaderInfo extracts PNG dimensions from IHDR header', () => {
  const buf = new Uint8Array(24);
  buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  // IHDR width = 768, height = 1536
  buf[16] = 0x00;
  buf[17] = 0x00;
  buf[18] = 0x03;
  buf[19] = 0x00;
  buf[20] = 0x00;
  buf[21] = 0x00;
  buf[22] = 0x06;
  buf[23] = 0x00;

  assert.deepEqual(parseImageHeaderInfo(buf), {
    width: 768,
    height: 1536,
    format: 'png',
  });
});

test('parseImageHeaderInfo extracts JPEG dimensions across APP0 and SOF0 markers', () => {
  const buf = new Uint8Array([
    0xff, 0xd8, // SOI
    0xff, 0xe0, 0x00, 0x10, // APP0 length 16
    0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
    0xff, 0xc0, 0x00, 0x11, 0x08, // SOF0
    0x04, 0xb0, // height = 1200
    0x02, 0x58, // width = 600
    0x03, 0x01, 0x22, 0x00,
  ]);

  assert.deepEqual(parseImageHeaderInfo(buf), {
    width: 600,
    height: 1200,
    format: 'jpg',
  });
});

test('parseImageHeaderInfo extracts GIF and WebP VP8X dimensions', () => {
  const gif = new Uint8Array([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61, // GIF89a
    0xb0, 0x04, // width 1200 LE
    0x76, 0x02, // height 630 LE
  ]);
  assert.deepEqual(parseImageHeaderInfo(gif), {
    width: 1200,
    height: 630,
    format: 'gif',
  });

  const webp = new Uint8Array(30);
  webp.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  webp.set([0x57, 0x45, 0x42, 0x50], 8); // WEBP
  webp.set([0x56, 0x50, 0x38, 0x58], 12); // VP8X
  // width-1 = 599 (0x0257), height-1 = 1199 (0x04af)
  webp[24] = 0x57;
  webp[25] = 0x02;
  webp[26] = 0x00;
  webp[27] = 0xaf;
  webp[28] = 0x04;
  webp[29] = 0x00;
  assert.deepEqual(parseImageHeaderInfo(webp), {
    width: 600,
    height: 1200,
    format: 'webp',
  });
});

test('parseTotalBytesFromContentRange extracts total file bytes', () => {
  assert.equal(parseTotalBytesFromContentRange('bytes 0-65535/57344'), 57344);
  assert.equal(parseTotalBytesFromContentRange('bytes 0-98303/14336'), 14336);
  assert.equal(parseTotalBytesFromContentRange('bytes 0-98303/*'), undefined);
  assert.equal(parseTotalBytesFromContentRange(null), undefined);
});
