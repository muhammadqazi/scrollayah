/**
 * What the home screen widgets show, worked out from the same rules as the app. Pure functions
 * only, so `npm test` can check them.
 */
import { FEELINGS } from '../feed/feelings.ts';
import { dailyOrder, dayKey } from '../feed/order.ts';
import { addDays, currentStreak, daysBetween } from '../progress/days.ts';

/**
 * Ayat the widget shows: the well-known ones from the "Scroll by feeling" lists, each once. They
 * read well on their own, unlike a random ayah (which can be just "Ha. Mim.").
 */
export const WIDGET_AYAT: readonly string[] = [...new Set(Object.values(FEELINGS).flat())];

/** The same mixed order on every phone, so all of them come round before one repeats. */
const WIDGET_ORDER = dailyOrder('widget', WIDGET_AYAT.length);

/** The widget's ayah for a day (surah:ayah), changing at local midnight. */
export function widgetAyahKey(day: string): string {
  const n = WIDGET_AYAT.length;
  const index = ((daysBetween('2026-01-01', day) % n) + n) % n;
  return WIDGET_AYAT[WIDGET_ORDER[index] - 1];
}

/** Local midnight `days` days after today's, e.g. 1 is tonight's midnight. */
export function midnightIn(now: Date, days: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
}

export type StreakState = { day: string; streak: number; count: number };

/**
 * The streak now and after the next two midnights. At midnight today's count starts again from
 * zero and the streak keeps standing on the day before, exactly as the app works it out.
 */
export function streakStates(counts: ReadonlyMap<string, number>, goal: number, now: Date): StreakState[] {
  const today = dayKey(now);
  return [0, 1, 2].map((ahead) => {
    const day = addDays(today, ahead);
    return { day, streak: currentStreak(counts, goal, day), count: counts.get(day) ?? 0 };
  });
}
