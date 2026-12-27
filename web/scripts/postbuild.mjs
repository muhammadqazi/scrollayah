// After `next build`: marks the Arabic home page as Arabic, right to left, in its HTML file.
// The site has one root layout, which writes <html lang="en"> on every page; a script fixes /ar in
// the browser, but search engines read the file as it is sent.
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../out/ar.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const fixed = html.replace(/<html lang="en"/, '<html lang="ar" dir="rtl"');
if (fixed === html) throw new Error('out/ar.html: no <html lang="en"> to change');
writeFileSync(file, fixed);
console.log('out/ar.html: lang="ar" dir="rtl"');
