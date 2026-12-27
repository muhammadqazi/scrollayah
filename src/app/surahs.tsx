import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { QuranText } from '@/components/quran-text';
import { ThemedText } from '@/components/themed-text';
import { Header, IconButton } from '@/components/ui';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { loadAyah, surahList, surahOf } from '@/data/ayat';
import { inOrderVerse, updateSettings } from '@/data/settings';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { ayatCount, t } from '@/i18n';

/** L3 · Surahs: continue in order, or open any surah in the reader. */
export default function SurahsScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const colors = useTheme();
  // Black card on the white page as designed; in dark mode a white card glares, so it becomes a
  // quiet raised surface instead.
  const dark = useColorScheme() === 'dark';
  const card = dark
    ? { background: colors.surface, border: colors.border, text: colors.text, muted: colors.textSecondary, track: colors.border }
    : { background: colors.accent, border: colors.accent, text: colors.onAccent, muted: Colors.dark.textSecondary, track: Colors.dark.border };
  const surahs = surahList(db);
  const place = inOrderVerse.useValue();
  const at = place ? loadAyah(db, place, 0, false) : null;
  const atSurah = at ? surahOf(db, at.surah) : null;

  const continueInOrder = () => {
    updateSettings({ feedMode: 'inOrder', feeling: null });
    router.dismissTo('/');
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Header
          left={<IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />}
          title={t('surahs.title')}
          right={<IconButton icon="search" label={t('common.search')} size={21} onPress={() => router.push('/search')} />}
        />
      </View>
      <FlatList
        showsVerticalScrollIndicator={false}
        data={surahs}
        keyExtractor={(s) => String(s.number)}
        contentContainerStyle={styles.list}
        initialNumToRender={14}
        ListHeaderComponent={
          <Pressable
            accessibilityRole="button"
            onPress={continueInOrder}
            style={({ pressed }) => [
              styles.continue,
              { backgroundColor: card.background, borderColor: card.border },
              pressed && { opacity: 0.85 },
            ]}>
            <View style={styles.continueText}>
              <ThemedText variant="caption" style={{ fontSize: 12, color: card.muted }}>
                {t('surahs.continue')}
              </ThemedText>
              <ThemedText variant="label" style={{ fontSize: 17, color: card.text }}>
                {at && atSurah ? t('surahs.continueAt', { surah: atSurah.name, n: at.ayah }) : t('surahs.start')}
              </ThemedText>
              <View style={[styles.track, { backgroundColor: card.track }]}>
                <View
                  style={{
                    width: `${at && atSurah ? (at.ayah / atSurah.verses) * 100 : 0}%`,
                    backgroundColor: card.text,
                    borderRadius: 2,
                  }}
                />
              </View>
            </View>
            <Icon name="forward" color={card.text} size={20} />
          </Pressable>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.number}. ${item.name}, ${item.meaning}, ${ayatCount(item.verses)}`}
            onPress={() => router.push({ pathname: '/surah/[n]', params: { n: String(item.number) } })}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.divider }, pressed && { opacity: 0.6 }]}>
            <View style={[styles.number, { borderColor: colors.border }]}>
              <ThemedText variant="label" style={{ fontSize: 13 }}>
                {item.number}
              </ThemedText>
            </View>
            <View style={styles.names}>
              <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
                {item.name}
              </ThemedText>
              <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
                {t('surahs.meta', {
                  meaning: item.meaning,
                  count: ayatCount(item.verses),
                  place: item.revelation === 'makkah' ? t('common.makki') : t('common.madani'),
                })}
              </ThemedText>
            </View>
            <QuranText size={22} style={{ textAlign: 'right', lineHeight: 34 }}>
              {item.nameArabic}
            </QuranText>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 10 },
  list: { paddingHorizontal: 20, paddingTop: Spacing.md, paddingBottom: Spacing.xl },
  continue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: Spacing.md,
    borderRadius: Radius.md + 2,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  continueText: { flex: 1, gap: Spacing.sm },
  track: { height: 3, borderRadius: 2, flexDirection: 'row', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1 },
  number: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  names: { flex: 1, gap: 3 },
});
