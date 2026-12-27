import { copy, type Copy } from '@/lib/copy';
import { copyAr } from '@/lib/copy-ar';

/** The home page's languages: English at /, Arabic at /ar. The other pages are English. */
export type Lang = 'en' | 'ar';

export const COPY: Record<Lang, Copy> = { en: copy, ar: copyAr };
export const HOME: Record<Lang, string> = { en: '/', ar: '/ar' };
export const DIR: Record<Lang, 'ltr' | 'rtl'> = { en: 'ltr', ar: 'rtl' };

/** For search engines: the same home page in each language (hreflang). */
export const HOME_LANGUAGES = { en: HOME.en, ar: HOME.ar, 'x-default': HOME.en };
