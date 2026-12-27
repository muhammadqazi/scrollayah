import { GLASS } from '@/lib/glass';

/**
 * Rows of names that slide sideways as the journey turns through their stage (`--t`), alternate rows the other way.
 * Always laid out left to right, so the slide lines up with the screen on the Arabic page too (each name still reads right to left).
 */
export function Drift({ rows }: { rows: string[][] }) {
  return (
    <div dir="ltr" className="flex flex-col gap-3 overflow-hidden py-2" aria-hidden>
      {rows.map((row, r) => (
        <div
          key={r}
          className="flex w-max gap-3 transition-transform duration-300 ease-out will-change-transform"
          style={{ transform: `translateX(calc(${r % 2 ? '-34%' : '-4%'} + var(--t, 0.5) * ${r % 2 ? 24 : -24}%))` }}>
          {[...row, ...row].map((name, i) => (
            <span key={i} className={`whitespace-nowrap rounded-full px-5 py-3 text-[clamp(16px,2vw,22px)] font-light ${GLASS}`}>
              {name}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
