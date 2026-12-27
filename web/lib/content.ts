import logo from '@/data/logo.json';
import reciterList from '@/data/reciters.json';
import data from '@/data/verses.json';

/** One ayah, copied from the app's content database by scripts/build-data.mjs. */
export type Verse = {
  key: string;
  surah: number;
  ayah: number;
  /** Uthmani Arabic (Hafs), exactly as the app shows it. */
  ar: string;
  /** Pickthall. */
  en: string;
  surahName: string;
  surahArabic: string;
};

const VERSES: Record<string, Verse> = data.verses;

export function verse(key: string): Verse {
  const v = VERSES[key];
  if (!v) throw new Error(`Ayah ${key} is not in data/verses.json; add it to scripts/build-data.mjs`);
  return v;
}

/** "Ar-Ra'd 13:28", the app's reference format. */
export const reference = (v: Verse) => `${v.surahName} ${v.key}`;

export const LOGO = logo;

export const RECITERS: { name: string; timed: boolean }[] = reciterList;
export const TIMED_RECITERS = RECITERS.filter((r) => r.timed).length;

import counts from '@/data/counts.json';

/** Counted by scripts/build-data.mjs from the app's database, reciter list and app.json. */
export const COUNTS: {
  ayat: number;
  surahs: number;
  reciters: number;
  languages: number;
} = counts;

import surahList from '@/data/surahs.json';

/** How many ayat each surah has, in order (scripts/build-data.mjs, from the app's database). */
/** `arabic` is the surah's Arabic name, from the same database. */
export type Surah = { n: number; name: string; arabic: string; verses: number };
export const SURAHS: Surah[] = surahList;
