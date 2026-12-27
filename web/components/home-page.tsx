import { Drift } from '@/components/drift';
import { FeedStory } from '@/components/feed-story';
import { Feelings } from '@/components/feelings';
import { HeroNav, HeroPromise, HeroQuran, StoreButtons } from '@/components/hero';
import { Journey, Stage, type View } from '@/components/journey';
import { Logo } from '@/components/logo';
import { PromiseArt } from '@/components/promise-art';
import { ScrolledWords } from '@/components/scrolled-words';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { StageStats } from '@/components/stage-stats';
import { HomeScreen } from '@/components/widgets';
import { JsonLd } from '@/components/json-ld';
import { LangProvider } from '@/components/lang-provider';
import { COUNTS, RECITERS, TIMED_RECITERS, verse } from '@/lib/content';
import { SMOKE } from '@/lib/glass';
import { DIR, type Lang } from '@/lib/i18n';
import { getCopy, getLang } from '@/lib/i18n-server';
import { SITE } from '@/lib/site';
import type { Copy } from '@/lib/copy';

/**
 * What search engines read about the app (schema.org). No rating is given: the stores have none
 * to quote yet, and a made-up one breaks Google's rules.
 */
const structuredData = (copy: Copy, lang: Lang) => {
  const stores = Object.values(SITE.stores).filter((s): s is string => s !== null);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MobileApplication',
        '@id': `${SITE.url}/#app`,
        name: SITE.name,
        alternateName: [...SITE.alternateNames],
        description: copy.meta.appSummary,
        url: SITE.url,
        image: `${SITE.url}/opengraph-image`,
        applicationCategory: 'ReferenceApplication',
        operatingSystem: 'iOS, Android',
        inLanguage: ['en', 'ar', 'ur', 'fr', 'es', 'de', 'ru', 'id', 'tr', 'bn', 'ms'],
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE.url}/#publisher` },
        installUrl: stores,
        downloadUrl: stores,
        sameAs: stores,
      },
      {
        '@type': 'Organization',
        '@id': `${SITE.url}/#publisher`,
        name: SITE.publisher,
        url: SITE.url,
        email: SITE.email,
        logo: { '@type': 'ImageObject', url: `${SITE.url}/apple-icon.png`, width: 180, height: 180 },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#website`,
        name: SITE.name,
        alternateName: [...SITE.alternateNames],
        url: SITE.url,
        inLanguage: lang,
        publisher: { '@id': `${SITE.url}/#publisher` },
      },
    ],
  };
};

/** Which ayah each step of the story shows (all in data/verses.json). */
const STORY_KEYS = ['13:28', '2:152', '39:53', '93:5', '94:5'];

/** The first ayah of each feeling's list in the app (src/feed/feelings.ts). */
const FEELING_KEYS = {
  anxious: '13:28',
  grateful: '14:7',
  sad: '93:3',
  hopeful: '39:53',
  lonely: '20:46',
  tired: '94:6',
  guidance: '1:6',
} as const;

/** How many promise pages there are (the same in every language). */
const PROMISE_COUNT = 4;

/** The journey's pages, in order. One flick or wheel tick turns one page. */
const AT = {
  promise: 0,
  quran: 1,
  story: 2,
  feelings: 2 + STORY_KEYS.length,
  goal: 3 + STORY_KEYS.length,
  words: 4 + STORY_KEYS.length,
  promises: 6 + STORY_KEYS.length,
  reciters: 6 + STORY_KEYS.length + PROMISE_COUNT,
  stats: 7 + STORY_KEYS.length + PROMISE_COUNT,
  download: 8 + STORY_KEYS.length + PROMISE_COUNT,
};
const PAGES = AT.download + 1;

/**
 * The camera on the way: up the beam to the moon for the whole Quran and the story, back down
 * through the clouds for the feelings and the ayah, over the night sea for the promises, and home
 * to the beam at the end. The veil calms a busy sky behind words.
 */
const VIEWS: View[] = [
  { at: AT.promise, rise: 0, beam: 1, veil: 0 },
  { at: AT.quran, rise: 1, beam: 0.2, veil: 0 },
  { at: AT.feelings - 1, rise: 1, beam: 0.15, veil: 0.1 },
  { at: AT.feelings, rise: 0.72, beam: 0.1, veil: 0.4 },
  { at: AT.goal, rise: 0.58, beam: 0.1, veil: 0.4 },
  { at: AT.words + 1, rise: 0.42, beam: 0.1, veil: 0.5 },
  { at: AT.promises, rise: 0.22, beam: 0, veil: 0.25 },
  { at: AT.reciters - 1, rise: 0.08, beam: 0, veil: 0.15 },
  { at: AT.stats, rise: 0, beam: 0.35, veil: 0.2 },
  { at: AT.download, rise: 0, beam: 1, veil: 0 },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className={`inline-block rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-ink-2 sm:text-[12px] ${SMOKE}`}>
      {children}
    </p>
  );
}

const H2 = 'text-balance text-[clamp(34px,5.6vw,72px)] font-light leading-[1.0] tracking-[-0.045em]';

/** The home page, in the language the page set (lib/i18n-server.ts). */
export function HomePage() {
  const copy = getCopy();
  const lang = getLang();
  const PROMISES = copy.promises.items;
  const story = STORY_KEYS.map((key, i) => {
    const step = copy.story.steps[i];
    const body = typeof step.body === 'function' ? step.body(RECITERS.length, TIMED_RECITERS) : step.body;
    return { title: step.title, body, verse: verse(key) };
  });
  const feelings = Object.entries(FEELING_KEYS).map(([id, key]) => ({
    id,
    name: copy.feelings.names[id as keyof typeof FEELING_KEYS],
    verse: verse(key),
  }));
  const statement = verse('54:17');
  const names = [...new Set(RECITERS.map((r) => copy.reciterName(r.name)))];
  const half = Math.ceil(names.length / 2);

  return (
    <LangProvider lang={lang}>
      <div lang={lang} dir={DIR[lang]} data-lang={lang}>
        <JsonLd data={structuredData(copy, lang)} />
        <SiteHeader home />

        <main>
          <Journey pages={PAGES} views={VIEWS}>
            {/* On phones the first page's words sit low over the sea, so it darkens towards the bottom. */}
            <div
              aria-hidden
              className="hero-fade pointer-events-none absolute inset-x-0 bottom-0 top-[48%] bg-[linear-gradient(to_bottom,transparent,var(--bg)_20svh)] lg:top-auto lg:h-1/2 lg:bg-gradient-to-t lg:from-bg/80 lg:via-bg/25 lg:to-transparent"
            />
            <HeroNav />

            <Stage start={AT.promise}>
              <HeroPromise />
            </Stage>

            <Stage start={AT.quran} enter={false} label={copy.hero.rise.label}>
              <HeroQuran />
            </Stage>

            {/* How it works: the phone held still while its ayat move up, one page per step. */}
            <Stage start={AT.story} span={STORY_KEYS.length} id="how" label={copy.story.eyebrow}>
              <FeedStory steps={story} reciter={copy.reciterName(RECITERS[0].name)} eyebrow={copy.story.eyebrow} start={AT.story} />
            </Stage>

            <Stage start={AT.feelings} id="feelings" label={copy.feelings.eyebrow} className="flex flex-col justify-center px-5 pb-[6svh] pt-16">
              <div className="mx-auto w-full max-w-5xl">
                <div className="mx-auto max-w-2xl text-center">
                  <Eyebrow>{copy.feelings.eyebrow}</Eyebrow>
                  <h2 className="mt-3 text-balance text-[clamp(30px,min(4.6vw,6.5svh),60px)] font-light leading-[1.0] tracking-[-0.045em]">
                    {copy.feelings.title}
                  </h2>
                  <p className="mx-auto mt-3 max-w-lg text-pretty text-[15px] leading-relaxed text-ink-2 sm:text-[17px] [@media(max-height:720px)]:hidden">
                    {copy.feelings.body}
                  </p>
                </div>
                <div className="mt-[4svh]">
                  <Feelings items={feelings} />
                </div>
              </div>
            </Stage>

            <Stage start={AT.goal} label={copy.goal.eyebrow} className="flex items-center px-5 pb-[6svh] pt-16 lg:px-[8vw]">
              <div className="mx-auto grid w-full max-w-6xl items-center gap-[5svh] lg:grid-cols-2 lg:gap-20">
                <div className="max-w-xl text-center lg:text-start">
                  <Eyebrow>{copy.goal.eyebrow}</Eyebrow>
                  <h2 className={`mt-3 ${H2}`}>{copy.goal.title}</h2>
                  <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink-2 sm:text-[19px]">{copy.goal.body}</p>
                </div>
                <HomeScreen verse={verse('94:6')} />
              </div>
            </Stage>

            {/* 54:17, read in word by word over two pages. */}
            <Stage start={AT.words} span={2} label={copy.quran.ref(statement)}>
              <ScrolledWords
                ar={statement.ar}
                en={copy.quran.translation ? statement.en : undefined}
                caption={copy.statement.caption(copy.quran.ref(statement))}
              />
            </Stage>

            {PROMISES.map((p, i) => (
              <Stage key={p.title} start={AT.promises + i} label={p.title} className="flex items-center px-6 pt-16 lg:px-[8vw]">
                <div className="mx-auto grid w-full max-w-6xl items-center gap-[4svh] lg:grid-cols-[1.05fr_1fr] lg:gap-16">
                  <div>
                    <Eyebrow>
                      {copy.promises.eyebrow} · {i + 1}/{PROMISES.length}
                    </Eyebrow>
                    <h3 className="mt-5 text-balance text-[clamp(40px,min(7.5vw,11svh),112px)] font-light leading-[0.95] tracking-[-0.05em]">
                      {p.title}
                    </h3>
                    <p className="mt-6 max-w-xl text-pretty text-[17px] leading-relaxed text-ink-2 sm:text-[21px]">{p.body}</p>
                  </div>
                  <PromiseArt index={i} />
                </div>
              </Stage>
            ))}

            {/* Reciters: the names drift sideways as the page turns. */}
            <Stage start={AT.reciters} id="reciters" label={copy.reciters.eyebrow} className="flex flex-col justify-center pt-16">
              <div className="mx-auto max-w-2xl px-5 text-center">
                <Eyebrow>{copy.reciters.eyebrow}</Eyebrow>
                <h2 className={`mt-3 ${H2}`}>{copy.reciters.title}</h2>
                <p className="mx-auto mt-4 max-w-lg text-pretty text-[15px] leading-relaxed text-ink-2 sm:text-[17px]">{copy.reciters.body}</p>
              </div>
              <div className="mt-[6svh]">
                <Drift rows={[names.slice(0, half), names.slice(half)]} />
              </div>
              <ul className="sr-only">
                {names.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </Stage>

            <Stage start={AT.stats} label={copy.stats.label}>
              <StageStats counts={COUNTS} at={AT.stats} />
            </Stage>

            {/* Home again: the beam over the sea, and the stores. */}
            <Stage
              start={AT.download}
              id="download"
              label={copy.nav.download}
              className="flex flex-col items-center justify-center px-5 pt-16 text-center">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_45%,var(--bg),transparent)] opacity-70" />
              <div className="relative flex flex-col items-center">
                <Logo className="h-[clamp(90px,18svh,190px)]" />
                <h2 className="mt-[5svh] max-w-3xl text-balance text-[clamp(34px,6.4vw,84px)] font-light leading-[1.0] tracking-[-0.05em]">
                  {copy.download.title}
                </h2>
                <p className="mt-4 max-w-md text-[16px] text-ink-2 sm:text-[17px]">{copy.download.body}</p>
                <StoreButtons className="mt-[4svh] justify-center" />
              </div>
            </Stage>
          </Journey>
        </main>

        <SiteFooter />
      </div>
    </LangProvider>
  );
}
