import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { createStore } from '@/utils/store';

/**
 * The user's own data, kept only on this phone: saves, likes, the reading log, the memorize
 * queue, settings, downloaded translations and cached network answers. It is a separate file
 * from the read-only content database, so a content update never touches it. Nothing here
 * leaves the device.
 *
 * Screens never query this during render. Each kind of data has a store holding an immutable
 * snapshot; writes go to SQLite first, then replace the snapshot (React Compiler safe).
 */

const USER_DB_NAME = 'user.db';

/** One entry per schema version; never edit a shipped entry, only append. */
const MIGRATIONS = [
  `CREATE TABLE saves (verse_id INTEGER PRIMARY KEY, saved_at INTEGER NOT NULL);
   CREATE TABLE likes (verse_id INTEGER PRIMARY KEY, liked_at INTEGER NOT NULL);
   CREATE TABLE prefs (key TEXT PRIMARY KEY, value TEXT NOT NULL);
   CREATE TABLE reads (day TEXT NOT NULL, verse_id INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (day, verse_id));
   CREATE TABLE order_reads (verse_id INTEGER PRIMARY KEY, at INTEGER NOT NULL);
   CREATE TABLE memorize (verse_id INTEGER PRIMARY KEY, added_at INTEGER NOT NULL, stage INTEGER NOT NULL,
     due TEXT NOT NULL, learned_at INTEGER);
   CREATE TABLE translation_text (translation INTEGER NOT NULL, verse_id INTEGER NOT NULL, text TEXT NOT NULL,
     PRIMARY KEY (translation, verse_id));
   CREATE TABLE translation_downloads (translation INTEGER PRIMARY KEY, at INTEGER NOT NULL);
   CREATE TABLE cache (source TEXT NOT NULL, item TEXT NOT NULL, value TEXT NOT NULL, at INTEGER NOT NULL,
     PRIMARY KEY (source, item));`,
];

let db: SQLiteDatabase | null = null;

/** The open user database (opened and migrated on first use). */
export function userDb(): SQLiteDatabase {
  if (db) return db;
  const opened = openDatabaseSync(USER_DB_NAME);
  opened.execSync('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
  const version = opened.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  for (let v = version; v < MIGRATIONS.length; v++) {
    opened.withTransactionSync(() => {
      opened.execSync(MIGRATIONS[v]);
      opened.execSync(`PRAGMA user_version = ${v + 1}`);
    });
  }
  db = opened;
  return db;
}

// ---- Settings and small values ---------------------------------------------------------------

export function getPref(key: string): string | null {
  return userDb().getFirstSync<{ value: string }>('SELECT value FROM prefs WHERE key = ?', key)?.value ?? null;
}

export function setPrefs(entries: readonly (readonly [string, string])[]) {
  const d = userDb();
  d.withTransactionSync(() => {
    for (const [key, value] of entries) {
      d.runSync('INSERT OR REPLACE INTO prefs (key, value) VALUES (?, ?)', key, value);
    }
  });
}

// ---- Cached network answers (recitation timings, tafsir) ---------------------------------------

export function getCached(source: string, item: string): string | null {
  return (
    userDb().getFirstSync<{ value: string }>('SELECT value FROM cache WHERE source = ? AND item = ?', source, item)
      ?.value ?? null
  );
}

export function setCached(source: string, item: string, value: string) {
  userDb().runSync(
    'INSERT OR REPLACE INTO cache (source, item, value, at) VALUES (?, ?, ?, ?)',
    source,
    item,
    value,
    Date.now(),
  );
}

// ---- Saves and likes ---------------------------------------------------------------------------

type Collection = {
  saved: ReadonlySet<number>;
  liked: ReadonlySet<number>;
  /** Saved verse ids, newest first. */
  savedOrder: readonly number[];
};

const collection = createStore<Collection>(() => {
  const d = userDb();
  const savedOrder = d
    .getAllSync<{ verse_id: number }>('SELECT verse_id FROM saves ORDER BY saved_at DESC, verse_id')
    .map((r) => r.verse_id);
  const liked = d.getAllSync<{ verse_id: number }>('SELECT verse_id FROM likes').map((r) => r.verse_id);
  return { saved: new Set(savedOrder), liked: new Set(liked), savedOrder };
});

export function toggleSaved(verseId: number): void {
  const { saved, liked, savedOrder } = collection.get();
  if (saved.has(verseId)) {
    userDb().runSync('DELETE FROM saves WHERE verse_id = ?', verseId);
    const nextSaved = new Set(saved);
    nextSaved.delete(verseId);
    collection.set({ saved: nextSaved, liked, savedOrder: savedOrder.filter((id) => id !== verseId) });
  } else {
    userDb().runSync('INSERT OR REPLACE INTO saves (verse_id, saved_at) VALUES (?, ?)', verseId, Date.now());
    collection.set({ saved: new Set(saved).add(verseId), liked, savedOrder: [verseId, ...savedOrder] });
  }
}

export function toggleLiked(verseId: number): void {
  const { saved, liked, savedOrder } = collection.get();
  const nextLiked = new Set(liked);
  if (liked.has(verseId)) {
    userDb().runSync('DELETE FROM likes WHERE verse_id = ?', verseId);
    nextLiked.delete(verseId);
  } else {
    userDb().runSync('INSERT OR REPLACE INTO likes (verse_id, liked_at) VALUES (?, ?)', verseId, Date.now());
    nextLiked.add(verseId);
  }
  collection.set({ saved, liked: nextLiked, savedOrder });
}

/** True when this verse is saved. A boolean, so other pages don't re-render on a save. */
export const useIsSaved = (verseId: number) => collection.useValue((c) => c.saved.has(verseId));
export const useIsLiked = (verseId: number) => collection.useValue((c) => c.liked.has(verseId));
/** Saved verse ids, newest first. */
export const useSavedIds = () => collection.useValue((c) => c.savedOrder);

// ---- Reading log -------------------------------------------------------------------------------

export type ReadingLog = {
  /** Ayat read per local day (YYYY-MM-DD). */
  dayCounts: ReadonlyMap<string, number>;
  /** Verse ids read on each day, in reading order (only today's is kept in memory). */
  today: { day: string; ids: readonly number[] };
  /** Different verses ever read, in any mode. */
  distinctRead: number;
  /** Different verses read in mushaf order (for the khatm). */
  inOrderRead: number;
};

function loadLog(day: string): ReadingLog {
  const d = userDb();
  const dayCounts = new Map(
    d.getAllSync<{ day: string; n: number }>('SELECT day, COUNT(*) AS n FROM reads GROUP BY day').map((r) => [r.day, r.n]),
  );
  const ids = d
    .getAllSync<{ verse_id: number }>('SELECT verse_id FROM reads WHERE day = ? ORDER BY at', day)
    .map((r) => r.verse_id);
  const distinctRead = d.getFirstSync<{ n: number }>('SELECT COUNT(DISTINCT verse_id) AS n FROM reads')?.n ?? 0;
  const inOrderRead = d.getFirstSync<{ n: number }>('SELECT COUNT(*) AS n FROM order_reads')?.n ?? 0;
  return { dayCounts, today: { day, ids }, distinctRead, inOrderRead };
}

export const readingLog = createStore<ReadingLog | null>(null);

/** Loads the log for `day` (call again when the date changes). */
export function openReadingLog(day: string) {
  const current = readingLog.get();
  if (current?.today.day !== day) readingLog.set(loadLog(day));
}

/** Records that a verse was read today. Returns false when it was already counted today. */
export function recordRead(day: string, verseId: number, inOrder: boolean): boolean {
  const d = userDb();
  const now = Date.now();
  const added = d.runSync('INSERT OR IGNORE INTO reads (day, verse_id, at) VALUES (?, ?, ?)', day, verseId, now).changes > 0;
  const orderAdded = inOrder
    ? d.runSync('INSERT OR IGNORE INTO order_reads (verse_id, at) VALUES (?, ?)', verseId, now).changes > 0
    : false;
  if (added || orderAdded) readingLog.set(loadLog(day));
  return added;
}

// ---- Memorize queue ----------------------------------------------------------------------------

export type MemorizeItem = { verseId: number; addedAt: number; stage: number; due: string; learned: boolean };

const readMemorize = (): MemorizeItem[] =>
  userDb()
    .getAllSync<{ verse_id: number; added_at: number; stage: number; due: string; learned_at: number | null }>(
      'SELECT verse_id, added_at, stage, due, learned_at FROM memorize ORDER BY due, added_at',
    )
    .map((r) => ({ verseId: r.verse_id, addedAt: r.added_at, stage: r.stage, due: r.due, learned: r.learned_at != null }));

export const memorizeQueue = createStore<readonly MemorizeItem[]>(readMemorize);

const reloadMemorize = () => memorizeQueue.set(readMemorize());

/** Adds a verse to memorize; returns false when it is already in the queue. */
export function addToMemorize(verseId: number, due: string): boolean {
  const added =
    userDb().runSync(
      'INSERT OR IGNORE INTO memorize (verse_id, added_at, stage, due) VALUES (?, ?, 0, ?)',
      verseId,
      Date.now(),
      due,
    ).changes > 0;
  if (added) reloadMemorize();
  return added;
}

export function updateMemorize(verseId: number, stage: number, due: string, learned: boolean) {
  userDb().runSync(
    'UPDATE memorize SET stage = ?, due = ?, learned_at = ? WHERE verse_id = ?',
    stage,
    due,
    learned ? Date.now() : null,
    verseId,
  );
  reloadMemorize();
}

export function removeFromMemorize(verseId: number) {
  userDb().runSync('DELETE FROM memorize WHERE verse_id = ?', verseId);
  reloadMemorize();
}

export const useIsMemorizing = (verseId: number) => memorizeQueue.useValue((q) => q.some((m) => m.verseId === verseId));
