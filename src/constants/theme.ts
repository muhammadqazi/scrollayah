/**
 * Design tokens for Scroll Ayah. Colours and type come from the design canvas
 * (black and white, Manrope for text, Amiri Quran for Arabic). Screens read these
 * through `useTheme()` and never hard-code colours.
 */

export const Colors = {
  light: {
    background: '#FFFFFF',
    text: '#000000',
    /** Secondary text: 5.3:1 on white. */
    textSecondary: '#6B6B6B',
    border: '#E5E5E5',
    divider: '#EEEEEE',
    surface: '#F5F5F5',
    /** Filled buttons (play, primary actions). */
    accent: '#000000',
    onAccent: '#FFFFFF',
  },
  dark: {
    background: '#000000',
    text: '#FFFFFF',
    /** Secondary text: 7.4:1 on black. */
    textSecondary: '#9A9A9A',
    border: '#2A2A2A',
    divider: '#1C1C1C',
    surface: '#141414',
    accent: '#FFFFFF',
    onAccent: '#000000',
  },
} as const;

export type ThemeColors = { [K in keyof typeof Colors.light]: string };
export type ThemeColor = keyof ThemeColors;

/**
 * Backgrounds for shared images and videos. Each is black or white in character (`tone`), so the
 * text on it is always pure white or pure black. `linear` runs top to bottom; `glow` is a soft light
 * from the top edge; `pattern` is how strongly the star lattice is drawn (it fades out behind the text).
 */
export const CardBackgrounds = [
  { id: 'black', tone: 'dark', base: '#000000' },
  { id: 'graphite', tone: 'dark', base: '#050505', linear: ['#2E2E2E', '#050505'] },
  { id: 'moonlight', tone: 'dark', base: '#000000', glow: '#4A4A4A' },
  { id: 'patternDark', tone: 'dark', base: '#000000', pattern: 0.16 },
  { id: 'white', tone: 'light', base: '#FFFFFF' },
  { id: 'paper', tone: 'light', base: '#F2EFE7' },
  { id: 'mist', tone: 'light', base: '#D9D9D9', linear: ['#FFFFFF', '#D9D9D9'] },
  { id: 'patternLight', tone: 'light', base: '#FFFFFF', pattern: 0.12 },
] as const satisfies readonly {
  id: string;
  tone: 'dark' | 'light';
  base: string;
  linear?: readonly [string, string];
  glow?: string;
  pattern?: number;
}[];

export type CardBackgroundId = (typeof CardBackgrounds)[number]['id'];
export type CardBackground = {
  id: CardBackgroundId;
  tone: 'dark' | 'light';
  base: string;
  linear?: readonly [string, string];
  glow?: string;
  pattern?: number;
};

export const cardBackground = (id: CardBackgroundId): CardBackground =>
  CardBackgrounds.find((b) => b.id === id) ?? CardBackgrounds[0];

/** Edge of the small background swatches on the share screen, so white ones show on a light page. */
export const SwatchEdge = '#CFCFCF';

/** The splash is always black with a white mark, whatever the phone's theme. */
export const SplashColors = {
  background: '#000000',
  mark: '#FFFFFF',
  caption: '#8A8A8A',
} as const;

/**
 * Font family names as registered by `useFonts` in the root layout.
 * One family per weight: Android ignores `fontWeight` on custom fonts.
 */
export const Fonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  quran: 'AmiriQuran_400Regular',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 64,
} as const;

export const Radius = {
  sm: 12,
  md: 16,
  lg: 20,
  pill: 999,
} as const;

/** Smallest touch target on either platform. */
export const MinTouch = 44;
