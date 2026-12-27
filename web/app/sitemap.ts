import type { MetadataRoute } from 'next';

import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

/** Every page of the site. Add new pages here. */
const PAGES: { path: string; priority: number }[] = [
  { path: '', priority: 1 },
  { path: '/ar', priority: 0.9 },
  { path: '/privacy', priority: 0.3 },
  { path: '/terms', priority: 0.3 },
  { path: '/contact', priority: 0.4 },
  { path: '/report', priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  // The home page in each language names the other (hreflang).
  const homes = { languages: { en: SITE.url, ar: `${SITE.url}/ar`, 'x-default': SITE.url } };
  // The site is rebuilt for every change, so the build time is when its pages last changed.
  const lastModified = new Date();
  return PAGES.map(({ path, priority }) => ({
    url: `${SITE.url}${path}`,
    lastModified,
    changeFrequency: 'monthly',
    priority,
    ...(path === '' || path === '/ar' ? { alternates: homes } : {}),
  }));
}
