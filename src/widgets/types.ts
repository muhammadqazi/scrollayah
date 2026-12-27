/**
 * Props for the home screen widgets. A widget runs in its own small runtime with no access to the
 * app, so everything it shows (words already translated, colours from the theme) comes in here.
 */
export type WidgetPalette = { background: string; text: string; muted: string };
export type WidgetPalettes = { light: WidgetPalette; dark: WidgetPalette };

export type AyahWidgetProps = {
  /** Verse id, for opening the ayah when tapped. */
  id: number;
  arabic: string;
  /** Empty when the reader chose Arabic only. */
  translation: string;
  /** The translation reads right to left (Urdu). */
  translationRtl: boolean;
  /** "Ar-Ra'd 13:28" */
  reference: string;
  /** "Today's ayah" in the app's language. */
  label: string;
  palette: WidgetPalettes;
};

export type StreakWidgetProps = {
  streak: number;
  count: number;
  goal: number;
  /** "day streak" */
  streakLabel: string;
  /** "2 of 3 today" */
  todayLabel: string;
  palette: WidgetPalettes;
};
