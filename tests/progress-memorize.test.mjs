// Streaks, khatm estimates, the memorize schedule and the feeling lists.
// Run: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

import { FEELINGS } from '../src/feed/feelings.ts';
import {
  againTomorrow,
  firstDue,
  hiddenWords,
  isWord,
  knewIt,
  LAST_STAGE,
  memorizeSession,
  nextBlank,
  STARTER_KEYS,
  wordBank,
} from '../src/memorize/schedule.ts';
import {
  addDays,
  bestStreak,
  currentStreak,
  daysBetween,
  khatmDays,
  khatmPercent,
  weekStrip,
} from '../src/progress/days.ts';

const counts = (entries) => new Map(Object.entries(entries));

test('addDays and daysBetween cross months, years and leap days', () => {
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(addDays('2026-01-01', -1), '2025-12-31');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(daysBetween('2026-10-25', '2026-11-02'), 8);
});

test('streak counts back from today, or from yesterday until today is met', () => {
  const log = counts({ '2026-10-30': 3, '2026-10-31': 4, '2026-11-01': 3, '2026-11-02': 1 });
  assert.equal(currentStreak(log, 3, '2026-11-02'), 3);
  assert.equal(currentStreak(log, 1, '2026-11-02'), 4);
  assert.equal(currentStreak(log, 3, '2026-11-04'), 0);
  assert.equal(currentStreak(new Map(), 3, '2026-11-02'), 0);
});

test('best streak finds the longest run', () => {
  const log = counts({ '2026-10-01': 3, '2026-10-02': 3, '2026-10-05': 3, '2026-10-06': 3, '2026-10-07': 3, '2026-10-08': 1 });
  assert.equal(bestStreak(log, 3), 3);
  assert.equal(bestStreak(log, 1), 4);
});

test('week strip runs Sunday to Saturday', () => {
  // 2026-11-02 is a Monday.
  const week = weekStrip(counts({ '2026-11-01': 3, '2026-11-02': 1 }), 3, '2026-11-02');
  assert.equal(week[0].day, '2026-11-01');
  assert.deepEqual(
    week.map((d) => d.state),
    ['done', 'today', 'later', 'later', 'later', 'later', 'later'],
  );
});

test('khatm estimates match the design examples', () => {
  assert.equal(khatmPercent(249), 3);
  assert.equal(khatmPercent(6236), 100);
  assert.equal(khatmDays(249, 3), 1996);
  assert.equal(khatmDays(6236, 3), 0);
  assert.ok(Math.abs(khatmDays(249, 'page') - 580) <= 1);
});

test('memorize: review the day it is added, then 1, 3, 7, 14, 30 days, then finished', () => {
  assert.equal(firstDue('2026-11-02'), '2026-11-02');
  assert.deepEqual(knewIt(0, '2026-11-02'), { stage: 1, due: '2026-11-03', learned: false });
  assert.deepEqual(knewIt(1, '2026-11-03'), { stage: 2, due: '2026-11-06', learned: false });
  assert.deepEqual(knewIt(4, '2026-11-03'), { stage: 5, due: '2026-12-03', learned: false });
  assert.equal(LAST_STAGE, 5);
  assert.equal(knewIt(LAST_STAGE, '2026-11-03').learned, true);
  assert.deepEqual(againTomorrow(2, '2026-11-03'), { stage: 2, due: '2026-11-04', learned: false });
});

test('hidden words: fixed, more each stage, first word and pause marks kept', () => {
  // Plain tokens stand in for Arabic words here; real Quran text is never typed into tests.
  const tokens = ['بب', 'تت', 'ثث', 'ۚ', 'جج', 'حح', 'خخ', 'دد', 'ذذ', 'رر'];
  assert.ok(!isWord('ۚ'));
  const s0 = hiddenWords(tokens, 255, 0);
  const s4 = hiddenWords(tokens, 255, LAST_STAGE);
  assert.deepEqual([...s0], [...hiddenWords(tokens, 255, 0)]);
  assert.ok(s0.size >= 1 && s4.size > s0.size);
  for (const set of [s0, s4]) {
    assert.ok(!set.has(0), 'first word is the cue');
    assert.ok(!set.has(3), 'pause mark is never hidden');
  }
  assert.equal(hiddenWords(['بب'], 1, 4).size, 0);
});

test('every feeling verse exists, with no repeats inside a list', () => {
  const db = new DatabaseSync('assets/db/scrollayah.db', { readOnly: true });
  const has = db.prepare('SELECT 1 FROM verses WHERE key = ?');
  for (const [feeling, keys] of Object.entries(FEELINGS)) {
    assert.equal(new Set(keys).size, keys.length, `${feeling} repeats a verse`);
    for (const key of keys) assert.ok(has.get(key), `${feeling}: ${key} is not a verse`);
  }
});

test('a memorize session puts due reviews first, then the rest to practise', () => {
  const q = [
    { verseId: 1, stage: 2, due: '2026-11-10', learned: false },
    { verseId: 2, stage: 1, due: '2026-11-06', learned: false },
    { verseId: 3, stage: 5, due: '2026-10-01', learned: true },
    { verseId: 4, stage: 0, due: '2026-11-07', learned: false },
    { verseId: 5, stage: 0, due: '2026-11-01', learned: false },
  ];
  const s = memorizeSession(q, '2026-11-06');
  assert.deepEqual(
    s.map((x) => [x.verseId, x.kind]),
    [[2, 'due'], [5, 'due'], [4, 'practice'], [1, 'practice'], [3, 'practice']],
  );
  // Nothing due still gives the whole list to practise; only an empty list gives nothing.
  assert.equal(memorizeSession(q.filter((m) => m.due > '2026-11-06'), '2026-11-06').length, 2);
  assert.deepEqual(memorizeSession([], '2026-11-06'), []);
});

test('starter ayat: Al-Fatihah and the last three surahs', () => {
  assert.equal(STARTER_KEYS.length, 7 + 4 + 5 + 6);
  assert.equal(STARTER_KEYS[0], '1:1');
  assert.equal(STARTER_KEYS.at(-1), '114:6');
});

test('word hints: tiles are the hidden words, fixed order, blanks fill in reading order', () => {
  // Stand-in words (single letters), not Quran text.
  const tokens = ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز'];
  const hidden = hiddenWords(tokens, 1735, 3);
  const bank = wordBank(hidden, 1735);
  assert.deepEqual([...bank].sort((a, b) => a - b), [...hidden].sort((a, b) => a - b));
  assert.deepEqual(wordBank(hidden, 1735), bank);
  const first = Math.min(...hidden);
  assert.equal(nextBlank(hidden, new Set()), first);
  assert.equal(nextBlank(hidden, new Set(hidden)), null);
  const rest = [...hidden].filter((i) => i !== first);
  assert.equal(nextBlank(hidden, new Set([first])), rest.length ? Math.min(...rest) : null);
});
