'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

import { useCopy, useDir, useLang } from '@/components/lang-provider';
import { RecitationCard } from '@/components/recitation-toggle';
import { GLASS } from '@/lib/glass';
import { autoStart } from '@/lib/recitation';

const noop = () => () => {};
/** True once the page runs in the browser (the drawer lives in <body>, outside the header's blur). */
const useClient = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

/**
 * The menu button and the drawer it opens from the right: the site's sections, then the
 * background recitation. Off the home page, its section links lead back to the home page.
 */
export function MenuDrawer({ home = false }: { home?: boolean }) {
  const copy = useCopy();
  const lang = useLang();
  const dir = useDir();
  const [open, setOpen] = useState(false);
  const client = useClient();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  /** Lets the page scroll again; run as the drawer closes, before a section link turns the journey. */
  const unlock = useRef(() => {});
  const href = (to: string) => (to.startsWith('#') && !home ? `/${to}` : to);

  useEffect(autoStart, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const opener = button.current;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    const release = () => {
      root.style.overflow = overflow;
    };
    unlock.current = release;
    panel.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setOpen(false);
      if (e.key !== 'Tab' || !panel.current) return;
      // Keep Tab inside the drawer while it's open.
      const items = [...panel.current.querySelectorAll<HTMLElement>('a[href], button')];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      release();
      document.removeEventListener('keydown', onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  const close = () => {
    unlock.current();
    setOpen(false);
  };

  const drawer = (
    <div lang={lang} dir={dir} className={`fixed inset-0 z-[100] ${open ? '' : 'pointer-events-none'}`} inert={!open}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={copy.nav.closeMenu}
        onClick={close}
        className={`absolute inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={copy.nav.menu}
        className={`absolute inset-y-2 end-2 flex w-[min(380px,calc(100vw-16px))] flex-col rounded-[28px] border border-ink/10 bg-bg/75 p-5 text-ink shadow-2xl backdrop-blur-2xl transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] sm:inset-y-3 sm:end-3 sm:p-6 ${open ? 'translate-x-0' : 'translate-x-[calc(100%+24px)] rtl:-translate-x-[calc(100%+24px)]'}`}>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-2">{copy.nav.menu}</p>
          <button
            type="button"
            onClick={close}
            aria-label={copy.nav.closeMenu}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/10 ${GLASS}`}>
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              aria-hidden
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <nav aria-label={copy.hero.sections} className="mt-8">
          <ul>
            {copy.nav.links.map((l, i) => (
              <li key={l.href} className="border-b border-ink/10 last:border-0">
                <Link href={href(l.href)} onClick={close} className="group flex items-baseline gap-4 py-3.5">
                  <span className="text-[11px] tabular-nums text-ink-2">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[clamp(26px,7vw,32px)] font-light leading-none tracking-[-0.03em] transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                    {l.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <a
            href={copy.nav.language.href}
            lang={copy.nav.language.lang}
            className={`mt-5 inline-flex rounded-full px-4 py-2 text-[14px] font-medium transition-colors hover:bg-ink/10 ${GLASS}`}>
            {copy.nav.language.label}
          </a>
        </nav>

        <div className="mt-auto space-y-3 pt-8">
          <RecitationCard />
          <Link
            href={href('#download')}
            onClick={close}
            className="block rounded-full bg-accent px-6 py-3.5 text-center text-[15px] font-semibold text-on-accent">
            {copy.nav.download}
          </Link>
        </div>
      </aside>
    </div>
  );

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={copy.nav.openMenu}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/10 ${GLASS}`}>
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M4 9h16M8 15h12" />
        </svg>
      </button>
      {client && createPortal(drawer, document.body)}
    </>
  );
}
