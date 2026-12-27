import Link from 'next/link';

import { getCopy } from '@/lib/i18n-server';

export function SiteFooter() {
  const copy = getCopy();
  const links = [
    ['/contact', copy.footer.links.contact],
    ['/report', copy.footer.links.report],
    ['/privacy', copy.footer.links.privacy],
    ['/terms', copy.footer.links.terms],
    [copy.nav.language.href, copy.nav.language.label],
  ] as const;
  return (
    <footer className="border-t border-line px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 text-[13px] leading-relaxed text-ink-2">
        <nav aria-label={copy.footer.label}>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-medium text-ink">
            {links.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  lang={href === copy.nav.language.href ? copy.nav.language.lang : undefined}
                  className="underline-offset-4 hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <p className="max-w-xl">{copy.footer.sources}</p>
          <p className="shrink-0">{copy.footer.rights(new Date().getFullYear())}</p>
        </div>
      </div>
    </footer>
  );
}
