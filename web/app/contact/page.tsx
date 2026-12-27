import type { Metadata } from 'next';

import { ContactForm } from '@/components/forms/contact-form';
import { PageShell } from '@/components/prose-page';
import { copy } from '@/lib/copy';
import { pageMeta, SITE } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  path: '/contact',
  title: copy.contact.seoTitle,
  description: copy.contact.description,
  alt: copy.meta.ogAlt,
});

export default function Page() {
  return (
    <PageShell path="/contact" title={copy.contact.title}>
      <p className="mt-5 text-pretty text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">{copy.contact.intro}</p>
      <p className="mt-3 text-[15px] text-ink-2">
        {copy.contact.direct}{' '}
        <a href={`mailto:${SITE.email}`} className="font-medium text-ink underline underline-offset-4">
          {SITE.email}
        </a>
      </p>
      <div className="mt-12">
        <ContactForm />
      </div>
    </PageShell>
  );
}
