'use client';

import { useEffect, useState, type CSSProperties } from 'react';

import { Icon, type IconName } from '@/components/icons';
import { Logo } from '@/components/logo';
import { useJourneyPage } from '@/components/journey';
import { useCopy } from '@/components/lang-provider';
import { type Verse } from '@/lib/content';
import { SMOKE } from '@/lib/glass';
import { clamp, useReducedMotion } from '@/lib/use-scroll-progress';

export type StoryStep = { title: string; body: string; verse: Verse };

const LISTEN = 1;
const SAVE = 2;
const MEMORIZE = 3;
const SHARE = 4;
const GOAL = 3;

/** A pause mark (ۗ ۚ ۖ …) standing on its own between words: never lit up or hidden. */
const isMark = (token: string) => /^[ۖ-ۭ]+$/.test(token);

/** Arabic size in container units, picked from the ayah's length like the app's fit steps. */
const arabicSize = (text: string) => (text.length < 40 ? 11.5 : text.length < 80 ? 9 : 7.4);

/**
 * The feed, told inside the journey: the words on one side and the phone on the other, one page
 * of the journey per step (from `start`), and the words change in place for each step.
 */
export function FeedStory({ steps, reciter, eyebrow, start }: { steps: StoryStep[]; reciter: string; eyebrow: string; start: number }) {
  const active = clamp(useJourneyPage() - start, 0, steps.length - 1);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[4svh] px-5 pt-16 lg:flex-row lg:gap-[clamp(48px,7vw,140px)] lg:px-10">
      <div className="grid w-full max-w-md lg:max-w-[460px]">
        {steps.map((s, i) => (
          <div
            key={s.verse.key}
            aria-hidden={i !== active}
            className="col-start-1 row-start-1 transition-[opacity,transform,filter] duration-500 ease-out"
            style={{
              opacity: i === active ? 1 : 0,
              transform: `translateY(${i === active ? 0 : i < active ? -20 : 20}px)`,
              filter: i === active ? 'none' : 'blur(4px)',
            }}>
            <StepText step={s} index={i} count={steps.length} eyebrow={eyebrow} />
          </div>
        ))}
      </div>
      <Phone steps={steps} active={active} reciter={reciter} />
    </div>
  );
}

function StepText({ step, index, count, eyebrow }: { step: StoryStep; index: number; count: number; eyebrow: string }) {
  return (
    <div className="text-center lg:text-start">
      <p className={`inline-block rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-ink-2 lg:text-[12px] ${SMOKE}`}>
        {eyebrow} · {String(index + 1).padStart(2, '0')}/{String(count).padStart(2, '0')}
      </p>
      <div className="mt-3 flex items-center justify-center gap-1.5 lg:mt-5 lg:justify-start" aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className="h-[3px] rounded-full bg-ink"
            style={{
              width: i === index ? 28 : 10,
              opacity: i === index ? 1 : 0.18,
            }}
          />
        ))}
      </div>
      <h2 className="mt-4 text-balance text-[clamp(26px,6.8vw,36px)] font-light leading-[1.05] tracking-[-0.04em] lg:mt-8 lg:text-[clamp(40px,3.8vw,60px)]">
        {step.title}
      </h2>
      <p className="mx-auto mt-3 max-w-sm text-pretty text-[15px] leading-relaxed text-ink-2 lg:mx-0 lg:mt-5 lg:max-w-md lg:text-[18px]">
        {step.body}
      </p>
    </div>
  );
}

function Phone({ steps, active, reciter }: { steps: StoryStep[]; active: number; reciter: string }) {
  const copy = useCopy();
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);
  const listening = active === LISTEN;

  // While the listen step is on screen, light the words up one by one, like a timed recitation.
  useEffect(() => {
    if (!listening || reduced) return;
    const id = setInterval(() => setTick((t) => t + 1), 560);
    return () => clearInterval(id);
  }, [listening, reduced]);

  const v = steps[active].verse;
  const liked = active === SAVE;

  return (
    <div
      role="img"
      aria-label={copy.phone.label}
      className="relative aspect-[9/19.5] h-[min(50svh,560px)] shrink-0 rounded-[14%/6.5%] bg-[#1b1b1b] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.45),inset_0_0_0_1px_rgba(255,255,255,0.08)] ring-1 ring-line lg:h-[min(calc(100svh-150px),700px)] [container-type:size]">
      <div className="@container absolute inset-[2.6cqw] flex flex-col overflow-hidden rounded-[11.5%/5.3%] bg-bg">
        {/* Status bar and island */}
        <div className="relative flex h-[10cqw] shrink-0 items-center justify-between px-[8cqw] pt-[1cqw] text-[3.6cqw] font-semibold">
          <span>9:41</span>
          <span className="absolute left-1/2 top-[2.4cqw] h-[6.6cqw] w-[25cqw] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10" />
          <span className="flex items-center gap-[1.2cqw]">
            <span className="h-[2.4cqw] w-[2.4cqw] rounded-full bg-ink" />
            <span className="h-[2.6cqw] w-[5.4cqw] rounded-[0.8cqw] border-[0.4cqw] border-ink" />
          </span>
        </div>

        {/* Header: menu, title and today's count, search */}
        <div className="flex h-[13cqw] shrink-0 items-center justify-between px-[4cqw]">
          <Icon name="menu" className="h-[6cqw] w-[6cqw]" />
          <div className="text-center leading-tight">
            <div className="text-[3.5cqw] font-semibold">{copy.phone.forYou}</div>
            <div className="text-[3cqw] text-ink-2">{copy.phone.today(Math.min(active + 1, GOAL), GOAL)}</div>
          </div>
          <Icon name="search" className="h-[5.6cqw] w-[5.6cqw]" />
        </div>

        {/* The feed: pages move up with the page scroll (--f, set by FeedStory). */}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div className="h-full will-change-transform" style={{ transform: 'translateY(calc(var(--f, 0) * -100%))' }}>
            {steps.map((s, i) => (
              <AyahScreen
                key={s.verse.key}
                verse={s.verse}
                mode={i === MEMORIZE ? 'memorize' : i === LISTEN && listening ? 'listen' : 'read'}
                tick={tick}
              />
            ))}
          </div>

          {/* The action buttons stay still while the ayat move, as in the app. */}
          <div className="absolute end-[3.5cqw] top-1/2 flex -translate-y-1/2 flex-col gap-[3.2cqw]">
            <RailButton icon={listening ? 'stop' : 'play'} primary />
            <RailButton icon="heart" on={liked} />
            <RailButton icon="bookmark" on={liked} />
            <RailButton icon="book" />
            <RailButton icon="share" on={active === SHARE} />
          </div>

          <Toast show={active === MEMORIZE} text={copy.phone.memorizeAdded} />
        </div>

        {/* Bottom: "Swipe up", or the recitation's progress */}
        <div className="relative h-[14cqw] shrink-0">
          <div
            className="absolute inset-0 flex items-center justify-center gap-[1.5cqw] text-[3.2cqw] text-ink-2 transition-opacity duration-300"
            style={{ opacity: listening ? 0 : 1 }}>
            <Icon name="chevronUp" className="h-[4.4cqw] w-[4.4cqw]" />
            {copy.phone.swipeUp}
          </div>
          <div
            className="absolute inset-x-[8cqw] inset-y-0 flex items-center gap-[2.4cqw] text-[2.9cqw] text-ink-2 transition-opacity duration-300"
            style={{ opacity: listening ? 1 : 0 }}>
            <span className="shrink-0">{reciter}</span>
            <span className="relative h-[0.7cqw] flex-1 overflow-hidden rounded-full bg-line">
              <span
                className="absolute inset-y-0 start-0 rounded-full bg-ink transition-[width] duration-500 ease-linear"
                style={{
                  width: listening ? `${((tick % 8) + 1) * 12.5}%` : '0%',
                }}
              />
            </span>
          </div>
        </div>

        <ShareSheet verse={v} show={active === SHARE} />
      </div>
    </div>
  );
}

function AyahScreen({ verse, mode, tick }: { verse: Verse; mode: 'read' | 'listen' | 'memorize'; tick: number }) {
  const copy = useCopy();
  const tokens = verse.ar.split(' ');
  const words = tokens.map((t, i) => ({ t, i, word: !isMark(t) }));
  const wordIndexes = words.filter((w) => w.word).map((w) => w.i);
  const lit = mode === 'listen' ? wordIndexes[tick % wordIndexes.length] : -1;
  // Memorize hides every other word on the first review.
  const hidden = new Set(mode === 'memorize' ? wordIndexes.filter((_, n) => n % 2 === 1) : []);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-[5cqw] pe-[17cqw] ps-[6cqw] text-center">
      <p lang="ar" className="quran" style={{ fontSize: `${arabicSize(verse.ar)}cqw` }}>
        {words.map(({ t, i }) => (
          <span key={i}>
            <span
              className="rounded-[1cqw] transition-[opacity,color] duration-300"
              style={{
                opacity: mode === 'listen' && i !== lit ? 0.32 : 1,
                // A short bar behind the hidden word, not the full (tall) Arabic line box.
                background: hidden.has(i) ? 'linear-gradient(var(--line), var(--line)) center / 100% 48% no-repeat' : 'transparent',
                color: hidden.has(i) ? 'transparent' : undefined,
              }}>
              {t}
            </span>{' '}
          </span>
        ))}
      </p>
      {copy.quran.translation && <p className="text-[4cqw] leading-[1.5]">{verse.en}</p>}
      <p className="text-[3.2cqw] text-ink-2">{copy.quran.ref(verse)}</p>
    </div>
  );
}

function RailButton({ icon, primary, on }: { icon: IconName; primary?: boolean; on?: boolean }) {
  return (
    <span
      className={`flex h-[11cqw] w-[11cqw] items-center justify-center rounded-full transition-transform duration-300 ${
        primary ? 'bg-accent text-on-accent' : 'border border-line text-ink'
      }`}
      style={{ transform: on ? 'scale(1.12)' : 'scale(1)' } as CSSProperties}>
      <Icon name={icon} filled={on} className="h-[5cqw] w-[5cqw]" />
    </span>
  );
}

function Toast({ show, text }: { show: boolean; text: string }) {
  return (
    <div
      className="absolute inset-x-0 top-[3cqw] flex justify-center transition-[opacity,transform] duration-500"
      style={{
        opacity: show ? 1 : 0,
        transform: `translateY(${show ? 0 : -8}px)`,
      }}>
      <span className="flex items-center gap-[1.6cqw] rounded-full bg-ink px-[4cqw] py-[2cqw] text-[3.2cqw] font-medium text-bg">
        <Icon name="check" className="h-[3.8cqw] w-[3.8cqw]" />
        {text}
      </span>
    </div>
  );
}

/** The share screen: a black and white card, as an image or a video. */
function ShareSheet({ verse, show }: { verse: Verse; show: boolean }) {
  const copy = useCopy();
  return (
    <div
      aria-hidden={!show}
      className="absolute inset-x-0 bottom-0 flex flex-col gap-[4cqw] rounded-t-[7cqw] border-t border-line bg-surface px-[6cqw] pb-[7cqw] pt-[3cqw] transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
      style={{ transform: `translateY(${show ? 0 : 105}%)` }}>
      <span className="mx-auto h-[1.2cqw] w-[11cqw] rounded-full bg-line" />
      <p className="text-center text-[3.8cqw] font-semibold">{copy.phone.shareTitle}</p>
      <div className="mx-auto flex aspect-[4/5] w-[62cqw] flex-col items-center justify-center gap-[4cqw] rounded-[4cqw] bg-black px-[6cqw] text-white">
        <p lang="ar" className="quran text-[8cqw]">
          {verse.ar}
        </p>
        <p className="text-[2.8cqw] text-white/60">{verse.key}</p>
        <Logo className="mt-[2cqw] h-[6cqw] text-white/80" />
      </div>
      <div className="mx-auto flex w-[62cqw] rounded-full border border-line p-[0.8cqw] text-[3.2cqw] font-medium">
        <span className="flex-1 rounded-full py-[1.6cqw] text-center text-ink-2">{copy.phone.image}</span>
        <span className="flex-1 rounded-full bg-accent py-[1.6cqw] text-center text-on-accent">{copy.phone.video}</span>
      </div>
      <div className="flex justify-center gap-[7cqw] text-[2.8cqw] text-ink-2">
        {(
          [
            ['download', copy.phone.save],
            ['copy', copy.phone.copyText],
            ['share', copy.phone.share],
          ] as const
        ).map(([icon, label]) => (
          <span key={label} className="flex flex-col items-center gap-[1.4cqw]">
            <span className="flex h-[10cqw] w-[10cqw] items-center justify-center rounded-full border border-line text-ink">
              <Icon name={icon} className="h-[4.6cqw] w-[4.6cqw]" />
            </span>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
