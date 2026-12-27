import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { reciterName } from '@/audio/reciter-name';
import { stopPlayback } from '@/audio/player';
import { findReciter } from '@/audio/reciters';
import { BrandMark } from '@/components/brand-mark';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { PillButton } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { ARABIC_ONLY, updateSettings, useSetting } from '@/data/settings';
import { translationInfo } from '@/data/translations';
import { useTheme } from '@/hooks/use-theme';
import { ayatCount, t } from '@/i18n';

/** O8 · All set: a summary of the choices, then into the feed. Skip lands here with the defaults. */
export default function ReadyStep() {
  const router = useRouter();
  const colors = useTheme();
  const translation = useSetting('translation');
  const reciter = useSetting('reciter');
  const goal = useSetting('goal');
  const goalTime = useSetting('goalTime');

  const info = translationInfo(translation);
  const rows = [
    {
      label: t('settings.translation'),
      value: translation === ARABIC_ONLY ? t('translation.arabicOnly') : info ? `${info.language} · ${info.name}` : '',
    },
    { label: t('onb.ready.goal'), value: t('onb.ready.goalValue', { goal: ayatCount(goal), time: t(`goalTime.${goalTime}`) }) },
    { label: t('settings.reciter'), value: reciterName(findReciter(reciter)) },
  ];

  const start = () => {
    stopPlayback();
    updateSettings({ onboarded: true });
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <BrandMark fontSize={88} color={colors.text} />
          <ThemedText variant="title" accessibilityRole="header" style={styles.center}>
            {t('onb.ready.title')}
          </ThemedText>
          <ThemedText variant="body" color="textSecondary" style={styles.center}>
            {goal === 1 ? t('onb.ready.body1') : t('onb.ready.body', { n: goal })}
          </ThemedText>
        </View>
        <View style={[styles.summary, { borderColor: colors.border }]}>
          {rows.map((r, i) => (
            <View
              key={r.label}
              style={[styles.row, i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
              <ThemedText variant="body" color="textSecondary" style={{ fontSize: 14 }}>
                {r.label}
              </ThemedText>
              <ThemedText variant="body" style={styles.value} numberOfLines={1}>
                {r.value}
              </ThemedText>
            </View>
          ))}
        </View>
        <View style={[styles.note, { backgroundColor: colors.surface }]}>
          <Icon name="lock" color={colors.text} size={18} />
          <ThemedText variant="caption" color="textSecondary" style={{ flex: 1 }}>
            {t('onb.ready.note')}
          </ThemedText>
        </View>
      </ScrollView>
      <View style={styles.bottom}>
        <PillButton label={t('onb.ready.start')} onPress={start} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, gap: Spacing.lg },
  hero: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 22, paddingVertical: Spacing.lg },
  center: { textAlign: 'center' },
  summary: { borderWidth: 1, borderRadius: 18, paddingHorizontal: Spacing.md, paddingVertical: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.md, paddingVertical: 12 },
  value: { fontSize: 14, flexShrink: 1, textAlign: 'right' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: Spacing.md, borderRadius: 16 },
  bottom: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.md },
});
