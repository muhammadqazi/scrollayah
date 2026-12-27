import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { OnboardingStep } from '@/components/onboarding-step';
import { QuranText } from '@/components/quran-text';
import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { loadAyah } from '@/data/ayat';
import { useTheme } from '@/hooks/use-theme';
import { t, type MessageKey } from '@/i18n';

const TIPS: [MessageKey, MessageKey][] = [
  ['onb.how.tip1a', 'onb.how.tip1b'],
  ['onb.how.tip2a', 'onb.how.tip2b'],
  ['onb.how.tip3a', 'onb.how.tip3b'],
];

/** O2 · How it works. */
export default function HowScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const colors = useTheme();
  // The card shows the opening words of Al-Fatihah 1:2, taken from the database.
  const words = loadAyah(db, 2, 0, false)?.text.split(' ').slice(0, 2).join(' ') ?? '';
  return (
    <OnboardingStep step={1} action={t('common.continue')} onAction={() => router.push('/onboarding/translation')}>
      <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.cardBack, { backgroundColor: colors.surface, borderColor: colors.border }]} />
        <View style={[styles.card, { backgroundColor: colors.accent }]}>
          <QuranText size={26} style={{ color: colors.onAccent }}>
            {words}
          </QuranText>
          <View style={[styles.line, { width: 90, backgroundColor: colors.textSecondary }]} />
          <View style={[styles.line, { width: 60, backgroundColor: colors.textSecondary }]} />
        </View>
        <Icon name="chevronUp" color={colors.text} size={28} />
      </View>
      <View style={{ gap: 10 }}>
        <ThemedText variant="title" accessibilityRole="header" style={{ lineHeight: 35 }}>
          {t('onb.how.title')}
        </ThemedText>
        <ThemedText variant="body" color="textSecondary">
          {t('onb.how.body')}
        </ThemedText>
      </View>
      <View style={{ gap: 14 }}>
        {TIPS.map(([a, b], i) => (
          <View key={a} style={styles.tip}>
            <View style={[styles.n, { backgroundColor: colors.surface }]}>
              <ThemedText variant="label" style={{ fontSize: 13 }}>
                {i + 1}
              </ThemedText>
            </View>
            <ThemedText variant="body">
              <ThemedText variant="body" style={{ fontFamily: Fonts.semibold }}>
                {t(a)}
              </ThemedText>{' '}
              {t(b)}
            </ThemedText>
          </View>
        ))}
      </View>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  art: { height: 260, alignItems: 'center', justifyContent: 'center' },
  cardBack: { width: 160, height: 40, borderTopLeftRadius: 14, borderTopRightRadius: 14, borderWidth: 1, borderBottomWidth: 0 },
  card: { width: 190, height: 190, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: -8, marginBottom: 14 },
  line: { height: 4, borderRadius: 2 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  n: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
