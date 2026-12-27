import { LOGO } from '@/lib/content';

/** آية in Reem Kufi Bold, from the app's logo outlines. `draw` writes it in outline, then fills it. */
export function Logo({ className, draw = false, title }: { className?: string; draw?: boolean; title?: string }) {
  return (
    <svg
      viewBox={`0 0 ${LOGO.width} ${LOGO.height}`}
      className={`${draw ? 'logo-draw' : ''} ${className ?? ''}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="currentColor">
      <path d={LOGO.path} pathLength={1} />
    </svg>
  );
}
