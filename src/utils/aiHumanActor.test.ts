import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDeterministicHumanPath,
  computeDeterministicKeystrokeDelays,
  easeInOutCubic,
} from './aiHumanActor';

test('easeInOutCubic is strictly bounded and monotonic from 0 to 1', () => {
  assert.equal(easeInOutCubic(-0.5), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.5), 1);
  assert.ok(easeInOutCubic(0.25) < easeInOutCubic(0.5));
  assert.ok(easeInOutCubic(0.5) < easeInOutCubic(0.75));
});

test('computeDeterministicHumanPath produces reproducible curved trajectory landing exactly on target', () => {
  const from = { x: 100, y: 600 };
  const to = { x: 820, y: 180 };

  const pathA = computeDeterministicHumanPath(from, to, 12, 1);
  const pathB = computeDeterministicHumanPath(from, to, 12, 1);

  assert.deepEqual(pathA, pathB);
  assert.equal(pathA.length, 12);
  assert.deepEqual(pathA[pathA.length - 1], to);

  // Midpoint should curve smoothly away from a straight line
  const mid = pathA[5];
  const straightMidX = (from.x + to.x) / 2;
  const straightMidY = (from.y + to.y) / 2;
  const deviation = Math.hypot(mid.x - straightMidX, mid.y - straightMidY);
  assert.ok(deviation > 3, `expected subtle human curve deviation, got ${deviation}`);

  // Zero-distance path returns exact target without NaN
  const same = computeDeterministicHumanPath({ x: 50, y: 50 }, { x: 50, y: 50 }, 10, 1);
  assert.deepEqual(same, [{ x: 50, y: 50 }]);
});

test('computeDeterministicKeystrokeDelays is deterministic and pauses slightly longer on spaces and punctuation', () => {
  const text = 'Nico Robin - One Piece!';
  const delaysA = computeDeterministicKeystrokeDelays(text, 40);
  const delaysB = computeDeterministicKeystrokeDelays(text, 40);

  assert.deepEqual(delaysA, delaysB);
  assert.equal(delaysA.length, text.length);

  const spaceDelay = delaysA[text.indexOf(' ')];
  const punctDelay = delaysA[text.indexOf('!')];
  const letterDelay = delaysA[0];
  assert.ok(spaceDelay > letterDelay);
  assert.ok(punctDelay > spaceDelay);
});
