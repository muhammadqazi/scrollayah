import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { reciterName } from '@/audio/reciter-name';
import { playAyah, playback, stopPlayback } from '@/audio/player';
import { findReciter } from '@/audio/reciters';
import { AyahText } from '@/components/ayah-text';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { IconButton } from '@/components/ui';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { surahOf, type Ayah } from '@/data/ayat';
import { ARABIC_SCALE, settings, useSetting } from '@/data/settings';
import { useAyat } from '@/data/use-ayat';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { ayatCount, t } from '@/i18n';

/** L4 · Surah reader: classic continuous reading; tap an ayah to recite from there. */
export default function ReaderScreen() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const router = useRouter();
  const db = useSQLiteContext();
  const colors = useTheme();
  // The player bar is inverted (black on light, white on dark), so its grey follows the other mode.
  const barMuted = useColorScheme() === 'dark' ? Colors.light.textSecondary : Colors.dark.textSecondary;
  const number = Math.min(114, Math.max(1, Number(n) || 1));
  const surah = surahOf(db, number);
  const ids = Array.from({ length: surah.verses }, (_, i) => surah.firstVerse + i);
  const { ayat } = useAyat(ids);
  // Al-Fatihah's first ayah is the basmala; At-Tawbah has none. Others show it above ayah 1.
  const { ayat: basmala } = useAyat(number === 1 || number === 9 ? [] : [1]);
  const scale = ARABIC_SCALE[useSetting('arabicSize')];
  const reciter = findReciter(useSetting('reciter'));
  const playingId = playback.useValue((p) => (p.status === 'idle' ? null : p.verseId));
  const word = playback.useValue((p) => (p.status === 'playing' ? p.word : null));
  const listRef = useRef<FlatList<Ayah>>(null);

  const playingIndex = playingId != null ? playingId - surah.firstVerse : -1;
  const inSurah = playingIndex >= 0 && playingIndex < ayat.length;

  // Follow the recitation.
  useEffect(() => {
    if (inSurah) listRef.current?.scrollToIndex({ index: playingIndex, viewPosition: 0.3, animated: true });
  }, [inSurah, playingIndex]);

  useEffect(() => () => stopPlayback(), []);

  const playFrom = (index: number) => {
    const a = ayat[index];
    if (!a) return;
    playAyah(a, settings.get().reciter, () => playFrom(index + 1));
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />
        <View style={styles.title} accessibilityRole="header">
          <ThemedText variant="label">{surah.name}</ThemedText>
          <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 11 }}>
            {t('reader.meta', { meaning: surah.meaning, count: ayatCount(surah.verses) })}
          </ThemedText>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t('menu.settings')} onPress={() => router.push('/settings')} style={styles.aa}>
          <ThemedText variant="label">Aa</ThemedText>
        </Pressable>
      </View>

      <FlatList
        showsVerticalScrollIndicator={false}
        ref={listRef}
        data={ayat}
        keyExtractor={(a) => String(a.id)}
        contentContainerStyle={styles.list}
        onScrollToIndexFailed={(info) => listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: true })}
        ListHeaderComponent={
          basmala[0] ? (
            <View style={styles.basmala}>
              <AyahText text={basmala[0].text} size={Math.round(28 * scale)} />
              {basmala[0].translation && (
                <ThemedText variant="caption" color="textSecondary" style={{ textAlign: 'center' }}>
                  {basmala[0].translation}
                </ThemedText>
              )}
            </View>
          ) : undefined
        }
        renderItem={({ item, index }) => {
          const current = item.id === playingId;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityHint={t('reader.playFrom')}
              onPress={() => playFrom(index)}
              style={[styles.ayah, { borderTopColor: colors.divider }, current && { backgroundColor: colors.surface, borderRadius: 12 }]}>
              <View style={styles.ayahTop}>
                <View style={[styles.badge, { borderColor: colors.border }]}>
                  <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 11 }}>
                    {item.ayah}
                  </ThemedText>
                </View>
                <AyahText
                  text={item.text}
                  size={Math.round(24 * scale)}
                  align="right"
                  activeWord={current ? (word ?? 0) : null}
                  style={{ flex: 1 }}
                />
              </View>
              {item.transliteration && (
                <ThemedText variant="caption" color="textSecondary">
                  {item.transliteration}
                </ThemedText>
              )}
              {item.translation && (
                <ThemedText variant="caption" style={styles.translation}>
                  {item.translation}
                </ThemedText>
              )}
            </Pressable>
          );
        }}
      />

      {inSurah && (
        <View style={[styles.player, { backgroundColor: colors.accent }]}>
          <View style={{ flex: 1, gap: 3 }}>
            <ThemedText variant="label" style={{ fontSize: 13, color: colors.onAccent }} numberOfLines={1}>
              {t('reader.playing', { n: playingIndex + 1, reciter: reciterName(reciter) })}
            </ThemedText>
            <ThemedText variant="caption" style={{ fontSize: 11, color: barMuted }}>
              {t('reader.follows')}
            </ThemedText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.stop')}
            onPress={stopPlayback}
            style={[styles.stop, { backgroundColor: colors.onAccent }]}>
            <Icon name="stop" color={colors.accent} size={16} />
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  title: { alignItems: 'center', gap: 2, flex: 1 },
  aa: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: Spacing.md, paddingTop: 12, paddingBottom: 120 },
  basmala: { gap: 6, paddingBottom: 14, paddingHorizontal: Spacing.sm },
  ayah: { gap: 4, paddingVertical: 12, paddingHorizontal: 12, borderTopWidth: 1 },
  ayahTop: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  badge: { minWidth: 26, height: 22, paddingHorizontal: 6, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  translation: { fontSize: 13, lineHeight: 19, fontFamily: Fonts.regular },
  player: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    paddingLeft: Spacing.md,
    borderRadius: Radius.lg,
  },
  stop: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
