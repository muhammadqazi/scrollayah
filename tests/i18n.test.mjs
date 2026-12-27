// Every language has every English string, with the same {placeholders}, and nothing extra.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { en } from '../src/i18n/en.ts';
import { LANGUAGE_INFO, LANGUAGES } from '../src/i18n/languages.ts';

const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const others = LANGUAGES.filter((l) => l !== 'en');

for (const lang of others) {
  test(`i18n: ${lang} has every string with the same placeholders`, async () => {
    const dict = (await import(`../src/i18n/${lang}.ts`))[lang];
    assert.ok(dict, `src/i18n/${lang}.ts exports ${lang}`);
    assert.deepEqual(Object.keys(dict).sort(), Object.keys(en).sort());
    for (const [key, english] of Object.entries(en)) {
      const text = dict[key];
      assert.equal(typeof text, 'string', `${lang} ${key}`);
      assert.ok(text.trim().length > 0, `${lang} ${key} is empty`);
      assert.deepEqual(placeholders(text), placeholders(english), `${lang} ${key} placeholders`);
    }
    assert.equal(dict['app.name'], 'Scroll Ayah', 'the brand is never translated');
  });
}

test('i18n: the eleven languages, Arabic and Urdu right to left', () => {
  assert.deepEqual([...LANGUAGES], ['en', 'ar', 'ur', 'fr', 'es', 'de', 'ru', 'id', 'tr', 'bn', 'ms']);
  assert.deepEqual(
    LANGUAGES.filter((l) => LANGUAGE_INFO[l].rtl),
    ['ar', 'ur'],
  );
});
