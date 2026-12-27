import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { stopPlayback } from '@/audio/player';
import { GoalGrid, GoalTimeChips, LanguageList, ReciterList, TranslationList } from '@/components/pickers';
import { ThemedText } from '@/components/themed-text';
import { Header, IconButton, Toggle } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { ARABIC_SIZES, THEMES, updateSettings, useSetting } from '@/data/settings';
import { useTheme } from '@/hooks/use-theme';
import { t, type MessageKey } from '@/i18n';
import { allowReminders, cancelReminders, scheduleReminders } from '@/notifications/reminders';

const TITLES: Record<string, MessageKey> = {
  language: 'settings.language',
  translation: 'settings.translation',
  reciter: 'settings.reciter',
  arabicSize: 'settings.arabicSize',
  theme: 'settings.theme',
  goal: 'settings.goal',
  reminder: 'settings.reminder',
};

/** One setting with several choices (opened from Settings). */
export default function ChooseSetting() {
  const { field } = useLocalSearchParams<{ field: string }>();
  const router = useRouter();
  const colors = useTheme();
  const arabicSize = useSetting('arabicSize');
  const theme = useSetting('theme');
  useEffect(() => () => stopPlayback(), []);
  const title = TITLES[field] ? t(TITLES[field]) : '';

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Header left={<IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />} title={title} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {field === 'language' && (
          <>
            <LanguageList />
            <ThemedText variant="caption" color="textSecondary" style={{ paddingHorizontal: 4 }}>
              {t('settings.languageNote')}
            </ThemedText>
          </>
        )}
        {field === 'translation' && <TranslationList />}
        {field === 'reciter' && <ReciterList />}
        {field === 'arabicSize' && (
          <Options
            values={ARABIC_SIZES}
            current={arabicSize}
            label={(v) => t(`settings.size.${v}`)}
            onPick={(v) => updateSettings({ arabicSize: v })}
          />
        )}
        {field === 'theme' && (
          <Options values={THEMES} current={theme} label={(v) => t(`settings.theme.${v}`)} onPick={(v) => updateSettings({ theme: v })} />
        )}
        {field === 'goal' && <GoalGrid />}
        {field === 'reminder' && <ReminderSetting />}
      </ScrollView>
    </SafeAreaView>
  );
}

function Options<T extends string>({
  values,
  current,
  label,
  onPick,
}: {
  values: readonly T[];
  current: T;
  label: (v: T) => string;
  onPick: (v: T) => void;
}) {
  const colors = useTheme();
  const router = useRouter();
  return (
    <View style={[styles.box, { borderColor: colors.border }]}>
      {values.map((v, i) => (
        <Pressable
          key={v}
          accessibilityRole="radio"
          accessibilityState={{ checked: v === current }}
          onPress={() => {
            onPick(v);
            router.back();
          }}
          style={[styles.option, i < values.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
          <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
            {label(v)}
          </ThemedText>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: v === current ? 7 : 1.5, borderColor: v === current ? colors.text : colors.border }} />
        </Pressable>
      ))}
    </View>
  );
}

function ReminderSetting() {
  const on = useSetting('reminders');
  const goal = useSetting('goal');
  const time = useSetting('goalTime');

  useEffect(() => {
    if (on) scheduleReminders(goal, time).catch(() => {});
  }, [on, goal, time]);

  const toggle = async (value: boolean) => {
    if (!value) {
      updateSettings({ reminders: false });
      cancelReminders().catch(() => {});
      return;
    }
    if (await allowReminders()) updateSettings({ reminders: true });
    else Alert.alert(t('settings.notificationsDenied'));
  };

  return (
    <View style={{ gap: Spacing.lg }}>
      <View style={styles.toggleRow}>
        <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
          {t('settings.reminder')}
        </ThemedText>
        <Toggle value={on} onChange={toggle} label={t('settings.reminder')} />
      </View>
      <View style={{ gap: 10, opacity: on ? 1 : 0.5 }}>
        <ThemedText variant="caption" color="textSecondary">
          {t('onb.goal.when')}
        </ThemedText>
        <GoalTimeChips />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 10 },
  content: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.xl, gap: Spacing.lg },
  box: { borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
  option: { height: 56, paddingHorizontal: Spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
