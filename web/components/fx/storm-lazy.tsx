'use client';

import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';

import type { Storm as StormScene } from '@/components/fx/storm';
import { fallback } from '@/components/fx/storm-fallback';
import { useDark } from '@/lib/use-dark';

/**
 * The night scene (storm.tsx), loaded after the page instead of with it: its shader is the
 * heaviest script on the site, so the words come first. The CSS glow is drawn straight away and
 * the scene fades in over it.
 */
const Scene = dynamic(() => import('@/components/fx/storm').then((m) => m.Storm), { ssr: false });

export function Storm({ className = 'absolute inset-0', ...props }: ComponentProps<typeof StormScene>) {
  const dark = useDark();
  return (
    <div aria-hidden className={className} style={{ background: fallback(typeof props.beam === 'number' ? props.beam : 1, dark) }}>
      <Scene {...props} className="absolute inset-0" />
    </div>
  );
}
