import { Text, View, type TextProps } from 'react-native';

import { QuranText } from '@/components/quran-text';
import { useTheme } from '@/hooks/use-theme';
import { isWord } from '@/memorize/schedule';

type Props = Omit<TextProps, 'children'> & {
  text: string;
  size: number;
  /** While reciting: the 1-based word being recited; the others are dimmed. */
  activeWord?: number | null;
  /** Token indexes to hide (Memorize review), drawn as blank boxes of similar width. */
  hidden?: ReadonlySet<number>;
  align?: 'center' | 'right';
  /** Colours for the lit and dimmed words when the text isn't on the app's background (share card). */
  colors?: { lit: string; dim: string };
};

/**
 * Arabic Quran text that can highlight the recited word or hide words. Words are the
 * space-separated tokens holding letters; pause marks stand alone and follow the word before.
 * The text itself is never changed, only coloured.
 */
export function AyahText({ text, size, activeWord = null, hidden, align = 'center', colors: own, style, ...rest }: Props) {
  const colors = useTheme();
  const lit = own?.lit ?? colors.text;
  const dim = own?.dim ?? colors.textSecondary;
  const reciting = activeWord != null;
  if (!reciting && !hidden?.size) {
    return (
      <QuranText size={size} style={[{ textAlign: align }, own && { color: lit }, style]} {...rest}>
        {text}
      </QuranText>
    );
  }
  const tokens = text.split(' ');
  let position = 0;
  return (
    <QuranText size={size} style={[{ textAlign: align }, style]} {...rest}>
      {tokens.map((token, i) => {
        if (isWord(token)) position++;
        const space = i < tokens.length - 1 ? ' ' : '';
        if (hidden?.has(i)) {
          // A rounded box roughly the width of the word, as in the design.
          return (
            <Text key={i}>
              <View
                style={{
                  width: hiddenWidth(token, size),
                  height: size * 0.9,
                  borderRadius: 10,
                  backgroundColor: colors.border,
                }}
              />
              {space}
            </Text>
          );
        }
        const on = !reciting || position === activeWord;
        return (
          <Text key={i} style={{ color: on ? lit : dim }}>
            {token}
            {space}
          </Text>
        );
      })}
    </QuranText>
  );
}

/** Harakat and Quranic marks take no width of their own. */
const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

/** Rough width of a word in Amiri Quran at this size, for its hidden-word box. */
const hiddenWidth = (token: string, size: number) => Math.max(size * 0.8, token.replace(MARKS, '').length * size * 0.42);
