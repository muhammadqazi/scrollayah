'use client';

import { useSyncExternalStore } from 'react';

import { useCopy } from '@/components/lang-provider';
import { SURAHS } from '@/lib/content';
import { recitation, stepRecitation, toggleRecitation } from '@/lib/recitation';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden fill="currentColor">
    <path d={d} />
  </svg>
);
const PLAY = 'M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z';
const PREV = 'M6 5h2v14H6zM9.5 12L19 5.5v13z';
const NEXT = 'M16 5h2v14h-2zM14.5 12L5 18.5v-13z';

/** The background recitation in the menu: the surah playing, play/pause, and the surahs either side. It starts by itself (lib/recitation.ts). */
export function RecitationCard() {
  const copy = useCopy();
  const { playing, surah } = useSyncExternalStore(recitation.subscribe, recitation.get, recitation.server);
  const r = copy.nav.recitation;
  const small = 'flex h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-ink/10 hover:text-ink';
  return (
    <section aria-label={r.title} className="rounded-[22px] border border-ink/10 bg-ink/[0.05] p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-2">{r.title}</p>
        {playing && (
          <span aria-hidden className="flex h-[12px] items-end gap-[2px] text-ink-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="eq w-[3px] rounded-full bg-current" style={{ '--i': i } as React.CSSProperties} />
            ))}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          data-recitation
          onClick={toggleRecitation}
          aria-label={playing ? r.pause : r.play(r.reciter)}
          aria-pressed={playing}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-transform hover:scale-[1.04]">
          {playing ? <Icon d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <Icon d={PLAY} />}
        </button>
        <div className="min-w-0 flex-1">
          <p aria-live="polite" className="truncate text-[17px] font-normal leading-tight tracking-[-0.01em]">
            {copy.surahName(SURAHS[surah - 1])}
          </p>
          <p className="mt-0.5 truncate text-[13px] text-ink-2">{r.reciter}</p>
        </div>
        <button type="button" data-recitation onClick={() => stepRecitation(-1)} aria-label={r.previous} className={small}>
          <Icon d={PREV} />
        </button>
        <button type="button" data-recitation onClick={() => stepRecitation(1)} aria-label={r.next} className={small}>
          <Icon d={NEXT} />
        </button>
      </div>
    </section>
  );
}
