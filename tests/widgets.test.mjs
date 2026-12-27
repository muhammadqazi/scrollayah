// What the home screen widgets show: today's ayah and the streak through the next two midnights.
// Run: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FEELINGS } from '../src/feed/feelings.ts';
import { dayKey } from '../src/feed/order.ts';
import { addDays } from '../src/progress/days.ts';
import { midnightIn, streakStates, WIDGET_AYAT, widgetAyahKey } from '../src/widgets/widget-data.ts';

test('widgets: the ayah comes from the curated feeling lists, each once', () => {
  const curated = new Set(Object.values(FEELINGS).flat());
  assert.equal(WIDGET_AYAT.length, curated.size);
  for (const key of WIDGET_AYAT) assert.ok(curated.has(key), key);
});

test('widgets: a different ayah every day, all of them before one repeats', () => {
  const days = WIDGET_AYAT.map((_, i) => widgetAyahKey(addDays('2026-11-02', i)));
  assert.equal(new Set(days).size, WIDGET_AYAT.length);
  assert.equal(widgetAyahKey('2026-11-02'), widgetAyahKey(addDays('2026-11-02', WIDGET_AYAT.length)));
  assert.equal(widgetAyahKey('2025-06-01'), widgetAyahKey('2025-06-01'));
});

test('widgets: midnights are local and roll over months', () => {
  const now = new Date(2026, 9, 31, 22, 15);
  assert.equal(dayKey(midnightIn(now, 0)), '2026-10-31');
  assert.equal(dayKey(midnightIn(now, 1)), '2026-11-01');
  assert.equal(midnightIn(now, 1).getHours(), 0);
});

test('widgets: goal met today keeps the streak after midnight, with a fresh count', () => {
  const counts = new Map([
    ['2026-10-31', 3],
    ['2026-11-01', 3],
    ['2026-11-02', 3],
  ]);
  const [today, tomorrow, after] = streakStates(counts, 3, new Date(2026, 10, 2, 20));
  assert.deepEqual(today, { day: '2026-11-02', streak: 3, count: 3 });
  assert.deepEqual(tomorrow, { day: '2026-11-03', streak: 3, count: 0 });
  assert.deepEqual(after, { day: '2026-11-04', streak: 0, count: 0 });
});

test('widgets: goal not met yet today still shows yesterday’s streak, then drops', () => {
  const counts = new Map([
    ['2026-11-01', 3],
    ['2026-11-02', 1],
  ]);
  const [today, tomorrow] = streakStates(counts, 3, new Date(2026, 10, 2, 9));
  assert.deepEqual(today, { day: '2026-11-02', streak: 1, count: 1 });
  assert.deepEqual(tomorrow, { day: '2026-11-03', streak: 0, count: 0 });
});
