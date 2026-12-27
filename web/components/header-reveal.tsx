'use client';

import { useEffect, useState, type ReactNode } from 'react';

/**
 * The site bar on the home page: hidden while the hero (which has its own) is on screen,
 * sliding in once the hero has scrolled away.
 */
export function HeaderReveal({ after, className, children }: { after: string; className: string; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = document.getElementById(after);
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [after]);
  return (
    <header
      inert={!shown}
      data-shown={shown}
      className={`${className} -translate-y-full opacity-0 transition duration-300 data-[shown=true]:translate-y-0 data-[shown=true]:opacity-100`}>
      {children}
    </header>
  );
}
