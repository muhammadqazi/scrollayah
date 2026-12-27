/**
 * Memorize: an ayah added from the feed (double-tap) can be reviewed straight away, then comes back
 * 1, 3, 7, 14 and 30 days after each review you knew, with more words hidden each time. Between
 * reviews any ayah in the list can be practised without moving its schedule.
 * Pure functions, unit-tested with `npm test`.
 */
import { addDays } from '../progress/days.ts';

/** Days until the next review after knowing the ayah at each stage (stage 0 = just added). */
export const INTERVALS = [1, 3, 7, 14, 30] as const;
/** One review on the day it's added, then one after each interval. */
export const STAGES = INTERVALS.length + 1;
export const LAST_STAGE = STAGES - 1;
/** Share of words hidden at each stage. */
export const HIDDEN_SHARE = [0.2, 0.3, 0.45, 0.6, 0.75, 0.85] as const;

/** A newly added ayah is ready to review the same day. */
export const firstDue = (today: string) => today;

export type Review = { stage: number; due: string; learned: boolean };

/** "I knew it": move up a stage, or finish after the last one. */
export function knewIt(stage: number, today: string): Review {
  if (stage >= LAST_STAGE) return { stage: LAST_STAGE, due: today, learned: true };
  return { stage: stage + 1, due: addDays(today, INTERVALS[stage]), learned: false };
}

/** "Again tomorrow": same stage, back tomorrow. */
export const againTomorrow = (stage: number, today: string): Review => ({
  stage,
  due: addDays(today, 1),
  learned: false,
});

/** A token is a word when it holds an Arabic letter (pause marks stand alone and are never hidden). */
const ARABIC_LETTER = /[ء-يٮ-ۓۺ-ۼ]/;
export const isWord = (token: string) => ARABIC_LETTER.test(token);

/**
 * Which words to hide for this verse at this stage: a fixed choice (so the card looks the same
 * all day), always leaving the first word as a cue and hiding at least one word.
 */
export function hiddenWords(tokens: readonly string[], verseId: number, stage: number): ReadonlySet<number> {
  const words = tokens.map((t, i) => (isWord(t) ? i : -1)).filter((i) => i >= 0);
  if (words.length < 2) return new Set();
  const candidates = words.slice(1);
  const share = HIDDEN_SHARE[Math.min(Math.max(stage, 0), LAST_STAGE)];
  const count = Math.min(candidates.length, Math.max(1, Math.round(words.length * share)));
  // Order candidates by a small hash of (verse, stage, index) and take the first `count`.
  const score = (i: number) => mix(verseId, stage, i);
  return new Set([...candidates].sort((a, b) => score(a) - score(b)).slice(0, count));
}

/** A small fixed hash, so the same verse always hides (and shuffles) the same way. */
function mix(verseId: number, salt: number, i: number) {
  let h = (verseId * 2654435761) ^ (salt * 40503) ^ (i * 2246822519);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * Word hints: the hidden words as tiles to tap, each tile being its token's index. The order is
 * shuffled but fixed for the verse, so it doesn't jump around between visits.
 */
export function wordBank(hidden: ReadonlySet<number>, verseId: number): number[] {
  return [...hidden].sort((a, b) => mix(verseId, 7919, a) - mix(verseId, 7919, b));
}

/** The blank to fill next: the first hidden word, in reading order, that isn't filled yet. */
export function nextBlank(hidden: ReadonlySet<number>, filled: ReadonlySet<number>): number | null {
  let next: number | null = null;
  for (const i of hidden) if (!filled.has(i) && (next === null || i < next)) next = i;
  return next;
}

/** How an ayah comes up in a Memorize session. */
export type SessionKind = 'due' | 'practice' | 'starter';
export type SessionItem = { verseId: number; stage: number; kind: SessionKind; due: string; learned: boolean };

/**
 * One Memorize session, so the screen always has something: the reviews due today first (these
 * move the schedule), then every other ayah in the list to practise, soonest review first and
 * learned ones last. Practising doesn't move the schedule. An empty list gives an empty session;
 * the screen then offers starter ayat.
 */
export function memorizeSession(
  queue: readonly { verseId: number; stage: number; due: string; learned: boolean }[],
  today: string,
): SessionItem[] {
  const item = (m: (typeof queue)[number], kind: SessionKind): SessionItem => ({
    verseId: m.verseId,
    stage: m.stage,
    kind,
    due: m.due,
    learned: m.learned,
  });
  const due = queue.filter((m) => !m.learned && m.due <= today);
  const rest = queue
    .filter((m) => m.learned || m.due > today)
    .sort((a, b) => Number(a.learned) - Number(b.learned) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  return [...due.map((m) => item(m, 'due')), ...rest.map((m) => item(m, 'practice'))];
}

/** Offered when nothing has been added yet: Al-Fatihah and the last three surahs, which many people learn first. */
export const STARTER_KEYS: readonly string[] = [
  ...Array.from({ length: 7 }, (_, i) => `1:${i + 1}`),
  ...Array.from({ length: 4 }, (_, i) => `112:${i + 1}`),
  ...Array.from({ length: 5 }, (_, i) => `113:${i + 1}`),
  ...Array.from({ length: 6 }, (_, i) => `114:${i + 1}`),
];
