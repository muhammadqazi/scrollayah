import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cleanPath } from '../worker.js';

test('every form of a page address becomes the one address', () => {
  const cases = {
    '/': '/',
    '/ar': '/ar',
    '/ar/': '/ar',
    '/privacy//': '/privacy',
    '/index.html': '/',
    '/ar.html': '/ar',
    '/ar/index.html': '/ar',
    '/sitemap.xml': '/sitemap.xml',
    '/_next/static/chunks/a.js': '/_next/static/chunks/a.js',
  };
  for (const [from, to] of Object.entries(cases)) assert.equal(cleanPath(from), to, from);
});
