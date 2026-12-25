import type { DetectedImageFormat } from '../types/gallery.ts';

export interface ParsedImageHeaderInfo {
  width?: number;
  height?: number;
  format?: DetectedImageFormat;
}

function readUInt16BE(buf: Uint8Array, offset: number): number {
  return (buf[offset] << 8) | buf[offset + 1];
}

function readUInt16LE(buf: Uint8Array, offset: number): number {
  return buf[offset] | (buf[offset + 1] << 8);
}

function readUInt24LE(buf: Uint8Array, offset: number): number {
  return buf[offset] | (buf[offset + 1] << 8) | (buf[offset + 2] << 16);
}

function readUInt32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset] << 24) >>> 0) +
    (buf[offset + 1] << 16) +
    (buf[offset + 2] << 8) +
    buf[offset + 3]
  );
}

function parsePngDimensions(buf: Uint8Array): ParsedImageHeaderInfo | null {
  if (
    buf.length < 24 ||
    buf[0] !== 0x89 ||
    buf[1] !== 0x50 ||
    buf[2] !== 0x4e ||
    buf[3] !== 0x47
  ) {
    return null;
  }
  const width = readUInt32BE(buf, 16);
  const height = readUInt32BE(buf, 20);
  if (width > 0 && height > 0 && width < 100000 && height < 100000) {
    return { width, height, format: 'png' };
  }
  return { format: 'png' };
}

function parseGifDimensions(buf: Uint8Array): ParsedImageHeaderInfo | null {
  if (
    buf.length < 10 ||
    buf[0] !== 0x47 ||
    buf[1] !== 0x49 ||
    buf[2] !== 0x46
  ) {
    return null;
  }
  const width = readUInt16LE(buf, 6);
  const height = readUInt16LE(buf, 8);
  if (width > 0 && height > 0) {
    return { width, height, format: 'gif' };
  }
  return { format: 'gif' };
}

function parseWebpDimensions(buf: Uint8Array): ParsedImageHeaderInfo | null {
  if (
    buf.length < 30 ||
    buf[0] !== 0x52 ||
    buf[1] !== 0x49 ||
    buf[2] !== 0x46 ||
    buf[3] !== 0x46 ||
    buf[8] !== 0x57 ||
    buf[9] !== 0x45 ||
    buf[10] !== 0x42 ||
    buf[11] !== 0x50
  ) {
    return null;
  }

  const chunkType = String.fromCharCode(buf[12], buf[13], buf[14], buf[15]);
  if (chunkType === 'VP8X' && buf.length >= 30) {
    const width = readUInt24LE(buf, 24) + 1;
    const height = readUInt24LE(buf, 27) + 1;
    return { width, height, format: 'webp' };
  }
  if (chunkType === 'VP8 ' && buf.length >= 30) {
    if (buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = readUInt16LE(buf, 26) & 0x3fff;
      const height = readUInt16LE(buf, 28) & 0x3fff;
      return { width, height, format: 'webp' };
    }
  }
  if (chunkType === 'VP8L' && buf.length >= 25) {
    if (buf[20] === 0x2f) {
      const b0 = buf[21];
      const b1 = buf[22];
      const b2 = buf[23];
      const b3 = buf[24];
      const width = 1 + (((b1 & 0x3f) << 8) | b0);
      const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      return { width, height, format: 'webp' };
    }
  }
  return { format: 'webp' };
}

function parseJpegDimensions(buf: Uint8Array): ParsedImageHeaderInfo | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) {
    return null;
  }

  let offset = 2;
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    while (offset < buf.length && buf[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= buf.length) break;

    const marker = buf[offset];
    offset += 1;

    // Standalone markers (no length)
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      continue;
    }
    // Start of Scan: image data begins, stop parsing markers
    if (marker === 0xda) {
      break;
    }

    if (offset + 2 > buf.length) break;
    const segLen = readUInt16BE(buf, offset);
    if (segLen < 2) break;

    // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);

    if (isSof && offset + 7 <= buf.length) {
      const height = readUInt16BE(buf, offset + 3);
      const width = readUInt16BE(buf, offset + 5);
      if (width > 0 && height > 0) {
        return { width, height, format: 'jpg' };
      }
    }

    offset += segLen;
  }

  return { format: 'jpg' };
}

export function parseImageHeaderInfo(buf: Uint8Array): ParsedImageHeaderInfo | null {
  if (!buf || buf.length < 4) return null;

  const png = parsePngDimensions(buf);
  if (png) return png;

  const jpeg = parseJpegDimensions(buf);
  if (jpeg) return jpeg;

  const webp = parseWebpDimensions(buf);
  if (webp) return webp;

  const gif = parseGifDimensions(buf);
  if (gif) return gif;

  return null;
}

export function parseTotalBytesFromContentRange(header: string | null): number | undefined {
  if (!header) return undefined;
  const match = header.match(/\/(\d+)\s*$/);
  if (!match?.[1]) return undefined;
  const total = Number(match[1]);
  return Number.isFinite(total) && total > 0 ? total : undefined;
}
