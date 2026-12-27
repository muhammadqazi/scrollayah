import Svg, { Path } from 'react-native-svg';

import { LogoPath, LogoUnitsPerEm, LogoViewBox } from '@/constants/logo';

/**
 * Width and height of the آية mark when set at `fontSize`, matching how the brand board sizes it
 * as text (for example 104 on the splash, half the tile on the app icon).
 */
export function logoSize(fontSize: number) {
  const scale = fontSize / LogoUnitsPerEm;
  return { width: LogoViewBox.width * scale, height: LogoViewBox.height * scale };
}

type Props = {
  fontSize: number;
  color: string;
};

/** The static آية mark (Reem Kufi Bold outlines), for headers and anywhere animation would be too much. */
export function BrandMark({ fontSize, color }: Props) {
  const { width, height } = logoSize(fontSize);
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${LogoViewBox.width} ${LogoViewBox.height}`} aria-hidden>
      <Path d={LogoPath} fill={color} />
    </Svg>
  );
}
