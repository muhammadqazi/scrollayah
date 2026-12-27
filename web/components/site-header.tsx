import Link from 'next/link';

import { HeaderReveal } from '@/components/header-reveal';
import { Logo } from '@/components/logo';
import { MenuDrawer } from '@/components/menu-drawer';
import { ThemeToggle } from '@/components/theme-toggle';
import { getCopy } from '@/lib/i18n-server';

const BAR = 'fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-3 sm:pt-3';

/**
 * The bar across the top of every page: a floating strip of dark glass, like the hero's own nav.
 * Its sections are in the menu drawer. On the home page it only slides in once the hero has scrolled away.
 */
export function SiteHeader({ home = false }: { home?: boolean }) {
  const copy = getCopy();
  const href = (to: string) => (to.startsWith('#') && !home ? `/${to}` : to);
  const inner = (
    <div className="relative mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-full border border-ink/10 bg-bg/60 ps-4 pe-2 text-ink backdrop-blur-xl sm:ps-5">
      <Link href={home ? '#top' : '/'} aria-label={copy.nav.home} className="flex items-center">
        <Logo className="h-7" />
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link href={href('#download')} className="whitespace-nowrap rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-on-accent">
          {copy.nav.download}
        </Link>
        <MenuDrawer home={home} />
      </div>
    </div>
  );
  return home ? (
    <HeaderReveal after="top" className={BAR}>
      {inner}
    </HeaderReveal>
  ) : (
    <header className={BAR}>{inner}</header>
  );
}
