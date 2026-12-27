// Arabic search normalisation, the same rules as Rattil Quran (which built the text_search column).
// Drops diacritics, Quranic marks and tatweel, and folds letter variants people type
// interchangeably (alef forms, alef maqsura/ya, ta marbuta/ha, hamza seats).
export function normalizeArabic(text: string) {
  return text
    .normalize('NFC')
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
    .replace(/[آأإٱٲٳ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^ء-ي\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const hasArabic = (text: string) => /[؀-ۿ]/.test(text);
