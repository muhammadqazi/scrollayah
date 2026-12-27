// Checks the built site (out/, from `npm run build`) for what search engines read.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const SITE = 'https://scrollayah.com';
const out = (f) => new URL(`../out/${f}`, import.meta.url);
const read = (f) => readFileSync(out(f), 'utf8');

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (html, attr, name) => {
  const m = html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`));
  return m ? decode(m[1]) : undefined;
};
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

/** Each page and its file in out/. */
const PAGES = { '': 'index.html', '/ar': 'ar.html', '/privacy': 'privacy.html', '/terms': 'terms.html', '/contact': 'contact.html', '/report': 'report.html' };

test('the sitemap lists every page, with a date and the language versions', () => {
  const xml = read('sitemap.xml');
  for (const path of Object.keys(PAGES)) assert.ok(xml.includes(`<loc>${SITE}${path}</loc>`), path || '/');
  assert.equal((xml.match(/<lastmod>/g) ?? []).length, Object.keys(PAGES).length);
  assert.ok(xml.includes('hreflang="x-default"'));
});

test('robots.txt allows the site and names the sitemap', () => {
  const txt = read('robots.txt');
  assert.match(txt, /Allow: \//);
  assert.ok(txt.includes(`Sitemap: ${SITE}/sitemap.xml`));
});

for (const [path, file] of Object.entries(PAGES)) {
  test(`${path || '/'}: its own title, description, address and share card`, () => {
    const html = read(file);
    const url = `${SITE}${path}`;
    const title = decode(html.match(/<title>(.*?)<\/title>/)[1]);
    const description = meta(html, 'name', 'description');
    assert.ok(title.length >= 35 && title.length <= 65, `title is ${title.length} characters: ${title}`);
    assert.ok(description.length >= 120 && description.length <= 165, `description is ${description.length} characters`);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, 'one h1');
    assert.match(html, new RegExp(`<link rel="canonical" href="${url}"`));
    assert.equal(meta(html, 'property', 'og:url'), url);
    assert.equal(meta(html, 'property', 'og:title'), title);
    assert.equal(meta(html, 'property', 'og:description'), description);
    assert.equal(meta(html, 'name', 'twitter:title'), title);
    assert.ok(meta(html, 'property', 'og:image')?.startsWith(`${SITE}/opengraph-image`), 'share picture');
    assert.ok(jsonLd(html).length > 0, 'structured data');
  });
}

test('the home pages describe the app, the site and its publisher', () => {
  for (const file of ['index.html', 'ar.html']) {
    const graph = jsonLd(read(file))[0]['@graph'];
    const app = graph.find((n) => n['@type'] === 'MobileApplication');
    const site = graph.find((n) => n['@type'] === 'WebSite');
    assert.ok(app.installUrl.length === 2 && app.installUrl.every((u) => u.startsWith('https://')));
    assert.ok(site.alternateName.includes('ScrollAyah'));
    assert.equal(site.publisher['@id'], `${SITE}/#publisher`);
    assert.ok(!('aggregateRating' in app), 'no made-up rating');
  }
});

test('the other pages say where they sit on the site', () => {
  for (const [path, file] of Object.entries(PAGES)) {
    if (path === '' || path === '/ar') continue;
    const crumbs = jsonLd(read(file)).find((d) => d['@type'] === 'BreadcrumbList');
    assert.equal(crumbs.itemListElement.at(-1).item, `${SITE}${path}`);
  }
});

test('the Arabic home page is marked Arabic, right to left, in its HTML', () => {
  assert.match(read('ar.html'), /<html lang="ar" dir="rtl"/);
  assert.match(read('index.html'), /<html lang="en"/);
  assert.equal(meta(read('ar.html'), 'property', 'og:locale'), 'ar_SA');
});

test('icons and llms.txt are there', () => {
  for (const f of ['favicon.ico', 'apple-icon.png', 'icon.png', 'llms.txt']) assert.ok(existsSync(out(f)), f);
});
