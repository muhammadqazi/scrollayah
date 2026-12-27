import { ImageResponse } from 'next/og';

import { LOGO } from '@/lib/content';
import { copy } from '@/lib/copy';

// The picture shown when a link to the site is shared (and the Twitter/X card). Made at build time.
export const dynamic = 'force-static';
export const alt = copy.meta.ogAlt;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const logo = (color: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO.width} ${LOGO.height}"><path fill="${color}" d="${LOGO.path}"/></svg>`,
  )}`;

export default function OpenGraphImage() {
  const height = 230;
  const width = Math.round((height * LOGO.width) / LOGO.height);
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#000000',
        color: '#ffffff',
      }}>
      <img src={logo('#ffffff')} width={width} height={height} alt="" />
      <div style={{ marginTop: 44, fontSize: 30, letterSpacing: 12, textTransform: 'uppercase', color: '#ffffff' }}>Scroll Ayah</div>
      <div style={{ marginTop: 18, fontSize: 40, color: '#a3a3a3' }}>{copy.meta.ogTagline}</div>
    </div>,
    size,
  );
}
