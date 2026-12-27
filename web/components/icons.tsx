/** Line icons from the app (src/components/icon.tsx): 24-unit grid, round caps. */
const PATHS = {
  menu: 'M5 9h14M5 15h9',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-3.5-3.5',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  bookmark: 'M6 4h12v16l-6-4-6 4z',
  book: 'M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z',
  share: 'M12 4v11M8 8l4-4 4 4M5 13v6h14v-6',
  play: 'M7 5l12 7-12 7z',
  stop: 'M7 7h10v10H7z',
  chevronUp: 'M6 14l6-6 6 6',
  download: 'M12 4v11M8 11l4 4 4-4M5 19h14',
  copy: 'M8 8h11v11H8zM5 16V5h11',
  check: 'M5 12l5 5 9-10',
} as const;

const SOLID = new Set<IconName>(['play', 'stop']);

export type IconName = keyof typeof PATHS;

/** Without `size`, the icon takes its size from `className`. */
export function Icon({ name, size, filled = false, className }: { name: IconName; size?: number; filled?: boolean; className?: string }) {
  const solid = filled || SOLID.has(name);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        d={PATHS[name]}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={solid ? 'currentColor' : 'none'}
        style={{ transition: 'fill 0.3s ease' }}
      />
    </svg>
  );
}
