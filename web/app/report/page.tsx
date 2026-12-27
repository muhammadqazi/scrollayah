import type { Metadata } from 'next';

import { ReportForm } from '@/components/forms/report-form';
import { PageShell } from '@/components/prose-page';
import { copy } from '@/lib/copy';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  path: '/report',
  title: copy.report.seoTitle,
  description: copy.report.description,
  alt: copy.meta.ogAlt,
});

export default function Page() {
  return (
    <PageShell path="/report" title={copy.report.title}>
      <p className="mt-5 text-pretty text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">{copy.report.intro}</p>
      <div className="mt-12">
        <ReportForm />
      </div>
    </PageShell>
  );
}
