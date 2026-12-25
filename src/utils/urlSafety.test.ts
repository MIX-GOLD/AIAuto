import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDownloadFilename,
  buildGoogleEmbedUrl,
  isBlockedHostname,
  isPrivateOrReservedIp,
  looksLikeWebsiteUrl,
  normalizeWebsiteUrl,
  resolveInputToTarget,
} from './urlSafety';

test('looksLikeWebsiteUrl and resolveInputToTarget distinguish websites from search terms', () => {
  assert.equal(looksLikeWebsiteUrl('https://en.wikipedia.org/wiki/Sahara'), true);
  assert.equal(looksLikeWebsiteUrl('wikipedia.org'), true);
  assert.equal(looksLikeWebsiteUrl('https://'), false);
  assert.equal(looksLikeWebsiteUrl('example.c'), false);
  assert.equal(looksLikeWebsiteUrl('desert dunes'), false);

  assert.equal(
    normalizeWebsiteUrl('en.wikipedia.org/wiki/Desert'),
    'https://en.wikipedia.org/wiki/Desert',
  );

  assert.deepEqual(
    resolveInputToTarget('en.wikipedia.org/wiki/Desert', 'web'),
    { kind: 'website', url: 'https://en.wikipedia.org/wiki/Desert' },
  );
  assert.deepEqual(resolveInputToTarget('desert', 'web'), {
    kind: 'google',
    url: buildGoogleEmbedUrl('desert', 'web'),
  });
});

test('SSRF guards reject private IPs and local hostnames', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('10.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('8.8.8.8'), false);

  assert.equal(isBlockedHostname('localhost'), true);
  assert.equal(isBlockedHostname('metadata.google.internal'), true);
  assert.equal(isBlockedHostname('en.wikipedia.org'), false);
});

test('buildDownloadFilename formats selected extension cleanly', () => {
  assert.equal(buildDownloadFilename('Desert Dunes!', 'png'), 'Desert-Dunes.png');
  assert.equal(buildDownloadFilename('   ', 'original', 'webp'), 'site-image.webp');
});
