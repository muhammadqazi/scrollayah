// Feed rules: daily order, resume positions and text fitting.
// Run: npm test (Node strips the types from the imported .ts files).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { clampLines, FIT_STEPS, lastStep, startStep } from '../src/feed/fit.ts';
import { dailyOrder, dayKey, forYouStartIndex, inOrderStartIndex, isFeedMode, mushafOrder } from '../src/feed/order.ts';

const TOTAL = 6236;
// Recorded from the first run; see the "stable across releases" test.
const FIRST_FIVE_2026_11_02 = [4326, 6019, 3591, 705, 4763];

test('dayKey uses the local date with zero padding', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(dayKey(new Date(2026, 10, 2, 0, 0)), '2026-11-02');
});

test('dailyOrder is every verse exactly once', () => {
  const order = dailyOrder('2026-11-02', TOTAL);
  assert.equal(order.length, TOTAL);
  assert.deepEqual([...order].sort((a, b) => a - b), mushafOrder(TOTAL));
});

test('dailyOrder is the same all day and changes the next day', () => {
  assert.deepEqual(dailyOrder('2026-11-02', TOTAL), dailyOrder('2026-11-02', TOTAL));
  assert.notDeepEqual(dailyOrder('2026-11-02', TOTAL).slice(0, 20), dailyOrder('2026-11-03', TOTAL).slice(0, 20));
});

test('dailyOrder is stable across releases (a change would reshuffle everyone mid-day)', () => {
  assert.deepEqual(dailyOrder('2026-11-02', TOTAL).slice(0, 5), FIRST_FIVE_2026_11_02);
});

test('dailyOrder is actually shuffled', () => {
  const order = dailyOrder('2026-11-02', TOTAL);
  const inPlace = order.filter((id, i) => id === i + 1).length;
  assert.ok(inPlace < 20, `${inPlace} verses kept their mushaf position`);
});

test('For you resumes only on the same day', () => {
  assert.equal(forYouStartIndex(null, '2026-11-02', TOTAL), 0);
  assert.equal(forYouStartIndex({ day: '2026-11-02', index: 41 }, '2026-11-02', TOTAL), 41);
  assert.equal(forYouStartIndex({ day: '2026-11-01', index: 41 }, '2026-11-02', TOTAL), 0);
});

test('resume positions reject bad stored values', () => {
  assert.equal(forYouStartIndex({ day: '2026-11-02', index: -3 }, '2026-11-02', TOTAL), 0);
  assert.equal(forYouStartIndex({ day: '2026-11-02', index: 1.5 }, '2026-11-02', TOTAL), 0);
  assert.equal(forYouStartIndex({ day: '2026-11-02', index: 99999 }, '2026-11-02', TOTAL), TOTAL - 1);
  assert.equal(inOrderStartIndex(null, TOTAL), 0);
  assert.equal(inOrderStartIndex(8, TOTAL), 7);
  assert.equal(inOrderStartIndex(0, TOTAL), 0);
  assert.equal(inOrderStartIndex(7000, TOTAL), TOTAL - 1);
});

test('isFeedMode accepts only the two modes', () => {
  assert.ok(isFeedMode('forYou'));
  assert.ok(isFeedMode('inOrder'));
  assert.ok(!isFeedMode('memorize'));
  assert.ok(!isFeedMode(null));
});

test('fit sizes shrink step by step and start from the design size', () => {
  assert.deepEqual(FIT_STEPS[0], { arabic: 42, translation: 20 });
  for (let i = 1; i < FIT_STEPS.length; i++) {
    assert.ok(FIT_STEPS[i].arabic < FIT_STEPS[i - 1].arabic);
    assert.ok(FIT_STEPS[i].translation <= FIT_STEPS[i - 1].translation);
  }
});

test('startStep grows with length and stays in range', () => {
  let previous = 0;
  for (const length of [1, 60, 61, 120, 200, 300, 450, 451, 1208]) {
    const step = startStep(length);
    assert.ok(step >= previous && step <= lastStep());
    previous = step;
  }
  assert.equal(startStep(10), 0);
});

test('clampLines fills the room and never drops below two lines', () => {
  const { arabicLines, translationLines } = clampLines(600, 120);
  const { arabic, translation } = FIT_STEPS[lastStep()];
  const used = arabicLines * arabic * 1.75 + translationLines * translation * 1.4;
  assert.ok(used <= 480, `used ${used} of 480`);
  assert.ok(arabicLines >= 2 && translationLines >= 2);
  assert.deepEqual(clampLines(50, 120), { arabicLines: 2, translationLines: 2 });
});
