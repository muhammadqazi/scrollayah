import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand-mark';
import { OnboardingStep } from '@/components/onboarding-step';
import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { updateSettings, useSetting } from '@/data/settings';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { allowReminders, clockLabel, scheduleReminders } from '@/notifications/reminders';

/** O7 · Reminders: a preview of the two notifications, then the system permission prompt. */
export default function ReminderStep() {
  const router = useRouter();
  const colors = useTheme();
  const goal = useSetting('goal');
  const goalTime = useSetting('goalTime');
  const next = () => router.push('/onboarding/ready');

  const allow = async () => {
    try {
      if (await allowReminders()) {
        updateSettings({ reminders: true });
        await scheduleReminders(goal, goalTime);
      }
    } catch {
      // Reminders are optional; onboarding carries on without them.
    }
    next();
  };

  const notes = [
    { when: t('onb.reminder.now'), body: goal === 1 ? t('reminder.daily1') : t('reminder.daily', { n: goal }) },
    { when: t('onb.reminder.fri'), body: t('reminder.friday') },
  ];

  return (
    <OnboardingStep
      step={5}
      action={t('onb.reminder.allow')}
      onAction={allow}
      secondary={{ label: t('onb.reminder.notNow'), onPress: next }}>
      <View
        style={[styles.preview, { backgroundColor: colors.surface }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        {notes.map((n, i) => (
          <View key={n.when} style={[styles.note, { backgroundColor: colors.background }, i > 0 && { opacity: 0.55 }]}>
            <View style={[styles.icon, { backgroundColor: colors.accent }]}>
              <BrandMark fontSize={18} color={colors.onAccent} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <View style={styles.noteTop}>
                <ThemedText variant="caption" style={{ fontFamily: Fonts.semibold }}>
                  {t('app.name')}
                </ThemedText>
                <ThemedText variant="caption" color="textSecondary">
                  {n.when}
                </ThemedText>
              </View>
              <ThemedText variant="body" style={{ fontSize: 14, lineHeight: 20 }}>
                {n.body}
              </ThemedText>
            </View>
          </View>
        ))}
      </View>
      <View style={{ gap: 8 }}>
        <ThemedText variant="title" accessibilityRole="header">
          {t('onb.reminder.title')}
        </ThemedText>
        <ThemedText variant="body" color="textSecondary">
          {t('onb.reminder.body', { time: `${t(`goalTime.${goalTime}`)} (${clockLabel(goalTime)})` })}
        </ThemedText>
      </View>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  preview: { flexGrow: 1, minHeight: 260, borderRadius: 28, paddingHorizontal: 16, paddingVertical: 24, gap: 12, justifyContent: 'center' },
  note: { borderRadius: 20, padding: 14, flexDirection: 'row', gap: 12 },
  icon: { width: 38, height: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  noteTop: { flexDirection: 'row', justifyContent: 'space-between' },
});
