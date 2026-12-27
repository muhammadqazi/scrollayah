import { getLocales } from 'expo-localization';

import { settings } from '@/data/settings';

import { DICTIONARIES } from './dictionaries';
import { en, type MessageKey } from './en';
import { isLanguage, LANGUAGE_INFO, LANGUAGES, type Language } from './languages';

export { LANGUAGE_INFO, LANGUAGES, type Language, type MessageKey };

/**
 * Every visible string goes through `t()`. The app speaks the language chosen in Settings, or the
 * phone's when it's one of the eleven (English otherwise). Changing it remounts the screens (see
 * the root layout), so `t()` can be a plain function and components pick up the new words.
 */

/** The phone's first language the app speaks. Read once: phones restart apps on a language change. */
const phoneLanguage: Language = (() => {
  for (const l of getLocales()) {
    const code = l.languageCode?.toLowerCase();
    if (code === 'in') return 'id'; // Older Android reports Indonesian as "in".
    if (isLanguage(code)) return code;
  }
  return 'en';
})();

export const languageOf = (choice: Language | 'system'): Language => (choice === 'system' ? phoneLanguage : choice);

/** The language the app speaks now. */
export const appLanguage = (): Language => languageOf(settings.get().language);

/** For the root layout: the language, re-rendering when it changes. */
export const useAppLanguage = () => settings.useValue((s) => languageOf(s.language));

export const isRTL = () => LANGUAGE_INFO[appLanguage()].rtl;

/** A number written the way the app's language groups it (6,236 / 6 236 / 6.236). */
export const formatNumber = (n: number) => n.toLocaleString(LANGUAGE_INFO[appLanguage()].tag);

export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  const text = DICTIONARIES[appLanguage()][key] ?? en[key];
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => {
    if (!(name in vars)) return match;
    const value = vars[name];
    return typeof value === 'number' ? formatNumber(value) : value;
  });
}

/** "1 ayah" / "3 ayat". Arabic also has a dual (آيتان) and uses its plural noun only from 3 to 10 (7 آيات, 11 آية). */
export function ayatCount(n: number): string {
  if (n === 1) return t('common.ayahCount1');
  if (n === 2) return t('common.ayahCount2');
  return n % 100 >= 3 && n % 100 <= 10 ? t('common.ayahCountFew', { n }) : t('common.ayahCount', { n });
}

/** A rough length of time from days: "12 days", "20 months", "5½ years". */
export function roughDuration(days: number): string {
  if (days <= 1) return t('common.days1');
  if (days < 60) return t('common.days', { n: days });
  const months = days / 30.44;
  if (months < 24) return t('common.months', { n: Math.round(months) });
  const halves = Math.round((days / 365.25) * 2) / 2;
  const whole = formatNumber(Math.floor(halves));
  return t('common.years', { n: Number.isInteger(halves) ? whole : `${whole}½` });
}
