import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Header, IconButton } from '@/components/ui';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { updateSettings, useSetting } from '@/data/settings';
import { memorizeQueue, readingLog, useSavedIds } from '@/data/user-db';
import { dayKey } from '@/feed/order';
import { useTheme } from '@/hooks/use-theme';
import { ayatCount, roughDuration, t } from '@/i18n';
import { bestStreak, currentStreak, khatmDays, khatmPercent, TOTAL_VERSES, weekStrip } from '@/progress/days';

const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** L6 · Progress: computed from the reading log on this phone. */
export default function ProgressScreen() {
  const router = useRouter();
  const colors = useTheme();
  const goal = useSetting('goal');
  const today = dayKey(new Date());
  const log = readingLog.useValue();
  const saved = useSavedIds().length;
  const queue = memorizeQueue.useValue();
  const counts = log?.dayCounts ?? new Map<string, number>();
  const streak = currentStreak(counts, goal, today);
  const best = Math.max(bestStreak(counts, goal), streak);
  const week = weekStrip(counts, goal, today);
  const inOrder = log?.inOrderRead ?? 0;
  const pct = khatmPercent(inOrder);
  const learned = queue.filter((m) => m.learned).length;

  const stats = [
    { v: String(log?.distinctRead ?? 0), l: t('progress.ayatRead') },
    { v: String(saved), l: t('progress.saved') },
    { v: String(queue.length - learned), l: t('progress.memorizing', { n: learned }) },
    { v: String(todayIds(log, today)), l: t('menu.today') },
  ];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Header
          left={<IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />}
          title={t('progress.title')}
          right={<IconButton icon="sliders" label={t('menu.settings')} onPress={() => router.push('/settings')} />}
        />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.hero} accessible accessibilityLabel={`${streak} ${t('progress.streak')}. ${t('progress.best', { n: roughDurationDays(best) })}`}>
          <ThemedText style={styles.big}>{streak}</ThemedText>
          <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
            {t('progress.streak')}
          </ThemedText>
          <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
            {t('progress.best', { n: roughDurationDays(best) })}
          </ThemedText>
        </View>

        <View style={[styles.week, { borderColor: colors.divider }]}>
          {week.map((d, i) => {
            const isToday = d.day === today;
            const done = d.state === 'done';
            return (
              <View key={d.day} style={styles.weekDay} accessible accessibilityLabel={`${d.day}: ${ayatCount(d.count)}`}>
                <ThemedText
                  variant="caption"
                  color={isToday ? 'text' : 'textSecondary'}
                  style={{ fontSize: 11, fontFamily: isToday ? Fonts.semibold : Fonts.regular }}>
                  {WEEKDAY_LETTERS[i]}
                </ThemedText>
                <View
                  style={[
                    styles.circle,
                    done && { backgroundColor: colors.accent },
                    !done && isToday && { borderWidth: 2, borderColor: colors.text },
                    !done && !isToday && { backgroundColor: colors.surface },
                  ]}>
                  {done ? (
                    <Icon name="check" color={colors.onAccent} size={14} strokeWidth={2.4} />
                  ) : isToday ? (
                    <ThemedText variant="caption" style={{ fontSize: 11, fontFamily: Fonts.semibold }}>
                      {Math.min(d.count, goal)}/{goal}
                    </ThemedText>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.grid}>
          {stats.map((s) => (
            <View key={s.l} style={[styles.stat, { borderColor: colors.border }]}>
              <ThemedText style={styles.statValue}>{s.v}</ThemedText>
              <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
                {s.l}
              </ThemedText>
            </View>
          ))}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            updateSettings({ feedMode: 'inOrder', feeling: null });
            router.dismissTo('/');
          }}
          style={({ pressed }) => [styles.khatm, { borderColor: colors.border }, pressed && { opacity: 0.7 }]}>
          <View style={styles.khatmTop}>
            <ThemedText variant="label" style={{ fontSize: 14 }}>
              {t('progress.khatm')}
            </ThemedText>
            <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 14 }}>
              {t('progress.khatmMeta', { pct, n: inOrder, total: 6236 })}
            </ThemedText>
          </View>
          <View style={[styles.track, { backgroundColor: colors.divider }]}>
            <View style={{ width: `${(inOrder / TOTAL_VERSES) * 100}%`, backgroundColor: colors.accent, borderRadius: 3 }} />
          </View>
          <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
            {inOrder >= TOTAL_VERSES
              ? t('progress.finished')
              : t('progress.estimate', {
                  goal: ayatCount(goal),
                  t: roughDuration(khatmDays(inOrder, goal)),
                  p: roughDuration(khatmDays(inOrder, 'page')),
                })}
          </ThemedText>
        </Pressable>
      </ScrollView>
      <ThemedText variant="caption" color="textSecondary" style={styles.footer}>
        {t('progress.footer')}
      </ThemedText>
    </SafeAreaView>
  );
}

const todayIds = (log: { today: { day: string; ids: readonly number[] } } | null, today: string) =>
  log?.today.day === today ? log.today.ids.length : 0;

const roughDurationDays = (n: number) => (n === 1 ? t('common.days1') : t('common.days', { n }));

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 10 },
  content: { paddingHorizontal: 20, gap: Spacing.md, paddingBottom: Spacing.lg },
  hero: { alignItems: 'center', gap: 4, paddingTop: 12, paddingBottom: Spacing.sm },
  big: { fontFamily: Fonts.semibold, fontSize: 104, lineHeight: 112, letterSpacing: -6 },
  week: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 10, borderTopWidth: 1, borderBottomWidth: 1 },
  weekDay: { alignItems: 'center', gap: Spacing.sm },
  circle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexBasis: '47%', flexGrow: 1, paddingVertical: 14, paddingHorizontal: Spacing.md, borderRadius: Radius.md + 2, borderWidth: 1, gap: 4 },
  statValue: { fontFamily: Fonts.semibold, fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  khatm: { padding: Spacing.md, borderRadius: Radius.md + 2, borderWidth: 1, gap: 10 },
  khatmTop: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 6, borderRadius: 3, flexDirection: 'row', overflow: 'hidden' },
  footer: { textAlign: 'center', fontSize: 12, paddingBottom: Spacing.sm },
});
