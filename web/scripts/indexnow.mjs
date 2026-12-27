// Tells the IndexNow search engines (Bing, Yandex, Naver, Seznam, Yep) about every page in the live
// sitemap. Run after a deploy that adds or changes pages:  node scripts/indexnow.mjs
// The key is public by design: it's the name and content of public/<key>.txt, which proves the
// submitter controls the site.
import { readdirSync } from 'node:fs';

const HOST = 'scrollayah.com';
const root = new URL('..', import.meta.url).pathname;

const keyFile = readdirSync(`${root}public`).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('No IndexNow key file in public/');
const key = keyFile.slice(0, -4);

const sitemap = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList }),
});
console.log(`IndexNow: ${urlList.length} URLs, ${res.status} ${res.statusText}`);
if (!res.ok) console.log(await res.text());
