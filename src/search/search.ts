import type { SQLiteDatabase } from 'expo-sqlite';

import { PICKTHALL, type Surah } from '@/data/content-db';
import { surahList } from '@/data/ayat';
import { userDb } from '@/data/user-db';
import { hasArabic, normalizeArabic } from '@/search/arabic-normalize';

/** Search across the Arabic (normalised) or the chosen translation, plus surah names. */

const LIMIT = 50;

/** Escapes LIKE wildcards so a typed % or _ is matched literally. */
const likeTerm = (q: string) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export function searchAyat(db: SQLiteDatabase, query: string, translation: number): number[] {
  const q = query.trim();
  if (q.length < 2) return [];
  if (hasArabic(q)) {
    const term = normalizeArabic(q);
    if (!term) return [];
    return db
      .getAllSync<{ id: number }>(
        "SELECT id FROM verses WHERE text_search LIKE ? ESCAPE '\\' ORDER BY id LIMIT ?",
        likeTerm(term),
        LIMIT,
      )
      .map((r) => r.id);
  }
  const id = translation > 0 ? translation : PICKTHALL;
  const source = id === PICKTHALL ? db : userDb();
  const table = id === PICKTHALL ? 'translations' : 'translation_text';
  return source
    .getAllSync<{ verse_id: number }>(
      `SELECT verse_id FROM ${table} WHERE translation = ? AND text LIKE ? ESCAPE '\\' ORDER BY verse_id LIMIT ?`,
      id,
      likeTerm(q),
      LIMIT,
    )
    .map((r) => r.verse_id);
}

/** Surahs whose number, English or Arabic name, or meaning matches. */
export function searchSurahs(db: SQLiteDatabase, query: string): Surah[] {
  const q = query.trim();
  if (!q) return [];
  if (/^\d+$/.test(q)) return surahList(db).filter((s) => String(s.number) === q);
  const fold = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const term = hasArabic(q) ? normalizeArabic(q) : fold(q);
  if (!term) return [];
  return surahList(db).filter((s) =>
    hasArabic(q)
      ? normalizeArabic(s.nameArabic).includes(term)
      : fold(s.name).includes(term) || fold(s.meaning).includes(term),
  );
}

/** A verse key typed directly, like "2:255". */
export function parseVerseKey(query: string): string | null {
  const m = /^\s*(\d{1,3})\s*[:.]\s*(\d{1,3})\s*$/.exec(query);
  return m ? `${Number(m[1])}:${Number(m[2])}` : null;
}
