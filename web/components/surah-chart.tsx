'use client';

import { useState } from 'react';

import type { Surah } from '@/lib/content';
import { useCopy } from '@/components/lang-provider';
import { clamp } from '@/lib/use-scroll-progress';

const TICKS = [1, 30, 60, 90, 114];

/**
 * All 114 surahs as bars, each as tall as its number of ayat (from the app's database).
 * Pointing at or touching a bar names the surah. Screen readers get a one-line summary.
 * In the hero the bars rise one after another as the page scrolls (.bar-rise, driven by --p).
 */
export function SurahChart({ surahs }: { surahs: Surah[] }) {
  const copy = useCopy();
  const [active, setActive] = useState<number | null>(null);
  const longest = surahs.reduce((a, b) => (b.verses > a.verses ? b : a));
  const ayat = surahs.reduce((n, s) => n + s.verses, 0);
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setActive(clamp(Math.floor(((e.clientX - r.left) / r.width) * surahs.length), 0, surahs.length - 1));
  };
  const height = (s: Surah) => `${Math.max(2, (s.verses / longest.verses) * 100)}%`;
  const at = (i: number) => `${((i + 0.5) / surahs.length) * 100}%`;
  const shown = active === null ? null : surahs[active];

  return (
    <figure className="mt-4" dir="ltr">
      <div
        role="img"
        aria-label={copy.hero.chart.summary(surahs.length, ayat.toLocaleString('en'), copy.surahName(longest), longest.verses)}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setActive(null)}
        className="relative flex h-[clamp(64px,16svh,160px)] touch-pan-y items-end gap-px">
        {surahs.map((s, i) => (
          <span
            key={s.n}
            className="bar-rise flex-1 rounded-t-[1px] bg-ink transition-opacity duration-200"
            style={
              {
                height: height(s),
                opacity: active === null ? 0.6 : i === active ? 1 : 0.2,
                '--i': i,
              } as React.CSSProperties
            }
          />
        ))}
        {shown && active !== null && (
          <span
            aria-hidden
            className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-on-accent"
            style={{
              left: `clamp(70px, ${at(active)}, calc(100% - 70px))`,
              // Just above the bar, but never above the chart.
              bottom: `min(calc(${height(shown)} + 6px), calc(100% - 22px))`,
            }}>
            {copy.hero.chart.tip(shown.n, copy.surahName(shown), shown.verses)}
          </span>
        )}
      </div>
      <div aria-hidden className="relative mt-2 h-4 text-[11px] tabular-nums text-ink-2">
        {TICKS.map((n, i) => (
          <span
            key={n}
            className={`absolute ${i === 0 ? '' : i === TICKS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: i === 0 ? 0 : i === TICKS.length - 1 ? '100%' : at(n - 1) }}>
            {n}
          </span>
        ))}
      </div>
    </figure>
  );
}
