'use client';

import { CountUp } from '@/components/fx/count-up';
import { useJourneyPage } from '@/components/journey';
import { useCopy } from '@/components/lang-provider';
import { SMOKE } from '@/lib/glass';

type Counts = { ayat: number; surahs: number; reciters: number; languages: number };

/** The app in numbers, counted from its own data; they count up when the journey reaches page `at`. */
export function StageStats({ counts, at }: { counts: Counts; at: number }) {
  const copy = useCopy();
  const here = useJourneyPage() === at;
  const items = [
    [counts.ayat, copy.stats.ayat],
    [counts.surahs, copy.stats.surahs],
    [counts.reciters, copy.stats.reciters],
    [counts.languages, copy.stats.languages],
  ] as const;
  return (
    <div className="flex h-full items-center px-5 pt-16 sm:px-10 lg:px-16">
      <div className="mx-auto grid w-full max-w-6xl gap-[5svh] lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-12">
        <div className="text-center lg:text-start">
          <h2 className="text-balance text-[clamp(36px,6vw,84px)] font-light leading-[1.0] tracking-[-0.05em]">{copy.stats.title}</h2>
          <p className="mx-auto mt-5 max-w-md text-pretty text-[16px] leading-relaxed text-ink-2 sm:text-[18px] lg:mx-0">{copy.stats.body}</p>
        </div>
        <dl className="grid grid-cols-2 gap-2 sm:gap-3">
          {items.map(([n, label]) => (
            <div key={label} className={`rounded-[22px] p-4 sm:p-6 ${SMOKE}`}>
              <dt className="sr-only">{label}</dt>
              <dd className="text-[clamp(36px,5vw,72px)] font-light leading-none tracking-[-0.05em]">
                <CountUp to={n} run={here} />
              </dd>
              <dd aria-hidden className="mt-2 text-[13px] text-ink-2 sm:text-[15px]">
                {label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
