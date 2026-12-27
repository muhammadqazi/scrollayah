import Constants from 'expo-constants';
import { useRouter, type Href } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { reciterName } from '@/audio/reciter-name';
import { findReciter } from '@/audio/reciters';
import { ThemedText } from '@/components/themed-text';
import { Header, IconButton, Toggle } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { ARABIC_ONLY, updateSettings, useSetting } from '@/data/settings';
import { downloadTranslation, translationInfo, TRANSLITERATION } from '@/data/translations';
import { useTheme } from '@/hooks/use-theme';
import { ayatCount, LANGUAGE_INFO, languageOf, t } from '@/i18n';
import { clockLabel } from '@/notifications/reminders';

type Row =
  | { label: string; value: string; href?: Href }
  | { label: string; on: boolean; onChange: (v: boolean) => void };

/** L7 · Settings. Everything is stored on this phone. */
export default function SettingsScreen() {
  const router = useRouter();
  const colors = useTheme();
  const language = useSetting('language');
  const translation = useSetting('translation');
  const transliteration = useSetting('transliteration');
  const arabicSize = useSetting('arabicSize');
  const theme = useSetting('theme');
  const reciter = useSetting('reciter');
  const autoplay = useSetting('autoplay');
  const goal = useSetting('goal');
  const endAtGoal = useSetting('endAtGoal');
  const reminders = useSetting('reminders');
  const goalTime = useSetting('goalTime');

  const translationLabel =
    translation === ARABIC_ONLY ? t('translation.arabicOnly') : (translationInfo(translation)?.name ?? '');

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: t('settings.reading'),
      rows: [
        { label: t('settings.language'), value: LANGUAGE_INFO[languageOf(language)].name, href: '/settings/language' },
        { label: t('settings.translation'), value: translationLabel, href: '/settings/translation' },
        {
          label: t('settings.transliteration'),
          on: transliteration,
          onChange: (v) => {
            updateSettings({ transliteration: v });
            if (v) downloadTranslation(TRANSLITERATION).catch(() => Alert.alert(t('common.offline')));
          },
        },
        { label: t('settings.arabicSize'), value: t(`settings.size.${arabicSize}`), href: '/settings/arabicSize' },
        { label: t('settings.theme'), value: t(`settings.theme.${theme}`), href: '/settings/theme' },
      ],
    },
    {
      title: t('settings.audio'),
      rows: [
        { label: t('settings.reciter'), value: reciterName(findReciter(reciter)), href: '/settings/reciter' },
        { label: t('settings.autoplay'), on: autoplay, onChange: (v) => updateSettings({ autoplay: v }) },
      ],
    },
    {
      title: t('settings.daily'),
      rows: [
        { label: t('settings.goal'), value: ayatCount(goal), href: '/settings/goal' },
        { label: t('settings.endAtGoal'), on: endAtGoal, onChange: (v) => updateSettings({ endAtGoal: v }) },
        {
          label: t('settings.reminder'),
          value: reminders ? `${t(`goalTime.${goalTime}`)} · ${clockLabel(goalTime)}` : t('settings.reminderOff'),
          href: '/settings/reminder',
        },
      ],
    },
    {
      title: t('settings.data'),
      rows: [
        { label: t('settings.storedOn'), value: t('settings.thisPhone') },
        { label: t('settings.backup'), value: t('settings.comingSoon') },
      ],
    },
    {
      title: t('settings.about'),
      rows: [
        { label: t('settings.quranText'), value: t('settings.quranTextValue') },
        { label: t('settings.recitations'), value: t('settings.recitationsValue') },
        { label: t('settings.version'), value: Constants.expoConfig?.version ?? '' },
      ],
    },
  ];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.surface }]}>
      <View style={styles.header}>
        <Header left={<IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />} title={t('settings.title')} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {groups.map((g) => (
          <View key={g.title} style={{ gap: 6 }}>
            <ThemedText variant="caption" color="textSecondary" style={styles.groupTitle}>
              {g.title}
            </ThemedText>
            <View style={[styles.group, { backgroundColor: colors.background }]}>
              {g.rows.map((r, i) => {
                const border = i < g.rows.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.divider } : null;
                if ('on' in r) {
                  return (
                    <View key={r.label} style={[styles.row, border]}>
                      <ThemedText variant="body" style={{ fontSize: 14 }}>
                        {r.label}
                      </ThemedText>
                      <Toggle value={r.on} onChange={r.onChange} label={r.label} />
                    </View>
                  );
                }
                const href = r.href;
                return (
                  <Pressable
                    key={r.label}
                    disabled={!href}
                    accessibilityRole={href ? 'button' : 'text'}
                    onPress={() => href && router.push(href)}
                    style={({ pressed }) => [styles.row, border, pressed && href ? { opacity: 0.6 } : null]}>
                    <ThemedText variant="body" style={{ fontSize: 14 }}>
                      {r.label}
                    </ThemedText>
                    <ThemedText variant="body" color="textSecondary" style={styles.value} numberOfLines={1}>
                      {r.value}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 10 },
  content: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm, paddingBottom: Spacing.xl, gap: 14 },
  groupTitle: { fontSize: 12, paddingStart: 4 },
  group: { borderRadius: Radius.md, paddingHorizontal: 14 },
  row: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md },
  value: { fontSize: 14, flexShrink: 1, textAlign: 'right' },
});
