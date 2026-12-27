import { useRouter } from 'expo-router';
import type { ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { QuranText } from '@/components/quran-text';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { reference, type Ayah } from '@/data/ayat';
import { useAyat } from '@/data/use-ayat';
import { useTheme } from '@/hooks/use-theme';

/**
 * Two-column grid of ayah cards, black and white in a checkerboard (L5 · Saved). Cards show a
 * preview; tapping one opens the full ayah.
 */
export function AyahGrid({ ids, empty }: { ids: readonly number[]; empty?: ReactElement }) {
  const { ayat } = useAyat(ids);
  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={ayat}
      keyExtractor={(a) => String(a.id)}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListEmptyComponent={empty}
      renderItem={({ item, index }) => <Card ayah={item} dark={(Math.floor(index / 2) + (index % 2)) % 2 === 0} />}
    />
  );
}

function Card({ ayah, dark }: { ayah: Ayah; dark: boolean }) {
  const router = useRouter();
  const colors = useTheme();
  const bg = dark ? colors.accent : colors.background;
  const fg = dark ? 'onAccent' : 'text';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={reference(ayah)}
      onPress={() => router.push({ pathname: '/ayah/[id]', params: { id: String(ayah.id) } })}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: bg, borderColor: colors.border, borderWidth: dark ? 0 : 1 },
        pressed && { opacity: 0.8 },
      ]}>
      <QuranText size={22} color={fg} numberOfLines={4}>
        {ayah.text}
      </QuranText>
      <View style={styles.bottom}>
        {ayah.translation && (
          <ThemedText variant="caption" color={fg} style={styles.translation} numberOfLines={4}>
            {ayah.translation}
          </ThemedText>
        )}
        <ThemedText variant="caption" color={fg} style={styles.ref}>
          {reference(ayah)}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.lg, gap: 10, flexGrow: 1 },
  row: { gap: 10 },
  card: { flex: 1, height: 236, padding: 14, paddingTop: Spacing.md, borderRadius: 18, justifyContent: 'space-between' },
  bottom: { gap: 10 },
  translation: { textAlign: 'center', fontSize: 13, lineHeight: 18, fontWeight: '500' },
  ref: { textAlign: 'center', fontSize: 11, opacity: 0.7 },
});
