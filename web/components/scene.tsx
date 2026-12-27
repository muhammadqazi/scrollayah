import type { ReactNode, RefObject } from 'react';

import { Storm } from '@/components/fx/storm-lazy';

/**
 * Views of the hero's night world, for the other sections. `rise` lifts the camera from the sea
 * (0) through the clouds to the moon (1); `beam` is how strong the beam of light is.
 */
export const VIEWS = {
  beam: { rise: 0, beam: 1 },
  sea: { rise: 0, beam: 0 },
  clouds: { rise: 0.62, beam: 0.15 },
  moon: { rise: 1, beam: 0.2 },
} as const;

/**
 * A rounded card holding one of those views: a night scene on the dark theme, its pale negative on
 * the light one. The home page's journey runs in one, as do the titles of the other pages. Give it
 * its size with `className`; it doesn't pad its content.
 */
export function Scene({
  rise = 0,
  beam = 1,
  className = '',
  children,
}: {
  rise?: number | RefObject<number>;
  beam?: number | RefObject<number>;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative isolate overflow-hidden rounded-[24px] bg-bg text-ink sm:rounded-[36px] ${className}`}>
      <Storm rise={rise} beam={beam} className="absolute inset-0 [--sky:50%] lg:[--sky:66%]" />
      {children}
    </div>
  );
}
