import { Logo } from '@/components/logo';
import { Reveal } from '@/components/reveal';
import { type Verse } from '@/lib/content';
import { SMOKE } from '@/lib/glass';
import { getCopy } from '@/lib/i18n-server';

/** A home screen with the app's two widgets: Today's ayah (medium) and Streak (small). */
export function HomeScreen({ verse }: { verse: Verse }) {
  const copy = getCopy();
  const g = copy.goal;
  return (
    <div
      role="img"
      aria-label={g.homeLabel}
      className={`mx-auto w-full max-w-[min(420px,calc((100svh-150px)*1.12))] rounded-[44px] p-5 sm:p-6 ${SMOKE}`}>
      <div className="grid grid-cols-4 gap-4">
        <Reveal className="col-span-4 flex flex-col gap-3 rounded-[26px] bg-ink/[0.07] p-5">
          <div className="flex items-center justify-between text-[12px] font-medium text-ink-2">
            <span>{g.widgetAyah}</span>
            <span>{copy.quran.ref(verse)}</span>
          </div>
          <p lang="ar" className="quran text-center text-[30px] leading-[1.8]">
            {verse.ar}
          </p>
          {copy.quran.translation && <p className="line-clamp-2 text-center text-[14px] leading-snug">{verse.en}</p>}
        </Reveal>

        <Reveal delay={0.15} className="col-span-2 flex aspect-square flex-col items-center justify-center gap-1 rounded-[26px] bg-ink/[0.07] p-4">
          <div className="relative aspect-square h-[60%]">
            <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
              <circle cx="20" cy="20" r="16" fill="none" stroke="var(--line)" strokeWidth="3.2" />
              <circle
                className="ring-fill"
                cx="20"
                cy="20"
                r="16"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="3.2"
                strokeLinecap="round"
                pathLength={100}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[26px] font-semibold tracking-tight">12</span>
          </div>
          <p className="text-center text-[12px] leading-tight text-ink-2">
            {g.streak}
            <br />
            {g.today(3, 3)}
          </p>
        </Reveal>

        <div className="col-span-2 grid grid-cols-2 gap-4">
          <Reveal delay={0.25} className="flex aspect-square items-center justify-center rounded-[22%] bg-black text-white">
            <Logo className="h-[55%]" />
          </Reveal>
          {[0.3, 0.35, 0.4].map((d) => (
            <Reveal key={d} delay={d} className="aspect-square rounded-[22%] bg-line" />
          ))}
        </div>
      </div>
    </div>
  );
}
