import * as SplashScreen from 'expo-splash-screen';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { logoSize } from '@/components/brand-mark';
import { LogoPath, LogoStrokes, LogoUnitsPerEm, LogoViewBox } from '@/constants/logo';
import { Fonts, SplashColors } from '@/constants/theme';
import { t } from '@/i18n';

/** Size of آية on the splash, as on the brand board. */
const LOGO_FONT_SIZE = 104;
const LOGO = logoSize(LOGO_FONT_SIZE);
const VIEW_BOX = `0 0 ${LogoViewBox.width} ${LogoViewBox.height}`;
/** About 1.2 pt on screen, in font units. */
const OUTLINE_WIDTH = (1.2 * LogoUnitsPerEm) / LOGO_FONT_SIZE;

const NAME_SIZE = 14;
/** The board's 0.24em tracking; the name starts wide and settles into it. */
const NAME_TRACKING = NAME_SIZE * 0.24;
const NAME_TRACKING_START = NAME_SIZE * 0.7;

/** Share of the writing time each outline takes; the rest staggers their starts right to left. */
const STROKE_SPAN = 0.45;

/**
 * Timeline in ms (about 2.4 s in all). Each step starts before the last one ends so the intro
 * reads as one motion:
 * 1. آية is written in light, outline by outline, right to left like the script,
 * 2. the letters fill in as the outlines fade,
 * 3. SCROLL AYAH comes in wide and settles to its tracking, then the caption,
 * 4. everything swipes up and the black lifts, like the first scroll of the feed.
 */
const T = {
  write: { at: 0, ms: 950 },
  fill: { at: 720, ms: 480 },
  name: { at: 980, ms: 620 },
  caption: { at: 1180, ms: 420 },
  exit: { at: 2000, ms: 420 },
} as const;

const AnimatedPath = Animated.createAnimatedComponent(Path);

const step = (at: number, ms: number, easing = Easing.out(Easing.cubic)) =>
  withDelay(at, withTiming(1, { duration: ms, easing }));

/** One outline of the word, drawn on as `progress` passes its slot in the right-to-left order. */
function WriteStroke({ d, length, index, progress }: { d: string; length: number; index: number; progress: SharedValue<number> }) {
  const start = (index / LogoStrokes.length) * (1 - STROKE_SPAN);
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - interpolate(progress.get(), [start, start + STROKE_SPAN], [0, 1], 'clamp')),
  }));
  return (
    <AnimatedPath
      d={d}
      fill="none"
      stroke={SplashColors.mark}
      strokeWidth={OUTLINE_WIDTH}
      strokeLinejoin="round"
      strokeDasharray={length}
      animatedProps={animatedProps}
    />
  );
}

/**
 * Brand intro shown over the app on every cold start. The native splash is plain black,
 * so the hand-off is seamless; this overlay hides the native one on its first layout.
 * With Reduce Motion on, it shows the finished logo briefly and fades out.
 */
export function AnimatedSplash({ onFinish }: { onFinish: () => void }) {
  const reduceMotion = useReducedMotion();
  const started = useRef(false);

  const write = useSharedValue(0);
  const fill = useSharedValue(0);
  const name = useSharedValue(0);
  const caption = useSharedValue(0);
  const exit = useSharedValue(0);

  const start = () => {
    if (started.current) return;
    started.current = true;
    SplashScreen.hide();

    const finish = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(onFinish);
    };

    if (reduceMotion) {
      for (const value of [write, fill, name, caption]) value.set(1);
      exit.set(withDelay(700, withTiming(1, { duration: 300 }, finish)));
      return;
    }

    write.set(step(T.write.at, T.write.ms, Easing.inOut(Easing.quad)));
    fill.set(step(T.fill.at, T.fill.ms));
    name.set(step(T.name.at, T.name.ms));
    caption.set(step(T.caption.at, T.caption.ms));
    exit.set(withDelay(T.exit.at, withTiming(1, { duration: T.exit.ms, easing: Easing.in(Easing.cubic) }, finish)));
  };

  const markStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(write.get(), [0, 1], [8, 0]) },
      { scale: interpolate(fill.get(), [0, 1], [0.985, 1]) },
    ],
  }));
  const outlineStyle = useAnimatedStyle(() => ({
    // Outlines are hidden with Reduce Motion: the filled word shows straight away.
    opacity: reduceMotion ? 0 : interpolate(fill.get(), [0.3, 1], [1, 0], 'clamp'),
  }));
  const fillStyle = useAnimatedStyle(() => ({ opacity: fill.get() }));
  const nameStyle = useAnimatedStyle(() => {
    const tracking = interpolate(name.get(), [0, 1], [NAME_TRACKING_START, NAME_TRACKING]);
    return {
      opacity: name.get(),
      letterSpacing: tracking,
      // Tracking also follows the last letter; pad the start so the word stays optically centred.
      paddingLeft: tracking,
    };
  });
  // On exit the logo and words are gone by the halfway point, before the black starts to lift,
  // so they never cross-fade over the feed.
  const captionStyle = useAnimatedStyle(() => ({
    opacity: caption.get() * interpolate(exit.get(), [0, 0.5], [1, 0], 'clamp'),
    transform: [{ translateY: interpolate(caption.get(), [0, 1], [8, 0]) }],
  }));
  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(exit.get(), [0, 0.5], [1, 0], 'clamp'),
    transform: [{ translateY: interpolate(exit.get(), [0, 1], [0, -90]) }],
  }));
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(exit.get(), [0.45, 1], [1, 0], 'clamp'),
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.overlay, overlayStyle]}
      accessible
      accessibilityLabel={t('app.name')}
      onLayout={start}>
      <Animated.View style={[styles.content, contentStyle]}>
        <Animated.View style={[styles.mark, markStyle]}>
          <Animated.View style={[styles.layer, fillStyle]}>
            <Svg width={LOGO.width} height={LOGO.height} viewBox={VIEW_BOX}>
              <Path d={LogoPath} fill={SplashColors.mark} />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.layer, outlineStyle]}>
            <Svg width={LOGO.width} height={LOGO.height} viewBox={VIEW_BOX}>
              {LogoStrokes.map((s, i) => (
                <WriteStroke key={s.d} d={s.d} length={s.length} index={i} progress={write} />
              ))}
            </Svg>
          </Animated.View>
        </Animated.View>
        <View style={styles.nameRow}>
          <Animated.Text style={[styles.name, nameStyle]}>{t('app.name')}</Animated.Text>
        </View>
      </Animated.View>
      <Animated.Text style={[styles.caption, captionStyle]}>{t('splash.caption')}</Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    pointerEvents: 'none',
    backgroundColor: SplashColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  content: { alignItems: 'center', gap: 20 },
  mark: { width: LOGO.width, height: LOGO.height },
  layer: { ...StyleSheet.absoluteFill },
  nameRow: { alignItems: 'center' },
  name: {
    color: SplashColors.mark,
    fontFamily: Fonts.semibold,
    fontSize: NAME_SIZE,
    textTransform: 'uppercase',
  },
  caption: {
    position: 'absolute',
    bottom: 48,
    color: SplashColors.caption,
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
});
