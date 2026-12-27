'use client';

import { useEffect, useState } from 'react';

const TILE = 200;

/** A moving film grain over a surface, as in the gorbital/Rattil NoiseOverlay. Still when motion is reduced. */
export function Grain({ opacity = 0.085 }: { opacity?: number }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let made: string | null = null;
    let gone = false;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = TILE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(TILE, TILE);
    const px = new Uint32Array(img.data.buffer);
    for (let i = 0; i < px.length; i++) {
      const shade = (Math.random() * 20) | 0;
      px[i] = ((Math.random() < 0.7 ? 255 : 0) << 24) | (shade << 16) | (shade << 8) | shade;
    }
    ctx.putImageData(img, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob || gone) return;
      made = URL.createObjectURL(blob);
      setUrl(made);
    });
    return () => {
      gone = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, []);

  if (!url) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity }}>
      <div className="grain absolute -inset-[200px]" style={{ backgroundImage: `url(${url})` }} />
    </div>
  );
}
