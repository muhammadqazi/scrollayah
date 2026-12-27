/**
 * Streaks, the week strip and khatm estimates, from the reading log (ayat read per day).
 * Days are local-date keys (YYYY-MM-DD). Pure functions, unit-tested with `npm test`.
 */

/** Shifts a day key by whole days (calendar arithmetic, so clock changes don't matter). */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + n));
  return date.toISOString().slice(0, 10);
}

/** Whole days from `a` to `b` (positive when b is later). */
export function daysBetween(a: string, b: string): number {
  const toUtc = (day: string) => {
    const [y, m, d] = day.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

/** Day of week, 0 = Sunday. */
export function weekday(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

const met = (counts: ReadonlyMap<string, number>, day: string, goal: number) => (counts.get(day) ?? 0) >= goal;

/**
 * Days in a row with the goal met, ending today. Today counts once met; until then the streak
 * still stands on yesterday, so it doesn't drop to zero every morning.
 */
export function currentStreak(counts: ReadonlyMap<string, number>, goal: number, today: string): number {
  let day = met(counts, today, goal) ? today : addDays(today, -1);
  let streak = 0;
  while (met(counts, day, goal)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

/** Longest run of days with the goal met. */
export function bestStreak(counts: ReadonlyMap<string, number>, goal: number): number {
  const days = [...counts.keys()].filter((d) => met(counts, d, goal)).sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && daysBetween(days[i - 1], days[i]) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

export type WeekDay = { day: string; state: 'done' | 'today' | 'missed' | 'later'; count: number };

/** Sunday to Saturday of the week holding `today`. */
export function weekStrip(counts: ReadonlyMap<string, number>, goal: number, today: string): WeekDay[] {
  const sunday = addDays(today, -weekday(today));
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(sunday, i);
    const count = counts.get(day) ?? 0;
    const state = met(counts, day, goal) ? 'done' : day === today ? 'today' : day > today ? 'later' : 'missed';
    return { day, state, count };
  });
}

export const TOTAL_VERSES = 6236;
export const TOTAL_PAGES = 604;

/** Days left to finish the Quran in order at a number of ayat a day, or at a page a day. */
export function khatmDays(readInOrder: number, perDay: number | 'page'): number {
  const remaining = Math.max(0, TOTAL_VERSES - readInOrder);
  if (perDay === 'page') return Math.ceil((remaining * TOTAL_PAGES) / TOTAL_VERSES);
  return Math.ceil(remaining / perDay);
}

/** Percent of the Quran read in order, rounded down (shows 0% until 1% is truly done). */
export const khatmPercent = (readInOrder: number) => Math.floor((readInOrder / TOTAL_VERSES) * 100);
