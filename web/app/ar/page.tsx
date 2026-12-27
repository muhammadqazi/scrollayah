import type { Metadata } from 'next';

import { HomePage } from '@/components/home-page';
import { copyAr } from '@/lib/copy-ar';
import { HOME_LANGUAGES } from '@/lib/i18n';
import { setLang } from '@/lib/i18n-server';
import { SHARE_IMAGE } from '@/lib/site';

// The site's share picture (the آية mark and the name). This page sets its own openGraph, which would otherwise drop it.
const image = { ...SHARE_IMAGE, alt: copyAr.meta.ogAlt };

/** The home page in Arabic. */
export const metadata: Metadata = {
  title: copyAr.meta.title,
  description: copyAr.meta.description,
  alternates: { canonical: '/ar', languages: HOME_LANGUAGES },
  openGraph: {
    title: copyAr.meta.title,
    description: copyAr.meta.description,
    url: '/ar',
    locale: 'ar_SA',
    alternateLocale: ['en_US'],
    siteName: 'Scroll Ayah',
    type: 'website',
    images: [image],
  },
  twitter: { card: 'summary_large_image', title: copyAr.meta.title, description: copyAr.meta.description, images: [image] },
};

export default function Page() {
  setLang('ar');
  return <HomePage />;
}
