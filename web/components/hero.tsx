import Link from 'next/link';

import { Logo } from '@/components/logo';
import { SurahChart } from '@/components/surah-chart';
import { MenuDrawer } from '@/components/menu-drawer';
import { ThemeToggle } from '@/components/theme-toggle';
import { SURAHS, verse } from '@/lib/content';
import { GLASS, SMOKE } from '@/lib/glass';
import { getCopy, getLang } from '@/lib/i18n-server';
import { SITE } from '@/lib/site';

const delay = (s: number) => ({ '--delay': `${s}s` }) as React.CSSProperties;

/** The bar along the top of the scene, there on every stage. */
export function HeroNav() {
  const copy = getCopy();
  return (
    <nav className="relative z-20 flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8">
      <Link href="#top" aria-label={copy.nav.home} className="flex items-center">
        <Logo draw className="h-7" />
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link href="#download" className="whitespace-nowrap rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-on-accent">
          {copy.nav.download}
        </Link>
        <MenuDrawer home />
      </div>
    </nav>
  );
}

/** The stores' marks, one colour (simple-icons, 24-unit grid). */
const STORE_MARKS = {
  appStore:
    'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701',
  googlePlay:
    'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z',
} as const;

/** Badges for the stores that have a page (SITE.stores): the store's mark, a small line and its name. */
export function StoreButtons({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  const copy = getCopy();
  const stores = (['appStore', 'googlePlay'] as const).flatMap((id) => {
    const href = SITE.stores[id];
    return href ? [{ id, href, lines: copy.hero[id] }] : [];
  });
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} style={style}>
      {stores.map(({ id, href, lines: [small, name] }) => (
        <a
          key={id}
          href={href}
          target="_blank"
          rel="noopener"
          aria-label={`${small} ${name}`}
          className="flex min-w-[140px] items-center gap-2 rounded-xl bg-accent px-3 py-1.5 text-on-accent transition-transform hover:scale-[1.03]">
          <svg viewBox="0 0 24 24" aria-hidden className="size-[18px] shrink-0 fill-current">
            <path d={STORE_MARKS[id]} />
          </svg>
          <span className="flex flex-col text-start leading-none">
            <span className="text-[9px] font-medium opacity-80">{small}</span>
            <span dir="ltr" className="mt-0.5 text-[14px] font-semibold tracking-[-0.01em]">
              {name}
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}

/** Page one: the promise, low on the left, over the sea and the beam. */
export function HeroPromise() {
  const copy = getCopy();
  // The Bismillah lines up with the words under it: on the left in English, on the right in Arabic.
  const side = getLang() === 'ar' ? 'text-right' : 'text-left';
  return (
    <div className="absolute inset-x-0 bottom-0 flex flex-col gap-5 px-5 pb-6 sm:px-8 sm:pb-8 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:pb-10">
      <div>
        <div className="max-w-4xl">
          <p lang="ar" dir="rtl" className={`quran fade-up ${side} text-[clamp(18px,2.4vw,26px)] text-ink-2`} style={delay(0.2)}>
            {verse('1:1').ar}
          </p>
          <h1 className="fade-up mt-4 text-[clamp(40px,5.8vw,96px)] font-light leading-[0.98] tracking-[-0.05em]" style={delay(0.35)}>
            {copy.hero.title[0]}
            <br />
            <span className="text-ink-2">{copy.hero.title[1]}</span>
          </h1>
          <p className="fade-up mt-5 max-w-lg text-pretty text-[clamp(15px,1.6vw,18px)] leading-relaxed text-ink-2" style={delay(0.5)}>
            {copy.hero.body}
          </p>
        </div>
        <div className="fade-up mt-7 flex flex-wrap gap-3" style={delay(0.65)}>
          <Link
            href="#download"
            className="rounded-full bg-accent px-6 py-3 text-[15px] font-semibold text-on-accent transition-transform hover:scale-[1.03]">
            {copy.hero.getApp}
          </Link>
          <Link href="#how" className={`rounded-full px-6 py-3 text-[15px] font-medium transition-colors hover:bg-ink/10 ${GLASS}`}>
            {copy.hero.howItWorks}
          </Link>
        </div>
        <p className="fade-up mt-5 text-[13px] text-ink-2" style={delay(0.8)}>
          {copy.hero.privacy}
        </p>
      </div>
      {/* The stores, in the bottom corner opposite the promise. */}
      <StoreButtons className="fade-up shrink-0 self-end" style={delay(0.95)} />
    </div>
  );
}

function Tile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-ink/[0.05] p-3 sm:p-4">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink-2 sm:text-[11px]">{label}</p>
      <p className="mt-1.5 text-[16px] font-light leading-tight tracking-[-0.02em] sm:text-[22px]">{value}</p>
      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-2 sm:text-[12px]">{note}</p>
    </div>
  );
}

/** Page two: above the clouds, the whole Quran rises over the moon (its arrival runs on --p: .hero-in, .hero-rise). */
export function HeroQuran() {
  const copy = getCopy();
  const total = SURAHS.reduce((n, s) => n + s.verses, 0);
  const longest = SURAHS.reduce((a, b) => (b.verses > a.verses ? b : a));
  const fewest = Math.min(...SURAHS.map((s) => s.verses));
  const shortest = SURAHS.filter((s) => s.verses === fewest).map((s) => copy.surahName(s));
  const [title, subtitle] = copy.hero.rise.title(total.toLocaleString('en'));
  return (
    <div className="flex h-full flex-col items-center px-4 pt-[13svh] text-center sm:px-6">
      <div className="hero-in">
        <span className={`inline-block rounded-full px-3 py-1 text-[12px] font-medium text-ink-2 ${SMOKE}`}>{copy.hero.rise.badge}</span>
        <h2 className="mt-4 text-balance text-[clamp(32px,4.6vw,68px)] font-light leading-[1.02] tracking-[-0.045em]">
          {title}
          <br />
          <span className="text-ink-2">{subtitle}</span>
        </h2>
      </div>
      <div className={`hero-rise mt-[4svh] w-full max-w-3xl rounded-[22px] p-4 text-left sm:p-6 ${SMOKE}`}>
        <div className="flex items-center justify-between gap-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-2">{copy.hero.rise.label}</p>
          <span className="rounded-full bg-ink/10 px-3 py-1 text-[12px] font-medium">{copy.hero.chart.surahs(SURAHS.length)}</span>
        </div>
        <SurahChart surahs={SURAHS} />
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <Tile label={copy.hero.rise.longest} value={copy.hero.rise.ayat(longest.verses)} note={copy.surahName(longest)} />
          <Tile label={copy.hero.rise.shortest} value={copy.hero.rise.ayat(fewest)} note={shortest.join(', ')} />
          <Tile label={copy.hero.rise.average} value={copy.hero.rise.about(Math.round(total / SURAHS.length))} note={copy.hero.rise.perSurah} />
        </div>
      </div>
    </div>
  );
}
