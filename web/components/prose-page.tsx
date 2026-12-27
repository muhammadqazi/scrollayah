import { JsonLd } from '@/components/json-ld';
import { Scene, VIEWS } from '@/components/scene';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { SITE } from '@/lib/site';

/** Turns {email} in a paragraph into a mailto link. */
function Paragraph({ text }: { text: string }) {
  const parts = text.split('{email}');
  return (
    <p>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <a href={`mailto:${SITE.email}`} className="font-medium text-ink underline underline-offset-4">
              {SITE.email}
            </a>
          )}
        </span>
      ))}
    </p>
  );
}

type Section = { readonly heading: string; readonly body: readonly string[] };

/** A page of reading: the legal pages, and the intro of the form pages. */
export function PageShell({ path, title, lead, children }: { path: string; title: string; lead?: string; children: React.ReactNode }) {
  // For search engines: where this page sits on the site (Home › page).
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE.name, item: SITE.url },
      { '@type': 'ListItem', position: 2, name: title, item: `${SITE.url}${path}` },
    ],
  };
  return (
    <>
      <JsonLd data={crumbs} />
      <SiteHeader />
      <main className="px-2 pb-24 pt-2 sm:px-3 sm:pt-3">
        {/* The title sits over the night sea, like the home page's scenes. */}
        <Scene {...VIEWS.sea} className="flex min-h-[44svh] items-end px-5 pb-10 pt-28 sm:min-h-[52svh] sm:px-10 sm:pb-14">
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-bg/80 to-transparent" />
          <div className="relative mx-auto w-full max-w-2xl">
            <h1 className="fade-up text-balance text-[clamp(40px,7vw,84px)] font-light leading-[1.0] tracking-[-0.05em]">{title}</h1>
            {lead && (
              <p className="fade-up mt-4 text-[14px] text-ink-2" style={{ '--delay': '0.15s' } as React.CSSProperties}>
                {lead}
              </p>
            )}
          </div>
        </Scene>
        <div className="mx-auto max-w-2xl px-3 pt-8">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}

export function ProsePage({ path, title, updated, sections }: { path: string; title: string; updated: string; sections: readonly Section[] }) {
  return (
    <PageShell path={path} title={title} lead={updated}>
      <div className="mt-12 flex flex-col gap-10 text-[16px] leading-[1.7] text-ink-2 sm:text-[17px]">
        {sections.map((s) => (
          <section key={s.heading} className="flex flex-col gap-3">
            <h2 className="text-[22px] font-normal tracking-[-0.02em] text-ink sm:text-[26px]">{s.heading}</h2>
            {s.body.map((p) => (
              <Paragraph key={p} text={p} />
            ))}
          </section>
        ))}
      </div>
    </PageShell>
  );
}
