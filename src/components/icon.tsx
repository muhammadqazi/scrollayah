import Svg, { Path } from 'react-native-svg';

import { isRTL } from '@/i18n';

/** Line icons from the design canvas (24-unit grid, round caps). */
const PATHS = {
  menu: 'M5 9h14M5 15h9',
  close: 'M6 6l12 12M18 6L6 18',
  back: 'M15 6l-6 6 6 6',
  forward: 'M9 6l6 6-6 6',
  chevronUp: 'M6 14l6-6 6 6',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-3.5-3.5',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  bookmark: 'M6 4h12v16l-6-4-6 4z',
  book: 'M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z',
  share: 'M12 4v11M8 8l4-4 4 4M5 13v6h14v-6',
  play: 'M7 5l12 7-12 7z',
  stop: 'M7 7h10v10H7z',
  download: 'M12 4v11M8 11l4 4 4-4M5 19h14',
  copy: 'M8 8h11v11H8zM5 16V5h11',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  sliders: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
  lock: 'M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z',
  clock: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z',
  check: 'M5 12l5 5 9-10',
} as const;

/** Icons drawn as solid shapes rather than outlines. */
/** Icons that point along the reading direction, mirrored for Arabic and Urdu. */
const DIRECTIONAL = new Set<string>(['back', 'forward', 'menu']);

const SOLID = new Set<IconName>(['play', 'stop']);

export type IconName = keyof typeof PATHS;

type Props = {
  name: IconName;
  color: string;
  size?: number;
  /** Solid shape, for the "on" state of heart and bookmark. */
  filled?: boolean;
  strokeWidth?: number;
};

export function Icon({ name, color, size = 22, filled = false, strokeWidth = 1.8 }: Props) {
  const solid = filled || SOLID.has(name);
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessible={false}
      style={DIRECTIONAL.has(name) && isRTL() ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path
        d={PATHS[name]}
        stroke={color}
        strokeWidth={name === 'more' ? 3 : strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={solid ? color : 'none'}
      />
    </Svg>
  );
}
