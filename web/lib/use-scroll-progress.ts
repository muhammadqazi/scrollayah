'use client';

import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';

/**
 * Calls `onProgress` on every frame the page scrolls, with how far the element's top has moved
 * above the top of the window, in pixels (0 when its top meets the top of the window).
 * Writing to CSS variables in the callback keeps scroll effects off React's render path.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, onProgress: (past: number, el: HTMLElement) => void) {
  const callback = useRef(onProgress);
  useEffect(() => {
    callback.current = onProgress;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      callback.current(-el.getBoundingClientRect().top, el);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref]);
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

const REDUCED = '(prefers-reduced-motion: reduce)';

/** True when the visitor asked their system for less motion. */
export function useReducedMotion() {
  return useSyncExternalStore(
    (on) => {
      const mq = window.matchMedia(REDUCED);
      mq.addEventListener('change', on);
      return () => mq.removeEventListener('change', on);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

/** How far (px) a swipe has to go before it turns a page rather than counting as a tap. */
const SWIPE = 30;
/** How far (px) a stray scroll has to go before it counts as "next page" rather than a nudge. */
const NUDGE = 40;
/** Quiet time (ms) after the last scroll event before a stray scroll settles on a page. */
const SETTLE_AFTER = 140;
/** Quiet time (ms) between wheel events that ends one wheel gesture, trackpad glide included. */
const GESTURE_GAP = 200;
/** The least time (ms) between two page turns, so one mouse notch that sends a burst turns one page. */
const TURN_GAP = 300;
/** A little slack (in pages) for rounding. */
const EPS = 0.02;

/**
 * For a pinned section that turns pages while the page scrolls: one wheel gesture, one swipe or one
 * arrow key turns exactly one page, however hard the flick, and the rest of that gesture is held
 * back. Past the last page (and above the first) scrolling stays free, so the footer is reachable.
 * Any other scroll that ends between two pages (dragging the scrollbar, a link) glides on to one.
 *
 * `pageSize` is how many pixels of page scroll one page takes.
 */
export function usePaging(ref: RefObject<HTMLElement | null>, pages: number, pageSize: (el: HTMLElement) => number) {
  const size = useRef(pageSize);
  useEffect(() => {
    size.current = pageSize;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || pages < 2) return;
    const reduced = window.matchMedia(REDUCED);
    const last = pages - 1;
    const range = () => {
      const from = el.getBoundingClientRect().top + window.scrollY;
      const s = size.current(el);
      return { from, s, to: from + last * s };
    };
    /** Where the page is now, in pages (fractions between two). */
    const pos = () => {
      const { from, s } = range();
      return (window.scrollY - from) / s;
    };

    let gliding: number | null = null;
    let glideUntil = 0;
    /** The page the last turn went to, while it is still on its way there. */
    let heading = 0;
    let turnedAt = -Infinity;

    const glide = (top: number) => {
      gestureFrom = null;
      if (Math.abs(window.scrollY - top) < 2) return;
      gliding = top;
      glideUntil = performance.now() + 1200;
      window.scrollTo({ top, behavior: reduced.matches ? 'auto' : 'smooth' });
    };
    const toPage = (i: number) => {
      const { from, s } = range();
      heading = clamp(Math.round(i), 0, last);
      turnedAt = performance.now();
      glide(from + heading * s);
    };
    /**
     * The page one step in `dir` from here, or null when that step leaves the section (scroll freely).
     * Mid-turn it counts from the page already on its way, so quick steps don't stall.
     */
    const next = (dir: number) => {
      const p = pos();
      if (p > last + EPS) return dir < 0 ? last : null;
      if (p < -EPS) return dir > 0 ? 0 : null;
      const base = gliding !== null ? heading : dir > 0 ? Math.floor(p + EPS) : Math.ceil(p - EPS);
      const target = base + dir;
      return target < 0 || target > last ? null : target;
    };
    const turn = (dir: number) => {
      if (performance.now() - turnedAt < TURN_GAP) return true;
      const target = next(dir);
      if (target === null) return false;
      toPage(target);
      return true;
    };

    // Stray scrolls (the scrollbar, a link, the footer): settle on the nearest page in their direction.
    let gestureFrom: number | null = null;
    let lastY = window.scrollY;
    let dir = 0;
    let timer = 0;
    let touching = false;
    const settle = () => {
      timer = 0;
      const start = gestureFrom;
      if (touching || start === null) return;
      gestureFrom = null;
      const y = window.scrollY;
      const { from, s, to } = range();
      if (y <= from + 1 || y >= to - 1) return;
      const p = (y - from) / s;
      const nudge = NUDGE / s;
      toPage(Math.abs(y - start) < NUDGE ? (start - from) / s : dir > 0 ? Math.ceil(p - nudge) : Math.floor(p + nudge));
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (gliding !== null && performance.now() > glideUntil) gliding = null;
      if (gliding !== null) {
        if (Math.abs(y - gliding) < 2) gliding = null;
        lastY = y;
        return;
      }
      if (gestureFrom === null) gestureFrom = lastY;
      if (y !== lastY) dir = Math.sign(y - lastY);
      lastY = y;
      clearTimeout(timer);
      timer = window.setTimeout(settle, SETTLE_AFTER);
    };

    // Wheel and trackpad: a gesture turns one page as it starts. A trackpad keeps sending a fading
    // glide after the finger lifts; that is held back, and a new swipe shows as the steps picking up again.
    let lastWheel = -Infinity;
    let lastDir = 0;
    let steps: number[] = [];
    let armed = true;
    /** The fastest step since the last turn. */
    let peak = 0;
    const avg = (a: number[]) => a.reduce((t, v) => t + v, 0) / Math.max(1, a.length);
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.deltaY === 0) return;
      const now = performance.now();
      const dir = Math.sign(e.deltaY);
      if (now - lastWheel > GESTURE_GAP || dir !== lastDir) {
        steps = [];
        armed = true;
        peak = 0;
      }
      lastWheel = now;
      lastDir = dir;
      steps.push(Math.abs(e.deltaY));
      if (steps.length > 12) steps.shift();
      peak = Math.max(peak, Math.abs(e.deltaY));
      const recent = avg(steps.slice(-3));
      const all = avg(steps);
      // Well past its fastest and still slowing: the last gesture is fading, so the next pick-up is a new one.
      if (!armed && steps.length >= 6 && recent < all * 0.8 && recent < peak * 0.5) armed = true;
      const pickingUp = steps.length === 1 || (steps.length >= 4 && recent > all * 1.15);
      const p = pos();
      const inSection = p <= last + EPS && p >= -EPS;
      if (armed && pickingUp && now - turnedAt > TURN_GAP) {
        if (turn(dir)) {
          e.preventDefault();
          armed = false;
          peak = Math.abs(e.deltaY);
        }
        return;
      }
      if (inSection) e.preventDefault();
    };

    // Touch: a swipe inside the section turns one page when the finger lifts; the page doesn't slide.
    let touch: { x: number; y: number; ours: boolean | null } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      gliding = null;
      touching = true;
      touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, ours: null } : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touch) return;
      const dy = e.touches[0].clientY - touch.y;
      const dx = e.touches[0].clientX - touch.x;
      if (touch.ours === null) {
        if (Math.abs(dx) > Math.abs(dy)) {
          touch.ours = false;
          return;
        }
        // Finger up scrolls down. Leaving the section's ends stays free.
        touch.ours = next(dy < 0 ? 1 : -1) !== null || gliding !== null;
        const p = pos();
        if (p < -EPS || p > last + EPS) touch.ours = false;
      }
      if (touch.ours && e.cancelable) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      touching = false;
      const t = touch;
      touch = null;
      if (!t?.ours) {
        clearTimeout(timer);
        timer = window.setTimeout(settle, SETTLE_AFTER);
        return;
      }
      const dy = e.changedTouches[0].clientY - t.y;
      if (Math.abs(dy) >= SWIPE) turn(dy < 0 ? 1 : -1);
    };

    // Keys: arrows, Page Up/Down and space turn one page.
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const down = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey);
      const up = e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey);
      const ours =
        (down || up) &&
        !(e.altKey || e.ctrlKey || e.metaKey) &&
        !t?.closest?.('input, textarea, select, [contenteditable="true"]') &&
        !(e.key === ' ' && t?.closest?.('button, a, summary'));
      if (ours && turn(down ? 1 : -1)) e.preventDefault();
      // Any other key that scrolls (Home, End …) scrolls the browser's way, then settles.
      else gliding = null;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [ref, pages]);
}
