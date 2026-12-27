/**
 * Which ayah comes next. Pure functions only (no React, no database), so they can be unit-tested
 * with `npm test`. Verses are identified by their mushaf-order id, 1 (1:1) to 6236 (114:6).
 */

export type FeedMode = 'forYou' | 'inOrder';

export const isFeedMode = (v: unknown): v is FeedMode => v === 'forYou' || v === 'inOrder';

/** The phone's local date as YYYY-MM-DD: the "For you" order changes at local midnight. */
export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

/** FNV-1a: a small, stable string hash used as the shuffle seed. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: a seeded generator, so the same day always gives the same order on every phone. */
function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Every verse id once, shuffled the same way all day (Fisher–Yates with a seed from the date). */
export function dailyOrder(day: string, total: number): number[] {
  const ids = Array.from({ length: total }, (_, i) => i + 1);
  const random = seededRandom(hash(`scrollayah:${day}`));
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

/** Mushaf order: 1, 2, … total. */
export function mushafOrder(total: number): number[] {
  return Array.from({ length: total }, (_, i) => i + 1);
}

/** Where "For you" resumes: the saved place if it is from today, otherwise the top of today's order. */
export function forYouStartIndex(saved: { day: string; index: number } | null, today: string, total: number): number {
  if (!saved || saved.day !== today) return 0;
  return clampIndex(saved.index, total);
}

/** Where "In order" resumes: the last verse seen (ids are 1-based, list indexes 0-based). */
export function inOrderStartIndex(savedVerseId: number | null, total: number): number {
  return savedVerseId == null ? 0 : clampIndex(savedVerseId - 1, total);
}

function clampIndex(index: number, total: number): number {
  if (!Number.isInteger(index) || index < 0) return 0;
  return Math.min(index, total - 1);
}
