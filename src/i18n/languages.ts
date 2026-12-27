/** The app's languages: the same eleven as Rattil Quran and its website. */
export const LANGUAGES = ['en', 'ar', 'ur', 'fr', 'es', 'de', 'ru', 'id', 'tr', 'bn', 'ms'] as const;
export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_INFO: Record<
  Language,
  {
    /** In its own script, for the picker. */
    name: string;
    /** In English, as a hint under the name. */
    english: string;
    rtl: boolean;
    /** BCP 47 tag for numbers and times. */
    tag: string;
    /** The Quran translation to switch to when this language is chosen (null: Arabic needs none). */
    translation: number | null;
  }
> = {
  // 19 is Pickthall, the translation bundled with the app.
  en: { name: 'English', english: 'English', rtl: false, tag: 'en', translation: 19 },
  ar: { name: 'العربية', english: 'Arabic', rtl: true, tag: 'ar', translation: null },
  ur: { name: 'اردو', english: 'Urdu', rtl: true, tag: 'ur', translation: 54 },
  fr: { name: 'Français', english: 'French', rtl: false, tag: 'fr', translation: 31 },
  es: { name: 'Español', english: 'Spanish', rtl: false, tag: 'es', translation: 83 },
  de: { name: 'Deutsch', english: 'German', rtl: false, tag: 'de', translation: 27 },
  ru: { name: 'Русский', english: 'Russian', rtl: false, tag: 'ru', translation: 45 },
  id: { name: 'Bahasa Indonesia', english: 'Indonesian', rtl: false, tag: 'id', translation: 33 },
  tr: { name: 'Türkçe', english: 'Turkish', rtl: false, tag: 'tr', translation: 77 },
  bn: { name: 'বাংলা', english: 'Bengali', rtl: false, tag: 'bn', translation: 161 },
  ms: { name: 'Bahasa Melayu', english: 'Malay', rtl: false, tag: 'ms', translation: 39 },
};

export const isLanguage = (v: unknown): v is Language =>
  typeof v === 'string' && (LANGUAGES as readonly string[]).includes(v);
