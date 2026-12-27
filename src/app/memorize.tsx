import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AyahText } from '@/components/ayah-text';
import { Icon } from '@/components/icon';
import { QuranText } from '@/components/quran-text';
import { ThemedText } from '@/components/themed-text';
import { showToast, ToastHost } from '@/components/toast';
import { IconButton, IconSpacer, PillButton } from '@/components/ui';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { reference } from '@/data/ayat';
import { verseIdsForKeys } from '@/data/content-db';
import { updateSettings, useSetting } from '@/data/settings';
import { useAyah } from '@/data/use-ayat';
import { addToMemorize, memorizeQueue, updateMemorize } from '@/data/user-db';
import { dayKey } from '@/feed/order';
import { FIT_STEPS, startStep } from '@/feed/fit';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import {
  againTomorrow,
  firstDue,
  hiddenWords,
  knewIt,
  memorizeSession,
  nextBlank,
  STAGES,
  STARTER_KEYS,
  wordBank,
  type SessionItem,
} from '@/memorize/schedule';
import { daysBetween } from '@/progress/days';

/**
 * F3 · Memorize. The session is fixed when the screen opens, so answering one ayah doesn't
 * reshuffle the rest: the reviews due today first (each answer moves the ayah to its next review
 * day), then the rest of the list to practise, round and round, so there is always something to
 * say from memory. With nothing added yet it offers Al-Fatihah and the last three surahs.
 */
export default function MemorizeScreen() {
  const router = useRouter();
  const colors = useTheme();
  const db = useSQLiteContext();
  const [today] = useState(() => dayKey(new Date()));
  const [session] = useState<readonly SessionItem[]>(() => {
    const items = memorizeSession(memorizeQueue.get(), today);
    if (items.length) return items;
    return verseIdsForKeys(db, STARTER_KEYS).map((verseId) => ({
      verseId,
      stage: 0,
      kind: 'starter' as const,
      due: today,
      learned: false,
    }));
  });
  const dueCount = session.filter((s) => s.kind === 'due').length;
  const [index, setIndex] = useState(0);
  const item = session.length ? session[index % session.length] : null;
  const added = memorizeQueue.useValue((q) => (item ? q.find((m) => m.verseId === item.verseId) : undefined));

  const next = () => setIndex((i) => i + 1);
  const answer = (knew: boolean) => {
    if (!item) return;
    const review = knew ? knewIt(item.stage, today) : againTomorrow(item.stage, today);
    updateMemorize(item.verseId, review.stage, review.due, review.learned);
    if (review.learned) showToast(t('learn.learned'));
    next();
  };
  const memorize = () => {
    if (!item) return;
    if (addToMemorize(item.verseId, firstDue(today))) showToast(t('feed.memorizeAdded'));
    next();
  };

  // A due review counts only on its first pass; after that it's practice like the rest.
  const kind = item?.kind === 'due' && index >= dueCount ? 'practice' : item?.kind;
  let status = '';
  if (item && kind === 'due') {
    status = dueCount > 1 ? t('learn.reviewOf', { n: index + 1, total: dueCount }) : '';
  } else if (item && kind === 'starter') {
    status = t('learn.starter');
  } else if (item) {
    const days = daysBetween(today, added?.due ?? item.due);
    const when =
      (added?.learned ?? item.learned)
        ? t('learn.practiceLearned')
        : days <= 0
          ? t('learn.practiceToday')
          : days === 1
            ? t('learn.practiceTomorrow')
            : t('learn.practiceDays', { n: days });
    status = dueCount && index === dueCount ? `${t('learn.allDone')} · ${when}` : when;
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <IconButton icon="back" label={t('common.back')} onPress={() => router.back()} />
        {added && (
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <ThemedText variant="caption" style={{ fontSize: 12, fontFamily: Fonts.semibold, color: colors.onAccent }}>
              {t('learn.badge', { n: daysBetween(dayKey(new Date(added.addedAt)), today) + 1 })}
            </ThemedText>
          </View>
        )}
        <IconSpacer />
      </View>

      {item && (
        <Review
          key={index}
          item={item}
          status={status}
          actions={
            kind === 'due' ? (
              <View style={styles.row}>
                <PillButton label={t('learn.again')} variant="outline" onPress={() => answer(false)} style={{ flex: 1 }} />
                <PillButton label={t('learn.knew')} onPress={() => answer(true)} style={{ flex: 1 }} />
              </View>
            ) : kind === 'starter' && !added ? (
              <View style={styles.row}>
                <PillButton label={t('learn.next')} variant="outline" onPress={next} style={{ flex: 1 }} />
                <PillButton label={t('learn.add')} onPress={memorize} style={{ flex: 1 }} />
              </View>
            ) : (
              <PillButton label={t('learn.next')} onPress={next} />
            )
          }
        />
      )}
      <ToastHost />
    </SafeAreaView>
  );
}

function Review({ item, status, actions }: { item: SessionItem; status: string; actions: ReactNode }) {
  const colors = useTheme();
  const { ayah } = useAyah(item.verseId);
  const hints = useSetting('memorizeHints');
  const [revealed, setRevealed] = useState(false);
  /** Blanks filled from the word tiles, and the tiles used for them. */
  const [filled, setFilled] = useState<ReadonlySet<number>>(new Set());
  const [used, setUsed] = useState<ReadonlySet<number>>(new Set());
  const [wrong, setWrong] = useState<number | null>(null);
  if (!ayah) return <View style={{ flex: 1 }} />;

  const tokens = ayah.text.split(' ');
  const blanks = hiddenWords(tokens, ayah.id, item.stage);
  const hidden = revealed ? undefined : new Set([...blanks].filter((i) => !filled.has(i)));
  // Screen readers hear "Hidden word" in place of each blank instead of the hidden text.
  const spoken = hidden ? tokens.map((w, i) => (hidden.has(i) ? t('learn.hiddenWord') : w)).join(' ') : undefined;
  const size = Math.min(34, FIT_STEPS[startStep(ayah.text.length)].arabic);
  const canHint = !revealed && blanks.size > 0;

  const tap = (tile: number) => {
    const blank = nextBlank(blanks, filled);
    if (blank === null || used.has(tile)) return;
    // Any tile with the same word fills the blank, so a word that appears twice works either way.
    if (tokens[tile] !== tokens[blank]) {
      setWrong(tile);
      setTimeout(() => setWrong((w) => (w === tile ? null : w)), 700);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      AccessibilityInfo.announceForAccessibility(t('learn.notThisWord'));
      return;
    }
    const nowFilled = new Set(filled).add(blank);
    setFilled(nowFilled);
    setUsed(new Set(used).add(tile));
    Haptics.selectionAsync().catch(() => {});
    if (nowFilled.size === blanks.size) setRevealed(true);
  };

  return (
    <>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.card} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 4, alignItems: 'center' }}>
          {!!status && (
            <ThemedText variant="caption" color="textSecondary" style={styles.center}>
              {status}
            </ThemedText>
          )}
          <ThemedText variant="caption" color="textSecondary" style={styles.center}>
            {hints && canHint ? t('learn.tapWord') : t('learn.prompt')}
          </ThemedText>
        </View>
        <AyahText text={ayah.text} size={size} hidden={hidden} accessibilityLabel={spoken} />
        {hints && canHint && (
          <View style={styles.bank}>
            {wordBank(blanks, ayah.id).map((tile) => {
              const gone = used.has(tile);
              return (
                <Pressable
                  key={tile}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: gone }}
                  accessibilityLanguage="ar"
                  disabled={gone}
                  onPress={() => tap(tile)}
                  style={({ pressed }) => [
                    styles.tile,
                    { borderColor: colors.border, backgroundColor: colors.surface },
                    gone && { opacity: 0.25 },
                    wrong === tile && { borderColor: colors.textSecondary, opacity: 0.45 },
                    pressed && { opacity: 0.6 },
                  ]}>
                  <QuranText size={22} style={{ lineHeight: 34 }}>
                    {tokens[tile]}
                  </QuranText>
                </Pressable>
              );
            })}
          </View>
        )}
        {revealed && ayah.translation && (
          <ThemedText variant="body" style={[styles.center, { fontFamily: Fonts.medium }]}>
            {ayah.translation}
          </ThemedText>
        )}
        <ThemedText variant="caption" color="textSecondary">
          {reference(ayah)}
        </ThemedText>
        {item.kind !== 'starter' && (
          <View style={styles.stages} accessibilityLabel={t('common.stepOf', { n: item.stage + 1, total: STAGES })}>
            {Array.from({ length: STAGES }, (_, i) => (
              <View key={i} style={[styles.stage, { backgroundColor: i <= item.stage ? colors.accent : colors.border }]} />
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.actions}>
        {canHint && (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: hints }}
            onPress={() => updateSettings({ memorizeHints: !hints })}
            style={styles.check}>
            <View
              style={[
                styles.box,
                hints ? { backgroundColor: colors.accent, borderColor: colors.accent } : { borderColor: colors.textSecondary },
              ]}>
              {hints && <Icon name="check" color={colors.onAccent} size={14} />}
            </View>
            <ThemedText variant="body" style={{ fontSize: 14 }}>
              {t('learn.hints')}
            </ThemedText>
          </Pressable>
        )}
        {!revealed && <PillButton label={t('learn.reveal')} variant="outline" onPress={() => setRevealed(true)} />}
        {actions}
        <ThemedText variant="caption" color="textSecondary" style={[styles.center, { fontSize: 12, marginTop: 4 }]}>
          {t('learn.hint')}
        </ThemedText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: Spacing.md, paddingBottom: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: -6 },
  badge: { height: 32, paddingHorizontal: 12, borderRadius: 16, justifyContent: 'center' },
  card: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 26, paddingHorizontal: 12, paddingVertical: Spacing.lg },
  center: { textAlign: 'center' },
  stages: { flexDirection: 'row', gap: 6 },
  stage: { width: 22, height: 4, borderRadius: 2 },
  bank: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  tile: { minHeight: 44, paddingHorizontal: 14, borderRadius: Radius.md, borderWidth: 1, justifyContent: 'center' },
  actions: { gap: 10, paddingHorizontal: 8 },
  row: { flexDirection: 'row', gap: 10 },
  check: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: 10, minHeight: 44 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
