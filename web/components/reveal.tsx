'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/** Rises in once, the first time it scrolls into view (styles: .reveal in globals.css). */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = 'div',
}: {
  children?: ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'li' | 'p' | 'h2' | 'h3';
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.in = 'true';
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as never} className={`reveal ${className ?? ''}`} style={{ '--delay': `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  );
}
