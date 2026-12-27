import { cache } from 'react';

import { COPY, type Lang } from '@/lib/i18n';

/**
 * The language of the page being rendered, for server components. A page sets it first
 * (setLang), and every server component below it reads the matching text (getCopy).
 * Browser components read it from <LangProvider> instead (components/lang-provider.tsx).
 */
const current = cache(() => ({ lang: 'en' as Lang }));

export function setLang(lang: Lang) {
  current().lang = lang;
}

export const getLang = (): Lang => current().lang;
export const getCopy = () => COPY[getLang()];
