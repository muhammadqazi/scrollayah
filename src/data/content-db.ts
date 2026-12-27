import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Read access to the bundled content database (built by scripts/build-content-db.mjs from
 * Rattil Quran's verified data). It is read-only: saves, progress and settings live in a
 * separate user database so a content update never touches them.
 *
 * The file name carries the content version, so an app update with new content gets a fresh
 * copy instead of reusing the old one on the device.
 */
export const CONTENT_DB_NAME = 'scrollayah-content-v1.db';

/**
 * SQLiteProvider props. The provider reopens the database whenever these change identity, so
 * they are module constants that never change.
 */
export const CONTENT_DB_SOURCE = { assetId: require('@/assets/db/scrollayah.db') as number };
export const CONTENT_DB_OPTIONS = { useNewConnection: true };

export const TOTAL_VERSES = 6236;
/** Marmaduke Pickthall (1930), bundled. Other translations are downloaded on demand later. */
export const PICKTHALL = 19;

export type Surah = {
  number: number;
  name: string;
  nameArabic: string;
  meaning: string;
  revelation: 'makkah' | 'madinah';
  verses: number;
  /** Mushaf-order id of the surah's first verse. */
  firstVerse: number;
};

export type Verse = {
  /** Position in mushaf order, 1 (1:1) to 6236 (114:6). */
  id: number;
  key: string;
  surah: number;
  ayah: number;
  juz: number;
  page: number;
  sajdah: boolean;
  text: string;
  /** In the requested translation; null when that translation isn't on the device. */
  translation: string | null;
};

type SurahRow = {
  number: number;
  name: string;
  name_arabic: string;
  meaning: string;
  revelation: 'makkah' | 'madinah';
  verses: number;
  first_verse: number;
};

type VerseRow = {
  id: number;
  key: string;
  surah: number;
  ayah: number;
  juz: number;
  page: number;
  sajdah: number | null;
  text: string;
  translation: string | null;
};

const toSurah = (r: SurahRow): Surah => ({
  number: r.number,
  name: r.name,
  nameArabic: r.name_arabic,
  meaning: r.meaning,
  revelation: r.revelation,
  verses: r.verses,
  firstVerse: r.first_verse,
});

const toVerse = (r: VerseRow): Verse => ({
  id: r.id,
  key: r.key,
  surah: r.surah,
  ayah: r.ayah,
  juz: r.juz,
  page: r.page,
  sajdah: r.sajdah != null,
  text: r.text,
  translation: r.translation,
});

const VERSE_SELECT = `
  SELECT v.id, v.key, v.surah, v.ayah, v.juz, v.page, v.sajdah, v.text, t.text AS translation
  FROM verses v LEFT JOIN translations t ON t.verse_id = v.id AND t.translation = ?`;

export function getSurah(db: SQLiteDatabase, number: number): Surah | null {
  const row = db.getFirstSync<SurahRow>('SELECT * FROM surahs WHERE number = ?', number);
  return row ? toSurah(row) : null;
}

export function getVerseByKey(db: SQLiteDatabase, key: string, translation = PICKTHALL): Verse | null {
  const row = db.getFirstSync<VerseRow>(`${VERSE_SELECT} WHERE v.key = ?`, translation, key);
  return row ? toVerse(row) : null;
}

/** Verses by mushaf-order id, returned in the order the ids were given (missing ids are skipped). */
export function getVerses(db: SQLiteDatabase, ids: readonly number[], translation = PICKTHALL): Verse[] {
  if (!ids.length) return [];
  const marks = ids.map(() => '?').join(',');
  const rows = db.getAllSync<VerseRow>(`${VERSE_SELECT} WHERE v.id IN (${marks})`, translation, ...ids);
  const byId = new Map(rows.map((r) => [r.id, toVerse(r)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

/** All 114 surahs in order. */
export function getSurahs(db: SQLiteDatabase): Surah[] {
  return db.getAllSync<SurahRow>('SELECT * FROM surahs ORDER BY number').map(toSurah);
}

/** Mushaf-order ids for verse keys, in the order given (unknown keys are skipped). */
export function verseIdsForKeys(db: SQLiteDatabase, keys: readonly string[]): number[] {
  if (!keys.length) return [];
  const marks = keys.map(() => '?').join(',');
  const rows = db.getAllSync<{ id: number; key: string }>(`SELECT id, key FROM verses WHERE key IN (${marks})`, ...keys);
  const byKey = new Map(rows.map((r) => [r.key, r.id]));
  return keys.flatMap((k) => byKey.get(k) ?? []);
}
