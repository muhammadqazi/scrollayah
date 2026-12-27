import type { Reciter } from '@/audio/reciters';
import { isRTL } from '@/i18n';

// Kept apart from reciters.ts, which settings imports: importing the i18n module there would make a cycle.

/** The reciter's name as the app's language writes it: Arabic script in Arabic and Urdu, the transliteration otherwise. */
export const reciterName = (r: Pick<Reciter, 'name' | 'arabic'>) => (isRTL() ? r.arabic : r.name);

/** The badge in the reciter list: two Latin initials ("MA"), or the first letter of the Arabic name in Arabic and Urdu. */
export function reciterBadge(r: Pick<Reciter, 'name' | 'arabic'>, initials: (name: string) => string): string {
  return isRTL() ? (r.arabic.trim()[0] ?? '') : initials(r.name);
}
