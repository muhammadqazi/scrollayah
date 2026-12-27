import * as Haptics from 'expo-haptics';
import { Redirect, useFocusEffect, useIsFocused, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { AppState, FlatList, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { reciterName } from '@/audio/reciter-name';
import { playAyah, playback, stopPlayback } from '@/audio/player';
import { findReciter } from '@/audio/reciters';
import { ActionRail, AyahPage } from '@/components/ayah-page';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { showToast } from '@/components/toast';
import { CircleButton, IconButton } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { loadAyah, surahOf, surahTitle, type Ayah } from '@/data/ayat';
import { verseIdsForKeys } from '@/data/content-db';
import {
  inOrderVerse,
  loadForYouPlace,
  saveForYouPlace,
  saveInOrderVerse,
  settings,
  useSetting,
} from '@/data/settings';
import { useAyah } from '@/data/use-ayat';
import {
  addToMemorize,
  getPref,
  openReadingLog,
  readingLog,
  recordRead,
  setPrefs,
  toggleSaved,
  useIsSaved,
} from '@/data/user-db';
import { FEELINGS, isFeeling } from '@/feed/feelings';
import { dailyOrder, dayKey, forYouStartIndex, inOrderStartIndex, mushafOrder } from '@/feed/order';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { firstDue } from '@/memorize/schedule';
import { khatmPercent, TOTAL_VERSES } from '@/progress/days';

/** Seconds an ayah must stay on screen to count as read. */
const READ_AFTER_MS = 2000;

/** Today's date key, refreshed when the app comes back to the foreground or the screen regains focus. */
function useToday(): string {
  const [day, setDay] = useState(() => dayKey(new Date()));
  useFocusEffect(useCallback(() => setDay(dayKey(new Date())), []));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setDay(dayKey(new Date())));
    return () => sub.remove();
  }, []);
  return day;
}

export default function FeedScreen() {
  const onboarded = useSetting('onboarded');
  const mode = useSetting('feedMode');
  const feeling = useSetting('feeling');
  const day = useToday();
  useEffect(() => openReadingLog(day), [day]);

  if (!onboarded) return <Redirect href="/onboarding" />;
  const feelingKey = mode === 'forYou' && isFeeling(feeling) ? feeling : null;
  return <Feed key={`${mode}:${feelingKey ?? ''}:${day}`} mode={mode} feeling={feelingKey} day={day} />;
}

type FeedProps = { mode: 'forYou' | 'inOrder'; feeling: keyof typeof FEELINGS | null; day: string };

function Feed({ mode, feeling, day }: FeedProps) {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const goal = useSetting('goal');
  const todayCount = readingLog.useValue((l) => (l?.today.day === day ? l.today.ids.length : 0));
  const inOrderRead = readingLog.useValue((l) => l?.inOrderRead ?? 0);

  const [ids] = useState<number[]>(() =>
    feeling ? verseIdsForKeys(db, FEELINGS[feeling]) : mode === 'inOrder' ? mushafOrder(TOTAL_VERSES) : dailyOrder(day, TOTAL_VERSES),
  );
  const [startIndex] = useState(() =>
    feeling
      ? 0
      : mode === 'inOrder'
        ? inOrderStartIndex(inOrderVerse.get(), ids.length)
        : forYouStartIndex(loadForYouPlace(), day, ids.length),
  );
  const [current, setCurrent] = useState(startIndex);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const listRef = useRef<FlatList<number>>(null);

  const currentId = ids[current];
  // Only the visible feed counts reads: not while another screen covers it (e.g. the app opened on Memorize).
  const focused = useIsFocused();

  // Remember the place and count the ayah as read once it has stayed on screen a moment.
  useEffect(() => {
    if (currentId == null) return;
    if (mode === 'inOrder') saveInOrderVerse(currentId);
    else if (!feeling) saveForYouPlace(day, current);
    if (!focused) return;
    const timer = setTimeout(() => {
      const before = readingLog.get()?.today.ids.length ?? 0;
      if (!recordRead(day, currentId, mode === 'inOrder')) return;
      const { goal: target, endAtGoal } = settings.get();
      if (endAtGoal && before < target && before + 1 >= target && getPref('done.shownDay') !== day) {
        setPrefs([['done.shownDay', day]]);
        stopPlayback();
        router.push('/done');
      }
    }, READ_AFTER_MS);
    return () => clearTimeout(timer);
  }, [currentId, current, day, feeling, mode, router, focused]);

  // Stop a recitation when its ayah scrolls away.
  useEffect(() => {
    const playing = playback.get().verseId;
    if (playing != null && playing !== currentId) stopPlayback();
  }, [currentId]);

  useFocusEffect(useCallback(() => () => stopPlayback(), []));

  // Created once: FlatList doesn't allow these to change after mount.
  const [viewability] = useState(() => [
    {
      viewabilityConfig: { itemVisiblePercentThreshold: 60 },
      onViewableItemsChanged: ({ viewableItems }: { viewableItems: { index?: number | null; isViewable: boolean }[] }) => {
        const first = viewableItems.find((v) => v.isViewable && v.index != null);
        if (first?.index != null) setCurrent(first.index);
      },
    },
  ]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (size && Math.abs(size.height - height) <= 1 && Math.abs(size.width - width) <= 1) return;
    setSize({ width, height });
    // Pages are as tall as the list, so when the list changes size after the first layout the old
    // offset lands between two pages. Put the current page back in place.
    if (size) requestAnimationFrame(() => listRef.current?.scrollToOffset({ offset: current * height, animated: false }));
  };

  const memorize = (ayah: Ayah) => {
    const added = addToMemorize(ayah.id, firstDue(day));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast(added ? t('feed.memorizeAdded') : t('feed.memorizeAlready'));
  };

  const share = (ayah: Ayah) => router.push({ pathname: '/share/[id]', params: { id: String(ayah.id) } });

  /** Auto-play: move to the next ayah and recite it. */
  const playNext = (fromIndex: number) => {
    const next = fromIndex + 1;
    if (next >= ids.length) return;
    listRef.current?.scrollToIndex({ index: next, animated: true });
    const ayah = loadAyah(db, ids[next], 0, false);
    if (ayah) playAyah(ayah, settings.get().reciter, () => settings.get().autoplay && playNext(next));
  };

  const currentSurah = mode === 'inOrder' && currentId ? surahOf(db, loadAyah(db, currentId, 0, false)?.surah ?? 1) : null;
  const surahName = currentSurah ? surahTitle(currentSurah) : null;
  const title = feeling ? t(`feeling.${feeling}`) : mode === 'inOrder' ? t('feed.inOrder') : t('feed.forYou');
  const subtitle = feeling
    ? `${current + 1} / ${ids.length}`
    : mode === 'inOrder'
      ? surahName
      : t('feed.today', { n: Math.min(todayCount, goal), goal });

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <IconButton icon="menu" label={t('common.openMenu')} onPress={() => router.push('/menu')} />
        <View style={styles.headerTitle} accessibilityRole="header">
          <ThemedText variant="label" style={{ fontSize: 13 }}>
            {title}
          </ThemedText>
          {subtitle ? (
            <ThemedText variant="caption" color="textSecondary">
              {subtitle}
            </ThemedText>
          ) : null}
        </View>
        <IconButton icon="search" label={t('common.search')} size={21} onPress={() => router.push('/search')} />
      </View>

      {mode === 'inOrder' && <OrderProgress read={inOrderRead} position={(currentId ?? 1)} />}

      <View style={styles.list} onLayout={onLayout}>
        {size && (
          <FlatList
            ref={listRef}
            data={ids}
            keyExtractor={String}
            renderItem={({ item, index }) => (
              <FeedPage
                id={item}
                width={size.width}
                height={size.height}
                layout={mode === 'inOrder' ? 'plain' : 'rail'}
                nextKey={mode === 'inOrder' && ids[index + 1] ? loadAyah(db, ids[index + 1], 0, false)?.key : null}
                onDoubleTap={memorize}
              />
            )}
            getItemLayout={(_, index) => ({ length: size.height, offset: size.height * index, index })}
            initialScrollIndex={startIndex}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            decelerationRate="fast"
            contentInsetAdjustmentBehavior="never"
            automaticallyAdjustContentInsets={false}
            windowSize={3}
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            removeClippedSubviews
            viewabilityConfigCallbackPairs={viewability}
          />
        )}
        {mode !== 'inOrder' && currentId != null && (
          <FeedRail id={currentId} onShare={share} onEnd={() => playNext(current)} />
        )}
      </View>

      {mode === 'inOrder' ? (
        currentId != null && <OrderActions id={currentId} onShare={share} onEnd={() => playNext(current)} />
      ) : (
        <BottomHint currentId={currentId ?? null} />
      )}
    </SafeAreaView>
  );
}

function FeedPage(props: Omit<ComponentProps<typeof AyahPage>, 'ayah' | 'translationPending'> & { id: number }) {
  const { id, ...rest } = props;
  const { ayah, translationPending } = useAyah(id);
  const scale = useSetting('arabicSize');
  if (!ayah) return <View style={{ width: rest.width, height: rest.height }} />;
  return (
    <AyahPage
      key={`${scale}:${rest.width}x${rest.height}:${ayah.translation ? 1 : 0}${ayah.transliteration ? 1 : 0}`}
      ayah={ayah}
      translationPending={translationPending}
      {...rest}
    />
  );
}

/** For you and feelings: the action buttons, fixed beside the list for the ayah on screen. */
function FeedRail({ id, onShare, onEnd }: { id: number; onShare: (a: Ayah) => void; onEnd: () => void }) {
  const { ayah } = useAyah(id);
  if (!ayah) return null;
  return (
    <View style={styles.rail} pointerEvents="box-none">
      <ActionRail ayah={ayah} onShare={onShare} onEnd={onEnd} />
    </View>
  );
}

/** In order: how much of the Quran has been read, and where this ayah sits. */
function OrderProgress({ read, position }: { read: number; position: number }) {
  const colors = useTheme();
  const pct = khatmPercent(read);
  return (
    <View style={styles.progress}>
      <View style={[styles.track, { backgroundColor: colors.divider }]}>
        <View style={{ width: `${Math.max(pct, read > 0 ? 1 : 0)}%`, backgroundColor: colors.accent, borderRadius: 2 }} />
      </View>
      <View style={styles.progressRow}>
        <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
          {t('feed.scrolled', { pct })}
        </ThemedText>
        <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
          {t('feed.position', { n: position, total: 6236 })}
        </ThemedText>
      </View>
    </View>
  );
}

/** In order: listen, save, read more and share for the ayah on screen. */
function OrderActions({ id, onShare, onEnd }: { id: number; onShare: (a: Ayah) => void; onEnd: () => void }) {
  const router = useRouter();
  const { ayah } = useAyah(id);
  const saved = useIsSaved(id);
  const reciter = useSetting('reciter');
  const status = playback.useValue((p) => (p.verseId === id ? p.status : 'idle'));
  if (!ayah) return null;
  const busy = status === 'loading';
  const active = status === 'playing' || busy;
  return (
    <View style={styles.orderActions}>
      <CircleButton
        size={52}
        primary
        icon={active ? 'stop' : 'play'}
        busy={busy}
        label={active ? t('common.stop') : t('common.listen')}
        onPress={() => (active ? stopPlayback() : playAyah(ayah, reciter, () => settings.get().autoplay && onEnd()))}
      />
      <CircleButton size={52} icon="bookmark" active={saved} label={saved ? t('common.unsave') : t('common.save')} onPress={() => toggleSaved(id)} />
      <CircleButton
        size={52}
        icon="book"
        label={t('common.readMore')}
        onPress={() => router.push({ pathname: '/ayah/[id]', params: { id: String(id) } })}
      />
      <CircleButton size={52} icon="share" label={t('common.share')} onPress={() => onShare(ayah)} />
    </View>
  );
}

/** "Swipe up", or the recitation's progress while the ayah on screen is being recited. */
function BottomHint({ currentId }: { currentId: number | null }) {
  const colors = useTheme();
  const reciter = findReciter(useSetting('reciter'));
  const p = playback.useValue((s) => (s.verseId === currentId && s.status !== 'idle' ? s : null));
  if (p && p.status !== 'error') {
    const fmt = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;
    const fraction = p.length > 0 ? Math.min(1, p.position / p.length) : 0;
    const long = p.length >= 60;
    return (
      <View style={styles.reciting} accessibilityLabel={`${t('feed.reciting')} · ${reciterName(reciter)}`}>
        <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }} numberOfLines={1}>
          {reciterName(reciter)}
        </ThemedText>
        <View style={[styles.recitingTrack, { backgroundColor: colors.border }]}>
          <View style={{ width: `${fraction * 100}%`, backgroundColor: colors.text }} />
        </View>
        {!long && (
          <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
            {fmt(p.position)} / {fmt(p.length)}
          </ThemedText>
        )}
      </View>
    );
  }
  if (p?.status === 'error') {
    return (
      <View style={styles.hint}>
        <ThemedText variant="caption" color="textSecondary">
          {t('feed.audioError')}
        </ThemedText>
      </View>
    );
  }
  return (
    <View style={styles.hint} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Icon name="chevronUp" color={colors.textSecondary} size={18} />
      <ThemedText variant="caption" color="textSecondary" style={{ fontSize: 12 }}>
        {t('feed.swipeUp')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md },
  headerTitle: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm, flexShrink: 1 },
  list: { flex: 1 },
  // Lines up with each page's empty rail column (same padding, centred like the page).
  rail: { position: 'absolute', top: 0, bottom: 0, end: Spacing.md, justifyContent: 'center' },
  progress: { marginHorizontal: Spacing.lg, marginTop: 10, gap: Spacing.sm },
  track: { height: 4, borderRadius: 2, flexDirection: 'row', overflow: 'hidden' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between' },
  orderActions: { flexDirection: 'row', justifyContent: 'center', gap: 12, paddingBottom: Spacing.md, paddingTop: Spacing.sm },
  hint: { alignItems: 'center', gap: 6, paddingBottom: Spacing.md, paddingTop: Spacing.xs, minHeight: 44 },
  reciting: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, minHeight: 44 },
  recitingTrack: { flex: 1, height: 2, flexDirection: 'row' },
});
