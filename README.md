![Scroll Ayah: the Quran, one ayah at a time](docs/images/banner.jpg)

# Scroll Ayah · آية

A calm Quran feed for iPhone and Android: one ayah per screen, swipe up for the next. Listen to 28 reciters,
save ayat, memorize with spaced review, keep a daily goal and share an ayah as an image or video.
No account, and nothing leaves your phone.

[Website](https://scrollayah.com) · [App Store](https://apps.apple.com/app/scroll-ayah-quran-verses/id6831028068) ·
[Google Play](https://play.google.com/store/apps/details?id=com.scrollayah.app)

## What's in it
- **Feed**: a fresh order each day, the Quran in order, or ayat for how you feel.
- **Recitation**: 8 reciters with word timings (words light up) and 20 more, ayah by ayah.
- **Memorize**: double-tap to add an ayah; reviews after 1, 3, 7, 14 and 30 days with more words hidden.
- **Daily goal and streak**, **tafsir**, **search** in Arabic and English, and the full **surah reader**.
- **Share** as an image or a video, **home screen widgets**, and eleven languages (Arabic and Urdu right to left).
- Works offline. Light and dark.

## Screenshots

### The app
<p>
  <img src="docs/images/app-01-listen.jpg" width="200" alt="One ayah at a time, words light up as it's recited">
  <img src="docs/images/app-02-menu.jpg" width="200" alt="Verses for how you feel">
  <img src="docs/images/app-03-share.jpg" width="200" alt="Share an ayah as a video or an image">
  <img src="docs/images/app-04-memorize.jpg" width="200" alt="Memorize without pressure">
</p>
<p>
  <img src="docs/images/app-05-reciters.jpg" width="200" alt="28 recitations">
  <img src="docs/images/app-06-done.jpg" width="200" alt="A little, every day">
  <img src="docs/images/app-07-translations.jpg" width="200" alt="Read it in your language">
  <img src="docs/images/app-08-welcome.jpg" width="200" alt="No account, no tracking">
</p>

### The website
<a href="https://scrollayah.com"><img src="docs/images/website.jpg" width="820" alt="scrollayah.com"></a>

## What's in this repository
| Folder | What |
|---|---|
| `src/` | The app: Expo (SDK 58) and Expo Router, TypeScript |
| `modules/video-composer/` | Local native module for Share as video (AVFoundation / Media3) |
| `assets/db/` | The bundled Quran database (Arabic and Pickthall's translation), built by `npm run build:content` |
| `web/` | scrollayah.com: a static Next.js site on Cloudflare Workers |
| `tests/` | Unit tests for the feed, memorize and content |

## Run the app
You need Node.js 20+, and Xcode or Android Studio for a development build.

```bash
npm install
```

### Build the content
The Quran database isn't in the repository: the Quran text and Pickthall's translation are copied
from [Rattil Quran](https://github.com/muhammadqazi/rattil-quran)'s database, which you build once
from its sources. Clone Rattil Quran next to this folder, follow its "Build the content" steps
(`npm run build:data` makes `assets/db/quran.db`), then here:

```bash
npm run build:content   # assets/db/scrollayah.db; checks every verse byte for byte against the source
                        # (or point at the file: RATTIL_DB=/path/to/quran.db npm run build:content)
```

### Start it
```bash
npx expo run:ios      # or: npx expo run:android
```

Share as video and the widgets need a development build; in Expo Go the app hides them.

Before opening a pull request:

```bash
npm run typecheck
npx expo lint
npm test
```

## Content and credits
The code is MIT-licensed. The content is not ours to relicense: the Quran text, translations, tafsir and
recitations keep their own licences and terms, and every translation and reciter is credited in the app.
If you reuse this code, check those terms before you ship any of the content.

The bundled Quran text is never edited by hand; the content build checks it byte for byte against its source.

## Contributing
Bug reports, fixes and translations are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first,
and use the **Content error** issue form for any mistake in an ayah or translation.

Security problems: see [SECURITY.md](SECURITY.md). Please follow our [code of conduct](CODE_OF_CONDUCT.md).

## Licence
[MIT](LICENSE) © 2026 Voultrex, for the source code. Content keeps its own licences.
