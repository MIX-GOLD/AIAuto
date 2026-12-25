import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildZipArchive, computeCrc32 } from './zipBuilder';

test('computeCrc32 matches standard IEEE 802.3 vector', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(computeCrc32(bytes), 0xcbf43926);
});

test('buildZipArchive produces a valid PKZIP archive with nested paths and UTF-8 content', () => {
  const archive = buildZipArchive([
    { path: '.github/workflows/build-apk.yml', content: 'name: Build\n' },
    { path: 'app/src/main/AndroidManifest.xml', content: '<manifest label="أفق للصور" />\n' },
    { path: '/leading/slash.txt', content: 'ok' },
  ]);

  // Starts with PK local file header signature (0x04034b50)
  assert.equal(archive[0], 0x50);
  assert.equal(archive[1], 0x4b);
  assert.equal(archive[2], 0x03);
  assert.equal(archive[3], 0x04);

  // Validate End of Central Directory count (3 entries)
  const eocdOffset = archive.length - 22;
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 8, true), 3);
  assert.equal(view.getUint16(eocdOffset + 10, true), 3);

  // Verify using system unzip -t if available
  const dir = mkdtempSync(join(tmpdir(), 'ofoq-zip-test-'));
  const zipPath = join(dir, 'test.zip');
  try {
    writeFileSync(zipPath, archive);
    const out = execFileSync('unzip', ['-t', zipPath], { encoding: 'utf8' });
    assert.match(out, /No errors detected in compressed data/);
    assert.match(out, /\.github\/workflows\/build-apk\.yml/);
    assert.match(out, /leading\/slash\.txt/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
