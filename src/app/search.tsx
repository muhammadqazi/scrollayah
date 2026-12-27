import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useDeferredValue, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { QuranText } from '@/components/quran-text';
import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { reference, type Ayah } from '@/data/ayat';
import { verseIdsForKeys } from '@/data/content-db';
import { updateSettings, useSetting } from '@/data/settings';
import { useAyat } from '@/data/use-ayat';
import { getPref, setPrefs } from '@/data/user-db';
import { FEELING_NAMES, type Feeling } from '@/feed/feelings';
import { useTheme } from '@/hooks/use-theme';
import { ayatCount, t } from '@/i18n';
import { hasArabic } from '@/search/arabic-normalize';
import { parseVerseKey, searchAyat, searchSurahs } from '@/search/search';

type Tab = 'ayat' | 'surahs' | 'feelings';

const RECENT_KEY = 'search.recent';

function loadRecent(): string[] {
  try {
    const parsed: unknown = JSON.parse(getPref(RECENT_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
}

/** L2 · Search: ayat (Arabic or translation), surahs, feelings, or a key like 2:255. */
export default function SearchScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const colors = useTheme();
  const translation = useSetting('translation');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('ayat');
  const [recent, setRecent] = useState(loadRecent);
  const deferred = useDeferredValue(query);

  const ids = searchAyat(db, deferred, translation);
  const surahs = searchSurahs(db, deferred);
  const goTo = parseVerseKey(deferred);
  const goToId = goTo ? verseIdsForKeys(db, [goTo])[0] : undefined;
  const { ayat } = useAyat(ids);

  const remember = () => {
    const q = query.trim();
    if (q.length < 2) return;
    const next = [q, ...recent.filter((r) => r !== q)].slice(0, 5);
    setRecent(next);
    setPrefs([[RECENT_KEY, JSON.stringify(next)]]);
  };

  const openAyah = (id: number) => {
    remember();
    router.push({ pathname: '/ayah/[id]', params: { id: String(id) } });
  };

  const openFeeling = (f: Feeling) => {
    updateSettings({ feedMode: 'forYou', feeling: f });
    router.dismissTo('/');
  };

  const term = deferred.trim();
  const showResults = term.length >= 2;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.top}>
        <View style={[styles.field, { backgroundColor: colors.surface }]}>
          <Icon name="search" color={colors.textSecondary} size={18} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={remember}
            placeholder={t('search.placeholder')}
            placeholderTextColor={colors.textSecondary}
            accessibilityLabel={t('search.placeholder')}
            returnKeyType="search"
            autoCorrect={false}
            style={[styles.input, { color: colors.text }]}
          />
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8} style={styles.cancel}>
          <ThemedText variant="body">{t('search.cancel')}</ThemedText>
        </Pressable>
      </View>

      {showResults && (
        <View style={styles.tabs}>
          <Chip label={t('search.ayat', { n: ids.length })} selected={tab === 'ayat'} onPress={() => setTab('ayat')} />
          <Chip label={t('search.surahs', { n: surahs.length })} selected={tab === 'surahs'} onPress={() => setTab('surahs')} />
          <Chip label={t('search.feelings')} selected={tab === 'feelings'} onPress={() => setTab('feelings')} />
        </View>
      )}

      {!showResults ? (
        <View style={styles.idle}>
          <ThemedText variant="caption" color="textSecondary">
            {t('search.hint')}
          </ThemedText>
          <FeelingChips onPick={openFeeling} />
          {recent.length > 0 && (
            <View style={{ gap: 4 }}>
              <ThemedText variant="caption" color="textSecondary" style={{ marginBottom: 6 }}>
                {t('search.recent')}
              </ThemedText>
              {recent.map((r) => (
                <Pressable key={r} accessibilityRole="button" onPress={() => setQuery(r)} style={styles.recent}>
                  <Icon name="clock" color={colors.textSecondary} size={16} />
                  <ThemedText variant="body">{r}</ThemedText>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      ) : tab === 'ayat' ? (
        <FlatList
          showsVerticalScrollIndicator={false}
          data={ayat}
          keyExtractor={(a) => String(a.id)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            goTo && goToId ? (
              <Pressable accessibilityRole="button" onPress={() => openAyah(goToId)} style={[styles.result, { borderBottomColor: colors.divider }]}>
                <ThemedText variant="label">{t('search.goTo', { key: goTo })}</ThemedText>
              </Pressable>
            ) : undefined
          }
          ListEmptyComponent={
            goToId ? undefined : (
              <ThemedText variant="body" color="textSecondary" style={{ paddingTop: Spacing.md }}>
                {t('search.noResults')}
              </ThemedText>
            )
          }
          renderItem={({ item }) => <Result ayah={item} term={hasArabic(term) ? null : term} onPress={() => openAyah(item.id)} />}
          ListFooterComponent={
            <View style={{ gap: 12, paddingTop: Spacing.lg }}>
              <ThemedText variant="caption" color="textSecondary">
                {t('search.feelingInstead')}
              </ThemedText>
              <FeelingChips onPick={openFeeling} />
            </View>
          }
        />
      ) : tab === 'surahs' ? (
        <FlatList
          showsVerticalScrollIndicator={false}
          data={surahs}
          keyExtractor={(s) => String(s.number)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                remember();
                router.push({ pathname: '/surah/[n]', params: { n: String(item.number) } });
              }}
              style={[styles.surah, { borderBottomColor: colors.divider }]}>
              <View style={{ flex: 1, gap: 3 }}>
                <ThemedText variant="body" style={{ fontFamily: Fonts.medium }}>
                  {item.number}. {item.name}
                </ThemedText>
                <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
                  {item.meaning} · {ayatCount(item.verses)}
                </ThemedText>
              </View>
              <QuranText size={22} style={{ textAlign: 'right' }}>
                {item.nameArabic}
              </QuranText>
            </Pressable>
          )}
        />
      ) : (
        <View style={styles.idle}>
          <FeelingChips onPick={openFeeling} />
        </View>
      )}
    </SafeAreaView>
  );
}

function FeelingChips({ onPick }: { onPick: (f: Feeling) => void }) {
  return (
    <View style={styles.chips}>
      {FEELING_NAMES.map((f) => (
        <Chip key={f} label={t(`feeling.${f}`)} onPress={() => onPick(f)} />
      ))}
    </View>
  );
}

/** One result: the Arabic, the translation with the searched words marked, and the reference. */
function Result({ ayah, term, onPress }: { ayah: Ayah; term: string | null; onPress: () => void }) {
  const colors = useTheme();
  const text = ayah.translation ?? '';
  const parts: { s: string; hit: boolean }[] = [];
  if (term && text) {
    const lower = text.toLowerCase();
    const needle = term.toLowerCase();
    let from = 0;
    for (let at = lower.indexOf(needle); at >= 0; at = lower.indexOf(needle, from)) {
      if (at > from) parts.push({ s: text.slice(from, at), hit: false });
      parts.push({ s: text.slice(at, at + needle.length), hit: true });
      from = at + needle.length;
    }
    parts.push({ s: text.slice(from), hit: false });
  } else {
    parts.push({ s: text, hit: false });
  }
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.result, { borderBottomColor: colors.divider }]}>
      <QuranText size={26} style={{ textAlign: 'right' }} numberOfLines={3}>
        {ayah.text}
      </QuranText>
      {text ? (
        <ThemedText variant="body" style={styles.resultText} numberOfLines={4}>
          {parts.map((p, i) =>
            p.hit ? (
              <Text key={i} style={{ backgroundColor: colors.accent, color: colors.onAccent }}>
                {p.s}
              </Text>
            ) : (
              p.s
            ),
          )}
        </ThemedText>
      ) : null}
      <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
        {reference(ayah)}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingTop: Spacing.sm },
  field: { flex: 1, height: 48, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: Spacing.md },
  input: { flex: 1, fontFamily: Fonts.regular, fontSize: 16, minWidth: 0 },
  cancel: { paddingVertical: 12, paddingHorizontal: 4 },
  tabs: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: 20, paddingTop: 22 },
  idle: { paddingHorizontal: 20, paddingTop: 22, gap: 22 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  recent: { height: 40, flexDirection: 'row', alignItems: 'center', gap: 12 },
  list: { paddingHorizontal: 20, paddingTop: Spacing.sm, paddingBottom: Spacing.xl },
  result: { gap: Spacing.sm, paddingVertical: Spacing.md, borderBottomWidth: 1 },
  resultText: { fontSize: 15, lineHeight: 22 },
  surah: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1 },
});
