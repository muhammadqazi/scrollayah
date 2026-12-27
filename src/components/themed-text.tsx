import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isRTL } from '@/i18n';

type Variant = 'body' | 'title' | 'translation' | 'caption' | 'label';

export type ThemedTextProps = TextProps & {
  variant?: Variant;
  color?: ThemeColor;
};

/** Latin-script text in the app's type scale. Arabic Quran text uses `QuranText`. */
export function ThemedText({ style, variant = 'body', color = 'text', ...rest }: ThemedTextProps) {
  const theme = useTheme();
  // Tracking pulls joined Arabic and Urdu letters apart, so it's off in those languages.
  return <Text style={[{ color: theme[color] }, styles[variant], style, isRTL() && styles.untracked]} {...rest} />;
}

const styles = StyleSheet.create({
  body: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22 },
  title: { fontFamily: Fonts.semibold, fontSize: 30, lineHeight: 36, letterSpacing: -0.9 },
  translation: { fontFamily: Fonts.medium, fontSize: 20, lineHeight: 28, letterSpacing: -0.2 },
  caption: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: Fonts.semibold, fontSize: 15, lineHeight: 20, letterSpacing: -0.15 },
  untracked: { letterSpacing: 0 },
});
