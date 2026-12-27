/**
 * Fitting one ayah on one screen. A page starts at a size picked from the length of the Arabic,
 * steps down while the text overflows, and only when the smallest size still overflows does it
 * shorten the text and offer "Read the full ayah". Quran text is never cut off without that link.
 * Pure functions, unit-tested with `npm test`.
 */

/** Arabic and translation font sizes, largest first. The first matches the design (42 / 20). */
export const FIT_STEPS: readonly { arabic: number; translation: number }[] = [
  { arabic: 42, translation: 20 },
  { arabic: 36, translation: 20 },
  { arabic: 31, translation: 19 },
  { arabic: 27, translation: 18 },
  { arabic: 24, translation: 17 },
  { arabic: 21, translation: 16 },
  { arabic: 19, translation: 15 },
];

export const ARABIC_LINE_HEIGHT = 1.75;
export const TRANSLATION_LINE_HEIGHT = 1.4;

/** First size to try, so most pages fit on the first layout pass (cut-offs from the content's lengths). */
export function startStep(arabicLength: number): number {
  if (arabicLength <= 60) return 0;
  if (arabicLength <= 120) return 1;
  if (arabicLength <= 200) return 2;
  if (arabicLength <= 300) return 3;
  if (arabicLength <= 450) return 4;
  return 5;
}

export const lastStep = () => FIT_STEPS.length - 1;

/**
 * Line limits for a page that doesn't fit even at the smallest size. The Arabic gets about
 * two thirds of the room; the translation gets what is left after `reserved` points (reference,
 * gaps and the "Read the full ayah" button), and always at least two lines.
 */
export function clampLines(available: number, reserved: number, step = lastStep()) {
  const { arabic, translation } = FIT_STEPS[step];
  const room = Math.max(0, available - reserved);
  const arabicLine = arabic * ARABIC_LINE_HEIGHT;
  const translationLine = translation * TRANSLATION_LINE_HEIGHT;
  const arabicLines = Math.max(2, Math.floor((room * 0.66) / arabicLine));
  const translationLines = Math.max(2, Math.floor((room - arabicLines * arabicLine) / translationLine));
  return { arabicLines, translationLines };
}
