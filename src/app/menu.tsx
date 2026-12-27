import { useRouter, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand-mark';
import { ThemedText } from '@/components/themed-text';
import { Chip, IconButton } from '@/components/ui';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { settings, updateSettings, useSetting } from '@/data/settings';
import { memorizeQueue, readingLog, useSavedIds } from '@/data/user-db';
import { FEELING_NAMES, type Feeling } from '@/feed/feelings';
import { dayKey } from '@/feed/order';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { currentStreak, khatmPercent } from '@/progress/days';

/** L1 · Menu: replaces a tab bar. Opens from the feed's top-left icon. */
export default function MenuScreen() {
  const router = useRouter();
  const colors = useTheme();
  // Padding from the window's insets: the native SafeAreaView lost them on this modal (header under the status bar).
  const insets = useSafeAreaInsets();
  const mode = useSetting('feedMode');
  const feeling = useSetting('feeling');
  const goal = useSetting('goal');
  const saved = useSavedIds().length;
  const today = dayKey(new Date());
  const due = memorizeQueue.useValue((q) => q.filter((m) => !m.learned && m.due <= today).length);
  const inOrderRead = readingLog.useValue((l) => l?.inOrderRead ?? 0);
  const todayCount = readingLog.useValue((l) => (l?.today.day === today ? l.today.ids.length : 0));
  const dayCounts = readingLog.useValue((l) => l?.dayCounts);
  const streak = dayCounts ? currentStreak(dayCounts, goal, today) : 0;

  const openFeed = (patch: { feedMode: 'forYou' | 'inOrder'; feeling: string | null }) => {
    const s = settings.get();
    if (s.feedMode !== patch.feedMode || s.feeling !== patch.feeling) updateSettings(patch);
    router.dismissTo('/');
  };

  const items: { label: string; meta: string; active: boolean; onPress: () => void }[] = [
    { label: t('feed.forYou'), meta: t('menu.forYouMeta'), active: mode === 'forYou' && !feeling, onPress: () => openFeed({ feedMode: 'forYou', feeling: null }) },
    {
      label: t('feed.inOrder'),
      meta: t('menu.inOrderMeta', { pct: khatmPercent(inOrderRead) }),
      active: mode === 'inOrder',
      onPress: () => openFeed({ feedMode: 'inOrder', feeling: null }),
    },
    ...link(t('menu.memorize'), due ? t('menu.memorizeDue', { n: due }) : '', '/memorize'),
    ...link(t('menu.surahs'), '114', '/surahs'),
    ...link(t('menu.saved'), saved ? String(saved) : '', '/saved'),
    ...link(t('menu.progress'), '', '/progress'),
    ...link(t('menu.settings'), '', '/settings'),
  ];

  /** Close the menu first, so the screen opens as a normal page rather than on top of the menu's modal. */
  const open = (href: Href) => {
    router.dismiss();
    router.push(href);
  };

  function link(label: string, meta: string, href: Href) {
    return [{ label, meta, active: false, onPress: () => open(href) }];
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <IconButton icon="close" label={t('menu.close')} size={20} onPress={() => router.back()} />
          <View accessible accessibilityLabel={t('app.name')}>
            <BrandMark fontSize={30} color={colors.text} />
          </View>
        </View>

        <View accessibilityRole="menu">
          {items.map((item) => (
            <Pressable
              key={item.label}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: item.active }}
              onPress={item.onPress}
              style={({ pressed }) => [styles.item, { borderBottomColor: colors.divider }, pressed && { opacity: 0.6 }]}>
              <ThemedText style={[styles.itemLabel, { color: item.active ? colors.text : colors.textSecondary }]}>{item.label}</ThemedText>
              {item.meta ? (
                <ThemedText variant="caption" color="textSecondary">
                  {item.meta}
                </ThemedText>
              ) : null}
            </Pressable>
          ))}
        </View>

        <View style={styles.feelings}>
          <ThemedText variant="caption" color="textSecondary">
            {t('menu.byFeeling')}
          </ThemedText>
          <View style={styles.chips}>
            {FEELING_NAMES.map((f: Feeling) => (
              <Chip key={f} label={t(`feeling.${f}`)} selected={mode === 'forYou' && feeling === f} onPress={() => openFeed({ feedMode: 'forYou', feeling: f })} />
            ))}
          </View>
        </View>

        <View style={styles.spacer} />

        <Pressable
          accessibilityRole="button"
          onPress={() => open('/progress')}
          style={({ pressed }) => [styles.today, { backgroundColor: colors.surface }, pressed && { opacity: 0.7 }]}>
          <View style={{ gap: 4 }}>
            <ThemedText variant="label">{t('menu.today')}</ThemedText>
            <ThemedText variant="caption" color="textSecondary">
              {t('menu.todayMeta', { n: Math.min(todayCount, goal), goal, streak })}
            </ThemedText>
          </View>
          <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {Array.from({ length: Math.min(goal, 7) }, (_, i) => (
              <View key={i} style={[styles.dot, { backgroundColor: i < Math.min(todayCount, goal) ? colors.text : colors.border }]} />
            ))}
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, paddingBottom: Spacing.lg, gap: 22 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginStart: -10 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingVertical: 11, borderBottomWidth: 1 },
  itemLabel: { fontFamily: Fonts.semibold, fontSize: 26, lineHeight: 32, letterSpacing: -0.5 },
  feelings: { gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  spacer: { flexGrow: 1 },
  today: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md, borderRadius: Radius.md },
  dots: { flexDirection: 'row', gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
