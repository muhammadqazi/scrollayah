'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { Scene } from '@/components/scene';
import { clamp, usePaging, useReducedMotion, useScrollProgress } from '@/lib/use-scroll-progress';

/** Where the camera is at a page: `rise` from the sea (0) to the moon (1), the beam's strength, and a veil (0 to 1) over busy skies. */
export type View = { at: number; rise: number; beam: number; veil: number };

/** How far into the first move the second stage takes over (the hero's own CSS reads `data-past`). */
const PAST = 0.4;

const Page = createContext(0);
/** The page (stage) the journey is on now, as a whole number. */
export const useJourneyPage = () => useContext(Page);

/** The camera between two pages: straight lines between the views. */
function viewAt(views: View[], p: number) {
  let i = 0;
  while (i < views.length - 2 && p > views[i + 1].at) i++;
  const a = views[i];
  const b = views[i + 1] ?? a;
  const k = b.at === a.at ? 0 : clamp((p - a.at) / (b.at - a.at));
  return { rise: a.rise + (b.rise - a.rise) * k, beam: a.beam + (b.beam - a.beam) * k, veil: a.veil + (b.veil - a.veil) * k };
}

/**
 * The whole home page as one scene: it holds still while the page scrolls, one screen of scrolling
 * per page, and each flick or wheel tick turns one page. The camera follows `views`, and each
 * <Stage> fades, blurs and drifts in and out around its pages. Every stage stays in the page for
 * readers and search engines; links to a stage's id and keyboard focus inside it turn to it.
 */
export function Journey({ pages, views, children }: { pages: number; views: View[]; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const rise = useRef(views[0].rise);
  const beam = useRef(views[0].beam);
  const [page, setPage] = useState(0);
  const reduced = useReducedMotion();
  const size = (el: HTMLElement) => Math.max(1, (el.offsetHeight - window.innerHeight) / (pages - 1));

  useScrollProgress(box, (past, el) => {
    const p = clamp(past / size(el), 0, pages - 1);
    const v = viewAt(views, p);
    rise.current = v.rise;
    beam.current = v.beam;
    if (veil.current) veil.current.style.opacity = v.veil.toFixed(3);
    el.style.setProperty('--p', clamp(p).toFixed(4));
    el.style.setProperty('--j', (p / (pages - 1)).toFixed(4));
    el.dataset.past = String(p > PAST);
    const now = Math.round(p);
    for (const s of el.querySelectorAll<HTMLElement>('[data-stage]')) {
      const start = Number(s.dataset.start);
      const span = Number(s.dataset.span);
      const end = start + span - 1;
      const d = p < start ? p - start : p > end ? p - end : 0;
      const a = s.dataset.enter === 'false' ? Math.max(d, 0) : Math.abs(d);
      s.style.opacity = String(clamp(1 - a * 2.4));
      s.style.transform = reduced ? '' : `translate3d(0,${(-d * window.innerHeight * 0.08).toFixed(1)}px,0)`;
      // A filter, even blur(0), would stop the glass inside from blurring what's behind it.
      s.style.filter = reduced || a < 0.01 || a > 0.45 ? '' : `blur(${(a * 16).toFixed(1)}px)`;
      s.style.setProperty('--t', clamp((p - start + 0.5) / span).toFixed(4));
      s.dataset.on = String(now >= start && now <= end);
    }
    setPage((c) => (c === now ? c : now));
  });
  usePaging(box, pages, size);

  // Links to a stage (#how, #download …) and focus inside one turn the journey to it.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const go = (stage: HTMLElement, smooth: boolean) => {
      const top = el.getBoundingClientRect().top + window.scrollY + Number(stage.dataset.start) * size(el);
      // Glide to a stage close by; jump straight to one further off, rather than flash every stage on the way
      // (and a long glide outlasts the paging's patience, which then snaps it short).
      const near = Math.abs(top - window.scrollY) <= 2 * size(el);
      window.scrollTo({ top, behavior: smooth && near && !reduced ? 'smooth' : 'auto' });
    };
    const stageFor = (hash: string) => {
      if (!hash || hash === '#') return null;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      return target && el.contains(target) ? (target.closest<HTMLElement>('[data-stage]') ?? (target === el ? el : null)) : null;
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]');
      if (!a) return;
      const stage = stageFor(a.getAttribute('href') ?? '');
      if (!stage) return;
      e.preventDefault();
      if (stage === el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: reduced ? 'auto' : 'smooth' });
      else go(stage, true);
      history.replaceState(null, '', a.getAttribute('href'));
    };
    const onFocus = (e: FocusEvent) => {
      const stage = (e.target as Element).closest?.<HTMLElement>('[data-stage]');
      if (stage && stage.dataset.on !== 'true') go(stage, false);
    };
    const first = stageFor(location.hash);
    if (first && first !== el) go(first, false);
    document.addEventListener('click', onClick);
    el.addEventListener('focusin', onFocus);
    return () => {
      document.removeEventListener('click', onClick);
      el.removeEventListener('focusin', onFocus);
    };
    // size only reads the layout; pages is all it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages, reduced]);

  return (
    <section ref={box} id="top" data-past="false" className="group/hero relative [--p:0]" style={{ height: `${pages * 100}svh` }}>
      <div className="sticky top-0 h-svh p-2 sm:p-3">
        <Scene rise={rise} beam={beam} className="h-full">
          <div ref={veil} aria-hidden className="pointer-events-none absolute inset-0 bg-bg opacity-0" />
          <Page.Provider value={page}>{children}</Page.Provider>
        </Scene>
      </div>
    </section>
  );
}

/**
 * One stage of the journey, filling the scene, shown on pages `start` to `start + span - 1`.
 * `enter={false}` leaves its arrival to its own CSS (the hero's second stage). Inside, `--t`
 * goes from 0 to 1 across its pages, for things that move with the scroll.
 */
export function Stage({
  start,
  span = 1,
  id,
  label,
  enter = true,
  className = '',
  children,
}: {
  start: number;
  span?: number;
  id?: string;
  label?: string;
  enter?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      role="group"
      aria-label={label}
      data-stage=""
      data-start={start}
      data-span={span}
      data-enter={enter ? undefined : 'false'}
      data-on={start === 0}
      className={`absolute inset-0 ${className}`}
      style={start === 0 ? undefined : { opacity: 0 }}>
      {children}
    </div>
  );
}
