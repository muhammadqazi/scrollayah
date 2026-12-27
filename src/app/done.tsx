import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useSetting } from '@/data/settings';
import { memorizeQueue, readingLog } from '@/data/user-db';
import { dayKey } from '@/feed/order';
import { t } from '@/i18n';
import { currentStreak, khatmPercent } from '@/progress/days';

const C = Colors.dark;

/** F5 · Done for today: shown once when the daily goal is reached (if "End the feed at my goal" is on). */
export default function DoneScreen() {
  const router = useRouter();
  // Padding from the window's insets: the native SafeAreaView lost them on this modal (dots under the island).
  const insets = useSafeAreaInsets();
  const goal = useSetting('goal');
  const today = dayKey(new Date());
  const count = readingLog.useValue((l) => (l?.today.day === today ? l.today.ids.length : 0));
  const dayCounts = readingLog.useValue((l) => l?.dayCounts);
  const inOrderRead = readingLog.useValue((l) => l?.inOrderRead ?? 0);
  const memorizing = memorizeQueue.useValue((q) => q.filter((m) => !m.learned).length);
  const streak = dayCounts ? currentStreak(dayCounts, goal, today) : 0;

  const stats = [
    { value: String(streak), label: t('done.streak') },
    { value: `${khatmPercent(inOrderRead)}%`, label: t('done.quran') },
    { value: String(memorizing), label: t('done.memorizing') },
  ];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 44, paddingBottom: insets.bottom + Spacing.md }]}>
      <StatusBar style="light" />
      <View style={styles.dots} accessibilityLabel={t('feed.today', { n: Math.min(count, goal), goal })}>
        {Array.from({ length: Math.min(goal, 10) }, (_, i) => (
          <View key={i} style={styles.dot} />
        ))}
      </View>

      <View style={styles.middle}>
        <Text style={styles.title} accessibilityRole="header">
          {t('done.title')}
        </Text>
        <Text style={styles.body}>{count === 1 ? t('done.body1') : t('done.body', { n: count })}</Text>
        <View style={styles.stats}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/today')} style={({ pressed }) => [styles.primary, pressed && { opacity: 0.8 }]}>
          <Text style={styles.primaryText}>{count === 1 ? t('done.seeAgain1') : t('done.seeAgain', { n: count })}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.secondary}>
          <Text style={styles.secondaryText}>{t('done.keepGoing')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background, alignItems: 'center', paddingHorizontal: 28 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.text },
  middle: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 18 },
  title: { color: C.text, fontFamily: Fonts.semibold, fontSize: 40, lineHeight: 44, letterSpacing: -1.4, textAlign: 'center' },
  body: { color: C.textSecondary, fontFamily: Fonts.regular, fontSize: 16, lineHeight: 24, textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 28, marginTop: 18 },
  stat: { alignItems: 'center', gap: 4 },
  statValue: { color: C.text, fontFamily: Fonts.semibold, fontSize: 26 },
  statLabel: { color: C.textSecondary, fontFamily: Fonts.regular, fontSize: 12 },
  actions: { alignSelf: 'stretch', gap: 6 },
  primary: { height: 56, borderRadius: 28, backgroundColor: C.text, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: C.background, fontFamily: Fonts.semibold, fontSize: 16 },
  secondary: { height: 48, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: C.textSecondary, fontFamily: Fonts.regular, fontSize: 14 },
});
