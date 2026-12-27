'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Counts from 0 up to `to` (1.5 s, easing out), like the gorbital/Rattil CountUp: the first time it
 * scrolls into view, or, given `run`, the first time `run` turns true (a journey stage arriving).
 * The final number is in the page from the start, so readers and search engines see it.
 */
export function CountUp({ to, duration = 1500, run }: { to: number; duration?: number; run?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(to);
  const [go, setGo] = useState(false);
  const done = useRef(false);

  // Without `run`, start once it is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || run !== undefined) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setGo(true);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [run]);

  const start = run ?? go;
  useEffect(() => {
    if (!start || done.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    done.current = true;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setShown(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [start, to, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {shown.toLocaleString('en')}
    </span>
  );
}
