import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { AyahText } from '@/components/ayah-text';
import { ThemedText } from '@/components/themed-text';
import { CircleButton } from '@/components/ui';
import { playAyah, stopPlayback, usePlaybackFor } from '@/audio/player';
import { Spacing } from '@/constants/theme';
import { reference, type Ayah } from '@/data/ayat';
import { ARABIC_SCALE, settings, useSetting } from '@/data/settings';
import { toggleLiked, toggleSaved, useIsLiked, useIsSaved } from '@/data/user-db';
import { clampLines, FIT_STEPS, lastStep, startStep, TRANSLATION_LINE_HEIGHT } from '@/feed/fit';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

type Props = {
  ayah: Ayah;
  width: number;
  height: number;
  /**
   * 'rail' = For you: room is kept beside the text for the action buttons, which the feed draws
   * once over the list so they stay still while the ayat scroll. 'plain' = In order (actions sit
   * below the list).
   */
  layout: 'rail' | 'plain';
  /** In order: the next verse key, shown in the reference line. */
  nextKey?: string | null;
  translationPending: boolean;
  onDoubleTap: (ayah: Ayah) => void;
};

const PAD_V = Spacing.md;
const GAP = 24;

/**
 * One ayah filling one screen. It starts at a size picked from the length of the Arabic, steps
 * down while the content overflows, and only at the smallest size shortens the text, with a
 * "Read the full ayah" link to the detail screen. Content stays invisible until it fits.
 */
export function AyahPage(props: Props) {
  const { ayah, width, height, layout, nextKey, translationPending } = props;
  const colors = useTheme();
  const router = useRouter();
  const scale = ARABIC_SCALE[useSetting('arabicSize')];
  const play = usePlaybackFor(ayah.id);
  const [fit, setFit] = useState(() => ({
    step: startStep(ayah.text.length),
    clamp: null as null | { arabicLines: number; translationLines: number },
    settled: false,
  }));
  const lastTap = useRef(0);

  const available = height - PAD_V * 2;
  const sizes = FIT_STEPS[fit.step];
  const arabicSize = Math.round(sizes.arabic * (layout === 'plain' ? 44 / 42 : 1) * scale);
  const translationSize = sizes.translation;

  const onContentLayout = (e: LayoutChangeEvent) => {
    if (fit.settled) return;
    const h = e.nativeEvent.layout.height;
    if (h <= available + 0.5 || fit.clamp) {
      setFit((f) => ({ ...f, settled: true }));
    } else if (fit.step < lastStep()) {
      setFit((f) => ({ ...f, step: f.step + 1 }));
    } else {
      // Room kept for the reference, the gaps, transliteration and the "Read the full ayah" button.
      const reserved = 18 + GAP * 3 + 44 + (ayah.transliteration ? 40 : 0) + (layout === 'plain' ? 64 : 0);
      setFit((f) => ({ ...f, clamp: clampLines(available / scale, reserved / scale, f.step) }));
    }
  };

  const onTextPress = () => {
    const now = Date.now();
    if (now - lastTap.current < 320) {
      lastTap.current = 0;
      props.onDoubleTap(ayah);
    } else {
      lastTap.current = now;
    }
  };

  const openDetail = () => router.push({ pathname: '/ayah/[id]', params: { id: String(ayah.id) } });
  const ref = reference(ayah);
  const refLine = layout === 'plain' && nextKey ? t('feed.next', { ref, key: nextKey }) : ref;

  const content = (
    <View onLayout={onContentLayout} style={[styles.content, { opacity: fit.settled ? 1 : 0 }]}>
      {layout === 'plain' && (
        <View style={[styles.number, { borderColor: colors.border }]} accessibilityLabel={t('feed.ayahNumber', { n: ayah.ayah })}>
          <ThemedText variant="label" style={{ fontSize: 13 }}>
            {ayah.ayah}
          </ThemedText>
        </View>
      )}
      <Pressable onPress={onTextPress} accessibilityHint={t('learn.hint')} style={styles.textBlock}>
        <AyahText
          text={ayah.text}
          size={arabicSize}
          activeWord={play.status === 'playing' ? (play.word ?? 0) : null}
          numberOfLines={fit.clamp?.arabicLines}
        />
        {ayah.transliteration && (
          <ThemedText variant="caption" color="textSecondary" style={styles.centered} numberOfLines={fit.clamp ? 2 : undefined}>
            {ayah.transliteration}
          </ThemedText>
        )}
        {ayah.translation ? (
          <ThemedText
            variant="translation"
            style={[styles.centered, { fontSize: translationSize, lineHeight: translationSize * TRANSLATION_LINE_HEIGHT }]}
            numberOfLines={fit.clamp?.translationLines}>
            {ayah.translation}
          </ThemedText>
        ) : (
          translationPending && (
            <ThemedText variant="caption" color="textSecondary">
              {t('feed.translationPending')}
            </ThemedText>
          )
        )}
      </Pressable>
      <ThemedText variant="caption" color="textSecondary" style={styles.centered}>
        {refLine}
      </ThemedText>
      {fit.clamp && (
        <Pressable accessibilityRole="link" onPress={openDetail} style={[styles.readFull, { borderColor: colors.border }]}>
          <ThemedText variant="label" style={{ fontSize: 14 }}>
            {t('feed.readFull')}
          </ThemedText>
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={[styles.page, { width, height }]}>
      <View style={[styles.column, layout === 'plain' && styles.plainColumn]}>{content}</View>
      {layout === 'rail' && <View style={styles.railSpace} />}
    </View>
  );
}

/**
 * Listen, like, save, read more and share for the ayah on screen. The feed draws it once, fixed
 * beside the list, so only the ayat move when scrolling; it follows whichever ayah is showing.
 */
export function ActionRail({ ayah, onShare, onEnd }: { ayah: Ayah; onShare: (ayah: Ayah) => void; onEnd: () => void }) {
  const router = useRouter();
  const reciter = useSetting('reciter');
  const saved = useIsSaved(ayah.id);
  const liked = useIsLiked(ayah.id);
  const play = usePlaybackFor(ayah.id);
  const active = play.status === 'playing' || play.status === 'loading';
  const listen = () => {
    if (active) stopPlayback();
    else
      playAyah(ayah, reciter, () => {
        if (settings.get().autoplay) onEnd();
      });
  };
  return (
    <View style={styles.rail}>
      <CircleButton
        icon={active ? 'stop' : 'play'}
        label={play.status === 'playing' ? t('common.stop') : t('common.listen')}
        primary
        busy={play.status === 'loading'}
        onPress={listen}
      />
      <CircleButton
        icon="heart"
        label={liked ? t('common.unlike') : t('common.like')}
        active={liked}
        onPress={() => toggleLiked(ayah.id)}
      />
      <CircleButton
        icon="bookmark"
        label={saved ? t('common.unsave') : t('common.save')}
        active={saved}
        onPress={() => toggleSaved(ayah.id)}
      />
      <CircleButton
        icon="book"
        label={t('common.readMore')}
        onPress={() => router.push({ pathname: '/ayah/[id]', params: { id: String(ayah.id) } })}
      />
      <CircleButton icon="share" label={t('common.share')} onPress={() => onShare(ayah)} />
    </View>
  );
}

const RAIL_BUTTON = 48;

const styles = StyleSheet.create({
  page: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: PAD_V },
  column: { flex: 1, justifyContent: 'center', paddingStart: Spacing.sm, paddingEnd: 6 },
  plainColumn: { paddingHorizontal: Spacing.md },
  content: { alignItems: 'center', gap: GAP },
  textBlock: { alignItems: 'center', gap: GAP, alignSelf: 'stretch' },
  centered: { textAlign: 'center' },
  rail: { gap: 14 },
  railSpace: { width: RAIL_BUTTON, marginStart: Spacing.sm },
  number: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  readFull: { height: 44, paddingHorizontal: Spacing.md, borderRadius: 22, borderWidth: 1, justifyContent: 'center' },
});
