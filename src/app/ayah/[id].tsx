import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { playAyah, stopPlayback, usePlaybackFor } from '@/audio/player';
import { AyahText } from '@/components/ayah-text';
import { ThemedText } from '@/components/themed-text';
import { showToast, ToastHost } from '@/components/toast';
import { Divider, Header, IconButton, PillButton } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { reference } from '@/data/ayat';
import { ARABIC_SCALE, useSetting } from '@/data/settings';
import { useTafsir } from '@/data/tafsir';
import { translationInfo } from '@/data/translations';
import { useAyah } from '@/data/use-ayat';
import { addToMemorize, toggleSaved, useIsMemorizing, useIsSaved } from '@/data/user-db';
import { dayKey } from '@/feed/order';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { firstDue } from '@/memorize/schedule';

/** F6 · Ayah detail: the full ayah (never shortened), translation credit, tafsir, listen and share. */
export default function AyahScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const verseId = Number(id);
  const router = useRouter();
  const colors = useTheme();
  const { ayah, translationPending } = useAyah(Number.isInteger(verseId) ? verseId : 0);
  const translation = useSetting('translation');
  const reciter = useSetting('reciter');
  const scale = ARABIC_SCALE[useSetting('arabicSize')];
  const saved = useIsSaved(verseId);
  const memorizing = useIsMemorizing(verseId);
  const play = usePlaybackFor(verseId);

  if (!ayah) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
        <Header left={<IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />} />
      </SafeAreaView>
    );
  }

  const active = play.status === 'playing' || play.status === 'loading';
  const credit = translationInfo(translation);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.headerWrap}>
        <Header
          left={<IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />}
          title={reference(ayah)}
          right={
            <IconButton
              icon="bookmark"
              label={saved ? t('common.unsave') : t('common.save')}
              size={20}
              filled={saved}
              onPress={() => toggleSaved(verseId)}
            />
          }
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.block}>
          <AyahText text={ayah.text} size={Math.round(36 * scale)} align="right" activeWord={play.status === 'playing' ? (play.word ?? 0) : null} />
          {ayah.transliteration && (
            <ThemedText variant="body" color="textSecondary" style={{ fontSize: 14 }}>
              {ayah.transliteration}
            </ThemedText>
          )}
          {ayah.translation ? (
            <ThemedText variant="translation" style={styles.translation}>
              {ayah.translation}
            </ThemedText>
          ) : translationPending ? (
            <ThemedText variant="caption" color="textSecondary">
              {t('feed.translationPending')}
            </ThemedText>
          ) : null}
        </View>

        <Divider />

        <View style={styles.metaRow}>
          {credit && ayah.translation ? (
            <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
              {t('ayah.translationBy', { name: credit.name })}
            </ThemedText>
          ) : (
            <View />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: memorizing }}
            onPress={() => {
              if (!memorizing) {
                addToMemorize(verseId, firstDue(dayKey(new Date())));
                showToast(t('feed.memorizeAdded'));
              }
            }}
            style={[styles.memorize, { borderColor: colors.border }, memorizing && { backgroundColor: colors.surface }]}>
            <ThemedText variant="caption" style={{ fontSize: 12 }}>
              {memorizing ? t('ayah.memorizing') : t('ayah.memorize')}
            </ThemedText>
          </Pressable>
        </View>

        <TafsirCard verseKey={ayah.key} />
      </ScrollView>

      <View style={styles.actions}>
        <PillButton
          label={active ? t('common.stop') : t('common.listen')}
          icon={active ? 'stop' : 'play'}
          height={54}
          style={styles.flex}
          onPress={() => (active ? stopPlayback() : playAyah(ayah, reciter))}
        />
        <PillButton
          label={t('ayah.shareImage')}
          variant="outline"
          height={54}
          style={styles.flex}
          onPress={() => router.push({ pathname: '/share/[id]', params: { id: String(verseId) } })}
        />
      </View>
      {play.status === 'error' && (
        <ThemedText variant="caption" color="textSecondary" style={styles.error}>
          {t('feed.audioError')}
        </ThemedText>
      )}
      <ToastHost />
    </SafeAreaView>
  );
}

function TafsirCard({ verseKey }: { verseKey: string }) {
  const colors = useTheme();
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState(false);
  const tafsir = useTafsir(verseKey, attempt);
  return (
    <View style={[styles.tafsir, { backgroundColor: colors.surface }]}>
      <ThemedText variant="label" style={{ fontSize: 13 }}>
        {t('ayah.tafsir')} · {t('ayah.tafsirSource')}
      </ThemedText>
      {tafsir.status === 'loading' && (
        <View style={styles.row}>
          <ActivityIndicator color={colors.textSecondary} />
          <ThemedText variant="caption" color="textSecondary">
            {t('ayah.tafsirLoading')}
          </ThemedText>
        </View>
      )}
      {tafsir.status === 'error' && (
        <Pressable accessibilityRole="button" onPress={() => setAttempt((a) => a + 1)}>
          <ThemedText variant="body" color="textSecondary" style={{ fontSize: 14 }}>
            {t('common.offline')}
          </ThemedText>
          <ThemedText variant="label" style={styles.link}>
            {t('common.retry')}
          </ThemedText>
        </Pressable>
      )}
      {tafsir.status === 'ready' &&
        (tafsir.paragraphs.length === 0 ? (
          <ThemedText variant="body" color="textSecondary" style={{ fontSize: 14 }}>
            {t('ayah.tafsirEmpty')}
          </ThemedText>
        ) : (
          <>
            {(open ? tafsir.paragraphs : tafsir.paragraphs.slice(0, 1)).map((p, i) => (
              <ThemedText key={i} variant="body" color="textSecondary" style={styles.tafsirText} numberOfLines={open ? undefined : 5}>
                {p}
              </ThemedText>
            ))}
            <Pressable accessibilityRole="button" onPress={() => setOpen((o) => !o)} hitSlop={8}>
              <ThemedText variant="label" style={styles.link}>
                {open ? t('ayah.showLess') : t('ayah.readFullTafsir')}
              </ThemedText>
            </Pressable>
          </>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerWrap: { paddingHorizontal: 14 },
  content: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.lg, gap: 22 },
  block: { gap: 12 },
  translation: { fontSize: 18, lineHeight: 26 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  memorize: { height: 32, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, justifyContent: 'center' },
  tafsir: { padding: 18, borderRadius: Radius.md, gap: Spacing.sm },
  tafsirText: { fontSize: 14, lineHeight: 21 },
  link: { fontSize: 13, textDecorationLine: 'underline', marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, paddingTop: Spacing.sm },
  flex: { flex: 1, paddingHorizontal: Spacing.sm },
  error: { textAlign: 'center', paddingBottom: Spacing.sm },
});
