import type { SQLiteDatabase } from 'expo-sqlite';

import { PICKTHALL } from '@/data/content-db';
import { userDb } from '@/data/user-db';
import { createStore } from '@/utils/store';

/**
 * Translations of the meanings. Pickthall ships inside the app; the others are downloaded once
 * from the Quran.com API (all 6,236 verses in mushaf order) and kept offline in the user database.
 * Same sources and ids as Rattil Quran.
 */
export type TranslationInfo = { id: number; language: string; name: string; rtl?: boolean };

export const TRANSLATIONS: readonly TranslationInfo[] = [
  { id: PICKTHALL, language: 'English', name: 'Marmaduke Pickthall' },
  { id: 85, language: 'English', name: 'M.A.S. Abdel Haleem' },
  { id: 20, language: 'English', name: 'Saheeh International' },
  { id: 84, language: 'English', name: 'Mufti Taqi Usmani' },
  { id: 54, language: 'اردو · Urdu', name: 'Maulana Muhammad Junagarhi', rtl: true },
  { id: 33, language: 'Bahasa Indonesia', name: 'Kementerian Agama RI' },
  { id: 39, language: 'Bahasa Melayu', name: 'Abdullah Muhammad Basmeih' },
  { id: 77, language: 'Türkçe', name: 'Diyanet İşleri' },
  { id: 31, language: 'Français', name: 'Muhammad Hamidullah' },
  { id: 83, language: 'Español', name: 'Sheikh Isa Garcia' },
  { id: 27, language: 'Deutsch', name: 'Frank Bubenheim & Nadeem Elyas' },
  { id: 45, language: 'Русский', name: 'Elmir Kuliev' },
  { id: 161, language: 'বাংলা · Bengali', name: 'Taisirul Quran' },
];

/** English transliteration (Quran.com resource 57), downloaded like a translation. */
export const TRANSLITERATION = 57;

export const translationInfo = (id: number) => TRANSLATIONS.find((t) => t.id === id);

type DownloadState = { ready: ReadonlySet<number>; downloading: ReadonlySet<number>; failed: ReadonlySet<number> };

/** Which translations are on the phone, being downloaded, or failed last time. */
export const translationDownloads = createStore<DownloadState>(() => ({
  ready: new Set([
    PICKTHALL,
    ...userDb()
      .getAllSync<{ translation: number }>('SELECT translation FROM translation_downloads')
      .map((r) => r.translation),
  ]),
  downloading: new Set(),
  failed: new Set(),
}));

const without = (set: ReadonlySet<number>, id: number) => {
  const next = new Set(set);
  next.delete(id);
  return next;
};

const clean = (text: string) =>
  text
    .replace(/<sup[^>]*>.*?<\/sup>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Downloads a whole translation (or the transliteration) and stores it on the phone. */
export async function downloadTranslation(id: number): Promise<void> {
  const state = translationDownloads.get();
  if (state.ready.has(id) || state.downloading.has(id)) return;
  translationDownloads.set((s) => ({ ...s, downloading: new Set(s.downloading).add(id), failed: without(s.failed, id) }));
  try {
    const res = await fetch(`https://api.quran.com/api/v4/quran/translations/${id}`);
    if (!res.ok) throw new Error(`Translation request failed (${res.status})`);
    const { translations } = (await res.json()) as { translations?: { text: string }[] };
    // The API lists every verse in mushaf order, so position i is verse id i + 1.
    if (!translations || translations.length !== 6236) throw new Error('Incomplete translation');
    const d = userDb();
    d.withTransactionSync(() => {
      d.runSync('DELETE FROM translation_text WHERE translation = ?', id);
      const insert = d.prepareSync('INSERT INTO translation_text (translation, verse_id, text) VALUES (?, ?, ?)');
      try {
        translations.forEach((t, i) => insert.executeSync(id, i + 1, clean(t.text)));
      } finally {
        insert.finalizeSync();
      }
      d.runSync('INSERT OR REPLACE INTO translation_downloads (translation, at) VALUES (?, ?)', id, Date.now());
    });
    translationDownloads.set((s) => ({ ...s, ready: new Set(s.ready).add(id), downloading: without(s.downloading, id) }));
  } catch (err) {
    translationDownloads.set((s) => ({ ...s, downloading: without(s.downloading, id), failed: new Set(s.failed).add(id) }));
    throw err;
  }
}

/** Text of one translation for some verses, by verse id (missing when not downloaded). */
export function translationTexts(db: SQLiteDatabase, ids: readonly number[], id: number): Map<number, string> {
  if (!ids.length || id <= 0) return new Map();
  const marks = ids.map(() => '?').join(',');
  const source = id === PICKTHALL ? db : userDb();
  const table = id === PICKTHALL ? 'translations' : 'translation_text';
  const rows = source.getAllSync<{ verse_id: number; text: string }>(
    `SELECT verse_id, text FROM ${table} WHERE translation = ? AND verse_id IN (${marks})`,
    id,
    ...ids,
  );
  return new Map(rows.map((r) => [r.verse_id, r.text]));
}
