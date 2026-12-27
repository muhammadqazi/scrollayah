import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

import { cardBackground, Colors, type CardBackgroundId } from '@/constants/theme';

/** One tile of the lattice, 40 units across: an eight-pointed star (two squares, one turned 45°) joined to its neighbours. */
const TILE = 40;
const STAR = [
  'M11 11H29V29H11Z',
  'M20 7.27L32.73 20L20 32.73L7.27 20Z',
  'M20 0V7.27M20 32.73V40M0 20H7.27M32.73 20H40',
].join('');

let nextId = 0;

/**
 * Fills its parent (the share card, or a swatch) with one of the card backgrounds. It is drawn
 * inside the card, so the saved image and every video frame carry it.
 */
export function CardBackground({ id }: { id: CardBackgroundId }) {
  // SVG ids are global to the screen; each instance needs its own.
  const [uid] = useState(() => `cardbg${++nextId}`);
  // Drawn at the measured size: an SVG sized in percent kept its first size when the card grew taller.
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const bg = cardBackground(id);
  const ink = bg.tone === 'dark' ? Colors.dark.text : Colors.light.text;
  const drawn = bg.linear || bg.glow || bg.pattern;

  return (
    <View
      pointerEvents="none"
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize((s) => (s && s.width === width && s.height === height ? s : { width, height }));
      }}
      style={[StyleSheet.absoluteFill, { backgroundColor: bg.base }]}>
      {drawn && size && (
        <Svg width={size.width} height={size.height}>
          <Defs>
            {bg.linear && (
              <LinearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={bg.linear[0]} />
                <Stop offset="1" stopColor={bg.linear[1]} />
              </LinearGradient>
            )}
            {bg.glow && (
              <RadialGradient id={uid} cx="50%" cy="0%" rx="95%" ry="75%" fx="50%" fy="0%">
                <Stop offset="0" stopColor={bg.glow} />
                <Stop offset="1" stopColor={bg.base} />
              </RadialGradient>
            )}
            {bg.pattern !== undefined && (
              <>
                <Pattern id={uid} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
                  <Path d={STAR} stroke={ink} strokeOpacity={bg.pattern} strokeWidth={0.8} fill="none" />
                </Pattern>
                {/* Clears the lattice behind the text, so it frames the ayah without crossing it. */}
                <RadialGradient id={`${uid}clear`} cx="50%" cy="50%" rx="62%" ry="48%">
                  <Stop offset="0" stopColor={bg.base} stopOpacity={0.9} />
                  <Stop offset="0.6" stopColor={bg.base} stopOpacity={0.7} />
                  <Stop offset="1" stopColor={bg.base} stopOpacity={0} />
                </RadialGradient>
              </>
            )}
          </Defs>
          <Rect width={size.width} height={size.height} fill={`url(#${uid})`} />
          {bg.pattern !== undefined && <Rect width={size.width} height={size.height} fill={`url(#${uid}clear)`} />}
        </Svg>
      )}
    </View>
  );
}
