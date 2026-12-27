import type { SQLiteDatabase } from 'expo-sqlite';

import { getSurahs, getVerses, type Surah, type Verse } from '@/data/content-db';
import { TRANSLITERATION, translationTexts } from '@/data/translations';
import { isRTL } from '@/i18n';

/**
 * An ayah ready to show: the Arabic, the chosen translation and, when turned on, the
 * transliteration. The content database is read-only, so these reads are safe during render.
 */
export type Ayah = Omit<Verse, 'translation'> & {
  surahName: string;
  surahArabic: string;
  translation: string | null;
  transliteration: string | null;
};

let surahCache: Surah[] | null = null;

/** The 114 surahs (read once; the content never changes while the app runs). */
export function surahList(db: SQLiteDatabase): Surah[] {
  surahCache ??= getSurahs(db);
  return surahCache;
}

export const surahOf = (db: SQLiteDatabase, n: number) => surahList(db)[n - 1];

export function loadAyat(
  db: SQLiteDatabase,
  ids: readonly number[],
  translation: number,
  transliteration: boolean,
): Ayah[] {
  const verses = getVerses(db, ids, 0);
  const texts = translationTexts(db, ids, translation);
  const translit = transliteration ? translationTexts(db, ids, TRANSLITERATION) : new Map<number, string>();
  return verses.map((v) => ({
    ...v,
    surahName: surahOf(db, v.surah)?.name ?? '',
    surahArabic: surahOf(db, v.surah)?.nameArabic ?? '',
    translation: texts.get(v.id) ?? null,
    transliteration: translit.get(v.id) ?? null,
  }));
}

export const loadAyah = (db: SQLiteDatabase, id: number, translation: number, transliteration: boolean) =>
  loadAyat(db, [id], translation, transliteration)[0] ?? null;

/** The surah's name as the app's language writes it: Arabic and Urdu use the Arabic name, the others the transliteration. */
export const surahTitle = (s: Pick<Surah, 'name' | 'nameArabic'>) => (isRTL() ? s.nameArabic : s.name);

/** "Ar-Ra'd 13:28", or "الرعد 13:28" when the app is in Arabic or Urdu. */
export const reference = (a: Pick<Ayah, 'surahName' | 'surahArabic' | 'key'>) =>
  `${surahTitle({ name: a.surahName, nameArabic: a.surahArabic })} ${a.key}`;
