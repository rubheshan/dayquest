const PATHS = {
  arrow: 'M4 12h15M13 5l7 7-7 7',
  back: 'M20 12H5M11 5l-7 7 7 7',
  check: 'M4 13l5.5 5.5L20 7',
  speaker: 'M4 9.5v5h3.5L13 19V5L7.5 9.5zM16.5 9a4.5 4.5 0 0 1 0 6M19 6a9 9 0 0 1 0 12',
} as const;

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="dq-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
