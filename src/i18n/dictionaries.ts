import { ar } from './ar';
import { bn } from './bn';
import { de } from './de';
import { en, type Messages } from './en';
import { es } from './es';
import { fr } from './fr';
import { id } from './id';
import type { Language } from './languages';
import { ms } from './ms';
import { ru } from './ru';
import { tr } from './tr';
import { ur } from './ur';

/** Each language's words (src/i18n/<code>.ts), all typed against the English keys. */
export const DICTIONARIES: Record<Language, Messages> = { en, ar, ur, fr, es, de, ru, id, tr, bn, ms };
