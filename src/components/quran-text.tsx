import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isRTL } from '@/i18n';

export type QuranTextProps = TextProps & {
  size?: number;
  color?: ThemeColor;
};

/** Arabic Quran text: Amiri Quran, right-to-left, generous line height for the marks. */
export function QuranText({ style, size = 42, color = 'text', ...rest }: QuranTextProps) {
  const theme = useTheme();
  // A right-to-left layout mirrors textAlign left/right; Arabic stays on the right either way.
  const align = StyleSheet.flatten(style)?.textAlign;
  const mirrored =
    isRTL() && (align === 'right' || align === 'left')
      ? ({ textAlign: align === 'right' ? 'left' : 'right' } as const)
      : null;
  return (
    <Text
      accessibilityLanguage="ar"
      style={[styles.base, { color: theme[color], fontSize: size, lineHeight: size * 1.75 }, style, mirrored]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { fontFamily: Fonts.quran, writingDirection: 'rtl', textAlign: 'center' },
});
