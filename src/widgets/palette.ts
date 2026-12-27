import { Colors } from '@/constants/theme';

import type { AyahWidgetProps, StreakWidgetProps, WidgetPalettes } from './types';

/** The app's own black and white, for widgets (which can't read the theme themselves). */
export const WIDGET_PALETTE: WidgetPalettes = {
  light: { background: Colors.light.background, text: Colors.light.text, muted: Colors.light.textSecondary },
  dark: { background: Colors.dark.background, text: Colors.dark.text, muted: Colors.dark.textSecondary },
};

/** Shown for the moment between the widget being registered and the app filling it in. */
export const EMPTY_AYAH: AyahWidgetProps = {
  id: 1,
  arabic: '',
  translation: '',
  translationRtl: false,
  reference: '',
  label: '',
  palette: WIDGET_PALETTE,
};

export const EMPTY_STREAK: StreakWidgetProps = {
  streak: 0,
  count: 0,
  goal: 1,
  streakLabel: '',
  todayLabel: '',
  palette: WIDGET_PALETTE,
};
