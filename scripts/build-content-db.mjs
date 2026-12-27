// Builds the read-only content database bundled with the app: assets/db/scrollayah.db
//
//   npm run build:content            (reads ../rattil-quran/assets/db/quran.db; build that first with
//                                    `npm run build:data` in a clone of github.com/muhammadqazi/rattil-quran)
//   RATTIL_DB=/path/to/quran.db npm run build:content
//
// The Quran text (Uthmani, Hafs) and the Pickthall translation are copied from Rattil Quran's
// bundled database, the same text Rattil ships. Nothing is retyped or transformed: after writing,
// every verse and translation is read back and compared with the source byte for byte, and the
// build fails on any difference or missing verse.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';

const SOURCE =
  process.env.RATTIL_DB ?? ['../rattil-quran/assets/db/quran.db', '../quran-app/assets/db/quran.db'].find((p) => existsSync(p)) ?? '../rattil-quran/assets/db/quran.db';
const OUT = 'assets/db/scrollayah.db';
/** Bump when the schema or data changes; the app keys its on-device copy on this. */
const CONTENT_VERSION = 1;
const PICKTHALL = 19;
const TOTAL_VERSES = 6236;
const TOTAL_SURAHS = 114;

if (!existsSync(SOURCE)) throw new Error(`Source database not found: ${SOURCE} (set RATTIL_DB)`);

const src = new DatabaseSync(SOURCE, { readOnly: true });
const sourceMeta = Object.fromEntries(src.prepare('SELECT key, value FROM meta').all().map((r) => [r.key, r.value]));

await mkdir('assets/db', { recursive: true });
await rm(OUT, { force: true });
const out = new DatabaseSync(OUT);

out.exec(`
  CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE surahs (
    number INTEGER PRIMARY KEY, name TEXT NOT NULL, name_arabic TEXT NOT NULL, meaning TEXT NOT NULL,
    revelation TEXT NOT NULL, verses INTEGER NOT NULL, first_verse INTEGER NOT NULL
  );
  -- id is the verse's position in mushaf order (1 = 1:1, 6236 = 114:6).
  CREATE TABLE verses (
    id INTEGER PRIMARY KEY, key TEXT NOT NULL UNIQUE, surah INTEGER NOT NULL, ayah INTEGER NOT NULL,
    juz INTEGER NOT NULL, page INTEGER NOT NULL, sajdah INTEGER, text TEXT NOT NULL, text_search TEXT NOT NULL
  );
  CREATE TABLE translations (translation INTEGER NOT NULL, verse_id INTEGER NOT NULL, text TEXT NOT NULL,
    PRIMARY KEY (translation, verse_id));
`);

const verses = src
  .prepare('SELECT key, surah, ayah, juz, page, sajdah, text, text_search FROM verses ORDER BY surah, ayah')
  .all();
const idByKey = new Map(verses.map((v, i) => [v.key, i + 1]));

out.exec('BEGIN');
const insertVerse = out.prepare('INSERT INTO verses VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
verses.forEach((v, i) =>
  insertVerse.run(i + 1, v.key, v.surah, v.ayah, v.juz, v.page, v.sajdah, v.text, v.text_search),
);

const insertSurah = out.prepare('INSERT INTO surahs VALUES (?, ?, ?, ?, ?, ?, ?)');
for (const s of src.prepare('SELECT * FROM surahs ORDER BY number').all()) {
  insertSurah.run(s.number, s.name, s.name_arabic, s.meaning, s.revelation, s.verses, idByKey.get(`${s.number}:1`));
}

const insertTranslation = out.prepare('INSERT INTO translations VALUES (?, ?, ?)');
for (const t of src.prepare('SELECT verse_key, text FROM translations WHERE translation = ?').all(PICKTHALL)) {
  const id = idByKey.get(t.verse_key);
  if (!id) throw new Error(`Translation for unknown verse ${t.verse_key}`);
  insertTranslation.run(PICKTHALL, id, t.text);
}
out.exec('COMMIT');

// ---- Verify against the source ------------------------------------------------------------------
const fail = (msg) => {
  throw new Error(`Content check failed: ${msg}`);
};
const count = (db, sql, ...args) => db.prepare(sql).get(...args).n;

if (count(out, 'SELECT COUNT(*) n FROM verses') !== TOTAL_VERSES) fail('verse count');
if (count(out, 'SELECT COUNT(*) n FROM surahs') !== TOTAL_SURAHS) fail('surah count');
if (count(out, 'SELECT SUM(verses) n FROM surahs') !== TOTAL_VERSES) fail('surah verse totals');
if (count(out, 'SELECT COUNT(*) n FROM translations WHERE translation = ?', PICKTHALL) !== TOTAL_VERSES) {
  fail('Pickthall is missing verses');
}
// Every surah runs 1..n with no gaps, and ids follow mushaf order.
for (const s of out.prepare('SELECT number, verses, first_verse FROM surahs').all()) {
  const rows = out.prepare('SELECT id, ayah FROM verses WHERE surah = ? ORDER BY ayah').all(s.number);
  if (rows.length !== s.verses) fail(`surah ${s.number} has ${rows.length} verses, expected ${s.verses}`);
  rows.forEach((r, i) => {
    if (r.ayah !== i + 1 || r.id !== s.first_verse + i) fail(`surah ${s.number} ayah ${i + 1} out of order`);
  });
}

const digest = (rows) => {
  const h = createHash('sha256');
  for (const r of rows) h.update(`${r.k}\u0000${r.t}\u0001`);
  return h.digest('hex');
};
const arabicSource = digest(src.prepare('SELECT key k, text t FROM verses ORDER BY surah, ayah').all());
const arabicOut = digest(out.prepare('SELECT key k, text t FROM verses ORDER BY id').all());
if (arabicSource !== arabicOut) fail('Arabic text differs from the source');

const pickthallSource = digest(
  src
    .prepare(
      'SELECT t.verse_key k, t.text t FROM translations t JOIN verses v ON v.key = t.verse_key WHERE t.translation = ? ORDER BY v.surah, v.ayah',
    )
    .all(PICKTHALL),
);
const pickthallOut = digest(
  out
    .prepare('SELECT v.key k, t.text t FROM translations t JOIN verses v ON v.id = t.verse_id WHERE t.translation = ? ORDER BY v.id')
    .all(PICKTHALL),
);
if (pickthallSource !== pickthallOut) fail('Pickthall differs from the source');

const insertMeta = out.prepare('INSERT INTO meta VALUES (?, ?)');
for (const [key, value] of Object.entries({
  version: String(CONTENT_VERSION),
  built_at: new Date().toISOString(),
  source: `Rattil Quran quran.db (built ${sourceMeta.built_at}; ${sourceMeta.source})`,
  arabic_sha256: arabicOut,
  pickthall_sha256: pickthallOut,
})) {
  insertMeta.run(key, value);
}

out.exec('VACUUM');
out.close();
src.close();
console.log(`Wrote ${OUT}: ${TOTAL_SURAHS} surahs, ${TOTAL_VERSES} verses, Pickthall; matches the source.`);
console.log(`Arabic sha256 ${arabicOut}`);
