import type { Metadata } from 'next';

import { HomePage } from '@/components/home-page';
import { HOME_LANGUAGES } from '@/lib/i18n';
import { setLang } from '@/lib/i18n-server';

export const metadata: Metadata = { alternates: { canonical: '/', languages: HOME_LANGUAGES } };

export default function Page() {
  setLang('en');
  return <HomePage />;
}
