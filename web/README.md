# Scroll Ayah website

The landing page for scrollayah.com: one page that moves left to right as you scroll.
A static Next.js site, separate from the app (own `package.json`; the app's Metro, TypeScript and
ESLint skip this folder).

```bash
npm install
npm run dev     # http://localhost:3200
npm run build   # static files in out/, ready for any static host
npm run deploy  # build, then publish to scrollayah.com (Cloudflare Workers)
```

- Quran text, Pickthall's translation, the logo outline and the reciter names are copied from the
  app by `scripts/build-data.mjs` (runs before `dev` and `build`). Never type Arabic by hand.
- Every visible string is in `lib/copy.ts`.
- Live at https://scrollayah.com on Cloudflare Workers (Worker `scrollayah`, `wrangler.jsonc`): the
  files in `out/` are served as static assets, and `worker.js` only sends `www` and `http://` to
  `https://scrollayah.com`. It's attached by Worker routes on the zone's own proxied DNS records, not
  a custom domain, because the domain already had A records for both names. `public/_headers` sets
  security headers and a one-year cache for `/_next/static`. Deploys are manual: `npm run deploy`.
- IndexNow (Bing, Yandex and others): the key is `public/<32 hex>.txt`. After a deploy that adds or
  changes pages, run `node scripts/indexnow.mjs`; it sends every URL in the live sitemap.
