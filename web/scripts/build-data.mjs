// Copies the ayat the landing page shows, and the logo outline, from the app's own sources,
// so no Quran text is typed by hand. Run: npm run data (also runs before dev and build).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = join(web, '..');

/** Keys used on the page (see lib/content.ts). */
const KEYS = ['1:1', '13:28', '2:152', '39:53', '93:5', '94:5', '94:6', '54:17', '14:7', '93:3', '20:46', '1:6'];
const PICKTHALL = 19;

const db = new DatabaseSync(join(app, 'assets/db/scrollayah.db'), { readOnly: true });
const row = db.prepare(
  `SELECT v.key, v.surah, v.ayah, v.text AS ar, t.text AS en, s.name AS surahName, s.name_arabic AS surahArabic
   FROM verses v JOIN surahs s ON s.number = v.surah
   JOIN translations t ON t.verse_id = v.id AND t.translation = ?
   WHERE v.key = ?`,
);
const verses = {};
for (const key of KEYS) {
  const v = row.get(PICKTHALL, key);
  if (!v) throw new Error(`missing ${key}`);
  verses[key] = { ...v };
}
const meta = Object.fromEntries(
  db
    .prepare('SELECT key, value FROM meta')
    .all()
    .map((m) => [m.key, m.value]),
);

// The logo: آية in Reem Kufi Bold as outline paths, generated in the app by scripts/build-logo.mjs.
const logoSrc = readFileSync(join(app, 'src/constants/logo.ts'), 'utf8');
const path = logoSrc.match(/export const LogoPath = "([^"]+)"/)?.[1];
const box = logoSrc.match(/LogoViewBox = \{ width: (\d+), height: (\d+) \}/);
if (!path || !box) throw new Error('logo not found in src/constants/logo.ts');

// Reciter names, in the app's order (a name can appear twice, e.g. a teaching recording).
const reciterSrc = readFileSync(join(app, 'src/audio/reciters.ts'), 'utf8');
const reciters = [...reciterSrc.matchAll(/(qdc|everyAyah)\([^,]+,\s*(['"])(.+?)\2/g)].map((m) => ({ name: m[3], timed: m[1] === 'qdc' }));
if (reciters.length < 20) throw new Error(`only ${reciters.length} reciters found`);

// Numbers for the stats card: counted from the database, the reciter list and app.json, never typed.
const ayat = db.prepare('SELECT COUNT(*) AS n FROM verses').get().n;
const surahs = db.prepare('SELECT COUNT(*) AS n FROM surahs').get().n;
const locales = JSON.parse(readFileSync(join(app, 'app.json'), 'utf8')).expo.plugins.find(
  (p) => Array.isArray(p) && p[0] === 'expo-localization',
)?.[1]?.supportedLocales?.ios;
if (!locales?.length) throw new Error('app languages not found in app.json');
const counts = { ayat, surahs, reciters: reciters.length, languages: locales.length };
// How many ayat each surah has, in order, for the hero's chart.
const lengths = db
  .prepare('SELECT number AS n, name, name_arabic AS arabic, verses FROM surahs ORDER BY number')
  .all()
  .map((r) => ({ n: r.n, name: r.name, arabic: r.arabic, verses: r.verses }));

mkdirSync(join(web, 'data'), { recursive: true });
writeFileSync(join(web, 'data/counts.json'), JSON.stringify(counts) + '\n');
writeFileSync(join(web, 'data/surahs.json'), JSON.stringify(lengths) + '\n');
writeFileSync(join(web, 'data/reciters.json'), JSON.stringify(reciters, null, 1) + '\n');
writeFileSync(join(web, 'data/verses.json'), JSON.stringify({ source: meta.source, verses }, null, 1) + '\n');
writeFileSync(join(web, 'data/logo.json'), JSON.stringify({ path, width: Number(box[1]), height: Number(box[2]) }) + '\n');
console.log(`data: ${KEYS.length} ayat, counts ${JSON.stringify(counts)}, ${reciters.length} reciters, logo ${box[1]}×${box[2]}`);
