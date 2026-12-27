// Checks the bundled content database against facts known independently of how it was built.
// Run: npm run test:content
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('assets/db/scrollayah.db', { readOnly: true });
const one = (sql, ...args) => db.prepare(sql).get(...args);

test('has every surah and verse', () => {
  assert.equal(one('SELECT COUNT(*) n FROM surahs').n, 114);
  assert.equal(one('SELECT COUNT(*) n FROM verses').n, 6236);
  assert.equal(one('SELECT COUNT(*) n FROM translations WHERE translation = 19').n, 6236);
});

test('verse ids follow mushaf order', () => {
  assert.equal(one('SELECT key FROM verses WHERE id = 1').key, '1:1');
  assert.equal(one('SELECT key FROM verses WHERE id = 6236').key, '114:6');
  assert.equal(one("SELECT id FROM verses WHERE key = '2:1'").id, 8);
  assert.equal(one('SELECT first_verse FROM surahs WHERE number = 114').first_verse, 6231);
});

test('known verse lengths per surah', () => {
  const lengths = { 1: 7, 2: 286, 9: 129, 36: 83, 55: 78, 103: 3, 108: 3, 114: 6 };
  for (const [surah, verses] of Object.entries(lengths)) {
    assert.equal(one('SELECT verses FROM surahs WHERE number = ?', Number(surah)).verses, verses, `surah ${surah}`);
  }
});

test('juz boundaries', () => {
  const firstOfJuz = (juz) => one('SELECT key FROM verses WHERE juz = ? ORDER BY id LIMIT 1', juz).key;
  assert.equal(firstOfJuz(2), '2:142');
  assert.equal(firstOfJuz(30), '78:1');
});

test('Arabic text is present and matches the checksum taken when it was copied', () => {
  // The text is never retyped here (a hand-typed copy can differ in invisible mark order);
  // the build compared it with the source byte for byte and stored this checksum.
  const empty = one("SELECT COUNT(*) n FROM verses WHERE trim(text) = '' OR trim(text_search) = ''").n;
  assert.equal(empty, 0);
  const h = createHash('sha256');
  for (const r of db.prepare('SELECT key, text FROM verses ORDER BY id').all()) h.update(`${r.key}\u0000${r.text}\u0001`);
  assert.equal(h.digest('hex'), one("SELECT value FROM meta WHERE key = 'arabic_sha256'").value);
});

test('records where the content came from', () => {
  const meta = Object.fromEntries(db.prepare('SELECT key, value FROM meta').all().map((r) => [r.key, r.value]));
  assert.equal(meta.version, '1');
  assert.match(meta.source, /Rattil Quran/);
  assert.match(meta.arabic_sha256, /^[0-9a-f]{64}$/);
});
