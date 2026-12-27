# Contributing to Scroll Ayah

Jazakum Allahu khayran for helping. Bug reports, fixes, translations and design improvements are all welcome.

## Before you start
- For anything bigger than a small fix, **open an issue first** so we can agree on the approach.
- Found a mistake in Quran text, a translation, a hadith or a reference? Use the
  **Content error** issue form. These are fixed first.

## Ground rules for religious content
These are not style preferences; pull requests that break them are closed.
- **Never type Quran Arabic by hand.** Quran text comes only from the build scripts and their sources,
  which check it.
- **Authentic Sunni sources only**, cited by collection and number. Never guess or invent a hadith
  number or grading.
- Translations and tafsir must be credited and allowed by their licence. If you aren't sure, ask in an issue.
- Ayah lists for feelings are under scholarly review; propose changes in an issue first.

## Development
- Routes live in `src/app/` (Expo Router, one stack, no tabs); feed logic in `src/feed/` is plain
  TypeScript with unit tests.
- Colours, fonts and spacing come from `src/constants/theme.ts`.
- No accounts and no tracking: everything stays on the device. Don't add analytics or a server dependency.
- Every visible string goes through `t()` and needs entries in all app languages (English is fine
  for the others; a maintainer will arrange translations).
- Add native libraries with `npx expo install <package>`, not `npm install`, so versions match the Expo SDK.
- `ios/` and `android/` are generated (Continuous Native Generation). Don't edit them; change `app.json`
  or a config plugin instead.

Before opening a pull request, run:

```bash
npm run typecheck
npx expo lint
npm test
# and, if you changed the website:
cd web && npm run typecheck && npm test
```

## Pull requests
- One change per pull request, with a clear title in plain language ("Prayer: fix Asr time in Hanafi mode").
- Add screenshots or a short screen recording for anything visible, in light and dark mode.
- Say which devices you tested on (iOS / Android, simulator or real device).

## Licence
By contributing, you agree that your contribution is licensed under this project's [MIT licence](LICENSE).
