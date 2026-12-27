/** The night scene's CSS stand-in: a soft glow at the horizon and, with a beam, a thin line of light. */
export function fallback(beam: number, dark: boolean) {
  const glow = dark ? `rgba(255,255,255,${(0.06 + 0.16 * beam).toFixed(2)})` : `rgba(0,0,0,${(0.04 + 0.1 * beam).toFixed(2)})`;
  const line = dark ? `rgba(255,255,255,${(0.35 * beam).toFixed(2)})` : `rgba(0,0,0,${(0.5 * beam).toFixed(2)})`;
  const ray =
    beam > 0
      ? `, linear-gradient(90deg, transparent calc(50% - 1px), ${line} 50%, transparent calc(50% + 1px)) 0 0 / 100% var(--sky, 66%) no-repeat`
      : '';
  return `radial-gradient(60% 22% at 50% var(--sky, 66%), ${glow}, transparent 70%)${ray}, ${dark ? '#000' : '#fff'}`;
}
