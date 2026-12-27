import type { Metadata } from 'next';

import { ProsePage } from '@/components/prose-page';
import { copy } from '@/lib/copy';
import { pageMeta } from '@/lib/site';

const page = copy.privacy;

export const metadata: Metadata = pageMeta({
  path: '/privacy',
  title: page.seoTitle,
  description: page.description,
  alt: copy.meta.ogAlt,
});

export default function Page() {
  return <ProsePage path="/privacy" title={page.title} updated={page.updated} sections={page.sections} />;
}
