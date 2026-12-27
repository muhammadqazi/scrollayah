import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  PixelRatio,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { reciterName } from '@/audio/reciter-name';
import { ayahClip } from '@/audio/player';
import { findReciter } from '@/audio/reciters';
import { AyahText } from '@/components/ayah-text';
import { BrandMark } from '@/components/brand-mark';
import { CardBackground } from '@/components/card-background';
import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { showToast, ToastHost } from '@/components/toast';
import { Chip, Header, IconButton, IconSpacer } from '@/components/ui';
import { CardBackgrounds, cardBackground, Colors, Fonts, Spacing, SwatchEdge, type CardBackgroundId } from '@/constants/theme';
import { reference } from '@/data/ayat';
import { updateSettings, useSetting } from '@/data/settings';
import { translationInfo } from '@/data/translations';
import { useAyah } from '@/data/use-ayat';
import { FIT_STEPS, startStep } from '@/feed/fit';
import { useTheme } from '@/hooks/use-theme';
import { t, type MessageKey } from '@/i18n';
import VideoComposer, { type ComposeFrame } from '../../../modules/video-composer/src/VideoComposerModule';

type Format = 'post' | 'story';
type Kind = 'image' | 'video';
/** Height over width. The card keeps this shape and only grows taller when a long ayah needs it. */
const RATIO: Record<Format, number> = { post: 5 / 4, story: 16 / 9 };
const WIDTH: Record<Format, number> = { post: 272, story: 228 };
/** Card type is the feed's sizes scaled to the card (42 → 30 at the largest, as in the design). */
const CARD_SCALE = 0.72;
/** Video width in pixels; the height follows the card (9:16, taller for a long ayah). */
const VIDEO_WIDTH = 1080;

/** What a screen reader calls each background. */
const BACKGROUND_NAME: Record<CardBackgroundId, MessageKey> = {
  black: 'share.blackCard',
  graphite: 'share.bgGraphite',
  moonlight: 'share.bgMoonlight',
  patternDark: 'share.bgPatternDark',
  white: 'share.whiteCard',
  paper: 'share.bgPaper',
  mist: 'share.bgMist',
  patternLight: 'share.bgPatternLight',
};

/** Resolves after React has drawn the latest state, so a capture sees it. */
const nextPaint = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/**
 * S1 · Share an ayah as an image, or S2 · as a video with the recitation. Both are made on the
 * phone; nothing is uploaded. Video needs the app's own native module, so Expo Go shows image only.
 * With a Quran.com reciter each word lights up as it's recited; other reciters get a still card.
 */
export default function ShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useTheme();
  // Padding from the window's insets: the native SafeAreaView lost them under a very tall card (2:282).
  const insets = useSafeAreaInsets();
  const translation = useSetting('translation');
  const reciterId = useSetting('reciter');
  const { ayah } = useAyah(Number(id));
  const card = useRef<ComponentRef<typeof View>>(null);
  const background = useSetting('shareBackground');
  const logo = useSetting('shareLogo');
  const [format, setFormat] = useState<Format>('post');
  const [arabicOnly, setArabicOnly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<Kind>('image');
  /** The word lit while video frames are captured (0: none yet). */
  const [videoWord, setVideoWord] = useState<number | null>(null);
  const [making, setMaking] = useState(false);
  const cardSize = useRef({ width: 0, height: 0 });
  /** The last video made, and the choices it was made with. */
  const made = useRef<{ key: string; uri: string } | null>(null);

  if (!ayah) return <View style={{ flex: 1, backgroundColor: colors.surface }} />;

  const dark = cardBackground(background).tone === 'dark';
  const fg = dark ? Colors.dark.text : Colors.light.text;
  const step = FIT_STEPS[startStep(ayah.text.length)];
  const showTranslation = !arabicOnly && !!ayah.translation;
  const rtl = translationInfo(translation)?.rtl ?? false;
  const video = kind === 'video';
  const reciter = findReciter(reciterId);
  const width = WIDTH[video ? 'story' : format];
  const shape = video ? 'story' : format;

  // fileName is Android-only in view-shot; iOS names the file with a random id.
  const capture = () =>
    captureRef(card, {
      format: 'png',
      quality: 1,
      result: 'tmpfile',
      fileName: `scroll-ayah-${ayah.surah}-${ayah.ayah}`,
    });

  /** Runs one share action with the button row disabled; any failure shows one message. */
  const run = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      if (__DEV__) console.warn('share failed', error);
      Alert.alert(video ? t('share.videoFailed') : t('share.failed'));
    } finally {
      setBusy(false);
      setMaking(false);
    }
  };

  /**
   * One frame per recited word, each held until the next word starts, then the recitation laid
   * under them. Frames are the card itself, captured as each word lights up.
   */
  const makeVideo = async (): Promise<string> => {
    if (!VideoComposer) throw new Error('Video needs a development build');
    const key = [ayah.id, reciterId, background, logo, showTranslation].join('|');
    if (made.current?.key === key) return made.current.uri;
    setMaking(true);
    const clip = await ayahClip(ayah, reciterId);
    const { width: w, height: h } = cardSize.current;
    const height = Math.round((VIDEO_WIDTH * h) / w / 2) * 2;
    const shots = new Map<number | null, string>();
    const shot = async (word: number | null) => {
      const cached = shots.get(word);
      if (cached) return cached;
      setVideoWord(word);
      await nextPaint();
      // view-shot reads width and height as points on iOS (then draws at the screen scale) and as
      // pixels on Android, so iOS gets the size divided by the scale to come out at 1080 wide.
      const scale = Platform.OS === 'ios' ? PixelRatio.get() : 1;
      const uri = await captureRef(card, {
        format: 'png',
        result: 'tmpfile',
        width: VIDEO_WIDTH / scale,
        height: height / scale,
      });
      shots.set(word, uri);
      return uri;
    };
    const frames: ComposeFrame[] = [];
    try {
      if (!clip.words.length || !Number.isFinite(clip.to)) {
        // No word timings: one still card for the whole recitation (0 = as long as the audio).
        frames.push({ uri: await shot(null), duration: Number.isFinite(clip.to) ? clip.to - clip.from : 0 });
      } else {
        const lead = clip.words[0][1] - clip.from;
        if (lead > 0) frames.push({ uri: await shot(0), duration: lead });
        for (let i = 0; i < clip.words.length; i++) {
          const [position, from] = clip.words[i];
          const next = i + 1 < clip.words.length ? clip.words[i + 1][1] : clip.to;
          frames.push({ uri: await shot(position), duration: Math.max(0, next - from) });
        }
      }
    } finally {
      setVideoWord(null);
    }
    const uri = await VideoComposer.compose({
      frames,
      audioUri: clip.url,
      audioStart: clip.from,
      fileName: `scroll-ayah-${ayah.surah}-${ayah.ayah}.mp4`,
    });
    made.current = { key, uri };
    return uri;
  };

  const onCardLayout = (e: LayoutChangeEvent) => {
    cardSize.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height };
  };

  const save = () =>
    run(async () => {
      const permission = await requestPermissionsAsync(true);
      if (!permission.granted) {
        Alert.alert(t('share.photosDenied'));
        return;
      }
      await Asset.create(video ? await makeVideo() : await capture());
      showToast(video ? t('share.savedVideo') : t('share.savedToPhotos'));
    });

  const copy = () =>
    run(async () => {
      const parts = [ayah.text, showTranslation ? ayah.translation : null, reference(ayah)];
      await Clipboard.setStringAsync(parts.filter(Boolean).join('\n\n'));
      showToast(t('share.copied'));
    });

  const more = () =>
    run(async () => {
      if (video) {
        await Sharing.shareAsync(await makeVideo(), {
          mimeType: 'video/mp4',
          UTI: 'public.mpeg-4',
          dialogTitle: reference(ayah),
        });
        return;
      }
      await Sharing.shareAsync(await capture(), {
        mimeType: 'image/png',
        UTI: 'public.png',
        dialogTitle: reference(ayah),
      });
    });

  return (
    <View
      style={[styles.screen, { backgroundColor: colors.surface, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <Header
          left={<IconButton icon="close" label={t('common.close')} onPress={() => router.back()} />}
          title={
            VideoComposer ? (
              <View style={styles.kinds}>
                <Chip label={t('share.image')} selected={!video} onPress={() => setKind('image')} />
                <Chip label={t('share.video')} selected={video} onPress={() => setKind('video')} />
              </View>
            ) : (
              t('ayah.shareImage')
            )
          }
          right={<IconSpacer />}
        />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* The frame rounds the preview; the captured card inside it stays square, so the image has no clear corners. */}
        <View style={[styles.frame, !dark && { borderWidth: 1, borderColor: Colors.light.border }]}>
          <View
            ref={card}
            collapsable={false}
            onLayout={onCardLayout}
            style={[styles.card, { width, minHeight: width * RATIO[shape] }]}>
            <CardBackground id={background} />
            <View style={styles.cardBody}>
              <AyahText
                text={ayah.text}
                size={Math.round(step.arabic * CARD_SCALE)}
                activeWord={videoWord}
                colors={{ lit: fg, dim: dark ? Colors.dark.textSecondary : Colors.light.textSecondary }}
              />
              {showTranslation && (
                <Text
                  style={[
                    styles.cardTranslation,
                    {
                      color: fg,
                      fontSize: Math.round(step.translation * 0.7),
                      lineHeight: Math.round(step.translation * 0.7 * 1.45),
                    },
                    rtl && { writingDirection: 'rtl' },
                  ]}>
                  {ayah.translation}
                </Text>
              )}
              <Text style={[styles.cardRef, { color: fg }]}>{reference(ayah)}</Text>
            </View>
            {logo && (
              <View style={styles.brand}>
                <BrandMark fontSize={15} color={fg} />
                <Text style={[styles.brandText, { color: fg }]}>SCROLL AYAH</Text>
              </View>
            )}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.swatchScroll}
          contentContainerStyle={styles.swatches}>
          {CardBackgrounds.map((b) => (
            <Pressable
              key={b.id}
              accessibilityRole="radio"
              accessibilityLabel={t(BACKGROUND_NAME[b.id])}
              accessibilityState={{ checked: background === b.id }}
              onPress={() => updateSettings({ shareBackground: b.id })}
              style={[styles.ring, { borderColor: background === b.id ? colors.text : 'transparent' }]}>
              <View style={[styles.swatch, b.tone === 'light' && { borderWidth: 1, borderColor: SwatchEdge }]}>
                <CardBackground id={b.id} />
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {making && (
          <View style={styles.making}>
            <ActivityIndicator color={colors.textSecondary} />
            <ThemedText variant="caption" color="textSecondary">
              {t('share.making')}
            </ThemedText>
          </View>
        )}

        <View style={styles.chips}>
          {!video && (
            <>
              <Chip label={t('share.post')} selected={format === 'post'} onPress={() => setFormat('post')} />
              <Chip label={t('share.story')} selected={format === 'story'} onPress={() => setFormat('story')} />
            </>
          )}
          {!!ayah.translation && (
            <Chip label={t('share.arabicOnly')} selected={arabicOnly} onPress={() => setArabicOnly((v) => !v)} />
          )}
          <Chip label={t('share.logo')} selected={logo} onPress={() => updateSettings({ shareLogo: !logo })} />
        </View>

        {video && (
          <View style={[styles.info, { backgroundColor: colors.background }]}>
            <InfoRow label={t('share.recitation')} value={reciterName(reciter)} divider />
            <InfoRow
              label={t('share.wordHighlight')}
              value={reciter.wordTimings ? t('share.on') : t('share.stillCard')}
            />
          </View>
        )}
      </ScrollView>

      <View style={styles.targets}>
        <ShareTarget
          icon="download"
          label={video ? t('share.saveVideo') : t('share.save')}
          busy={busy}
          onPress={save}
        />
        {!video && <ShareTarget icon="copy" label={t('share.copy')} busy={busy} onPress={copy} />}
        <ShareTarget icon="more" label={t('share.more')} busy={busy} onPress={more} />
      </View>
      <ToastHost />
    </View>
  );
}

function InfoRow({ label, value, divider = false }: { label: string; value: string; divider?: boolean }) {
  const colors = useTheme();
  return (
    <View style={[styles.infoRow, divider && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
      <ThemedText variant="body" style={{ fontSize: 14 }}>
        {label}
      </ThemedText>
      <ThemedText variant="body" color="textSecondary" style={{ fontSize: 14, flexShrink: 1, textAlign: 'right' }}>
        {value}
      </ThemedText>
    </View>
  );
}

function ShareTarget({
  icon,
  label,
  busy,
  onPress,
}: {
  icon: IconName;
  label: string;
  busy: boolean;
  onPress: () => void;
}) {
  const colors = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.target,
        { backgroundColor: colors.background },
        (pressed || busy) && { opacity: 0.5 },
      ]}>
      <Icon name={icon} color={colors.text} size={20} />
      <ThemedText variant="caption" style={{ fontSize: 12, fontFamily: Fonts.medium }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 10 },
  content: {
    alignItems: 'center',
    gap: 22,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  frame: { borderRadius: 22, overflow: 'hidden' },
  card: {
    paddingTop: 28,
    paddingHorizontal: 22,
    paddingBottom: 18,
    alignItems: 'center',
    gap: 16,
  },
  cardBody: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  cardTranslation: { fontFamily: Fonts.medium, textAlign: 'center' },
  cardRef: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    opacity: 0.6,
    textAlign: 'center',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6, opacity: 0.8 },
  brandText: { fontFamily: Fonts.semibold, fontSize: 11, letterSpacing: 2 },
  swatchScroll: { flexGrow: 0, alignSelf: 'stretch' },
  swatches: { flexGrow: 1, justifyContent: 'center', gap: 4 },
  ring: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: { width: 34, height: 34, borderRadius: 17, overflow: 'hidden' },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  kinds: { flexDirection: 'row', gap: 6 },
  making: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  info: {
    alignSelf: 'stretch',
    borderRadius: 18,
    paddingHorizontal: Spacing.md,
  },
  infoRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  targets: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  target: {
    flex: 1,
    height: 72,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
