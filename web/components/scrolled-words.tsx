import type { CSSProperties } from 'react';

/**
 * A verse that is read in as the journey turns through its stage: the words come up from faint to
 * full, one after another, with the stage's `--t` (0 to 1). Split by words, never letters
 * (Arabic joins its letters).
 */
export function ScrolledWords({ ar, en, caption }: { ar: string; en?: string; caption: string }) {
  const arWords = ar.split(' ');
  const enWords = en ? en.split(' ') : [];
  const total = arWords.length + enWords.length;

  const word = (w: string, i: number) => (
    <span key={i}>
      <span
        className="transition-opacity duration-150"
        // All lit by three quarters of the way through, so the last page shows the whole ayah.
        style={{ opacity: `clamp(0.14, calc(var(--t, 1) * ${(total * 1.4).toFixed(1)} - ${i}), 1)` } as CSSProperties}>
        {w}
      </span>{' '}
    </span>
  );

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <p lang="ar" className="quran relative max-w-4xl text-[clamp(38px,8vw,92px)] leading-[1.9]">
        {arWords.map((w, i) => word(w, i))}
      </p>
      {en && (
        <p className="relative mt-6 max-w-2xl text-balance text-[clamp(20px,2.8vw,34px)] font-light leading-snug tracking-[-0.02em]">
          {enWords.map((w, i) => word(w, arWords.length + i))}
        </p>
      )}
      <p className="relative mt-8 text-[14px] text-ink-2">{caption}</p>
    </div>
  );
}
