'use client';

import { useState } from 'react';

import { useCopy } from '@/components/lang-provider';
import { type Verse } from '@/lib/content';
import { GLASS, SMOKE } from '@/lib/glass';

/** The feelings from the app's menu; picking one shows the first ayah of its list. */
export function Feelings({ items }: { items: { id: string; name: string; verse: Verse }[] }) {
  const copy = useCopy();
  const [current, setCurrent] = useState(0);
  return (
    <div>
      <div role="tablist" aria-label={copy.feelings.tabs} className="flex flex-wrap justify-center gap-2">
        {items.map((f, i) => (
          <button
            key={f.id}
            role="tab"
            type="button"
            aria-selected={i === current}
            aria-controls="feeling-panel"
            onClick={() => setCurrent(i)}
            className={`rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors duration-300 sm:px-4 sm:py-2.5 sm:text-[15px] ${
              i === current ? 'bg-accent text-on-accent' : `text-ink hover:bg-ink/10 ${GLASS}`
            }`}>
            {f.name}
          </button>
        ))}
      </div>
      <div id="feeling-panel" role="tabpanel" className="mt-[4svh] grid">
        {items.map((f, i) => (
          <figure
            key={f.id}
            aria-hidden={i !== current}
            className={`col-start-1 row-start-1 mx-auto flex max-w-4xl flex-col items-center gap-[2svh] rounded-[32px] px-6 py-[3svh] text-center transition-[opacity,transform] duration-500 sm:px-14 ${SMOKE}`}
            style={{
              opacity: i === current ? 1 : 0,
              transform: `translateY(${i === current ? 0 : 12}px)`,
              pointerEvents: i === current ? 'auto' : 'none',
            }}>
            <p lang="ar" className="quran text-[clamp(22px,min(3.8vw,5svh),42px)] [@media(max-height:700px)]:leading-[1.8]">
              {f.verse.ar}
            </p>
            {copy.quran.translation && (
              <blockquote className="max-w-xl text-pretty text-[15px] leading-relaxed sm:text-[18px] [@media(max-height:700px)]:text-[14px] [@media(max-height:700px)]:leading-snug">
                {f.verse.en}
              </blockquote>
            )}
            <figcaption className="text-[14px] text-ink-2">{copy.quran.ref(f.verse)}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
