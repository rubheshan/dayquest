import type { ReactNode } from 'react';

interface PictureProps {
  /** A drawing name below, or any emoji. */
  name: string;
}

const INK = '#161616';
const line = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

// Drawn here because emoji for these are missing on older tablets.
const DRAWINGS: Record<string, ReactNode> = {
  toothbrush: (
    <g transform="rotate(-35 32 32)">
      <rect x="4" y="29" width="56" height="7" rx="3.5" fill="#7cc4f0" {...line} />
      <path d="M8 29V19h4v10m0-10h4v10m0-10h4v10" fill="#fff" {...line} />
    </g>
  ),
  toothpaste: (
    <g {...line}>
      <path d="M14 8h36l-6 38H20z" fill="#fff" />
      <path d="M17 24h30l-2 12H19z" fill="#f28bb8" />
      <rect x="25" y="46" width="14" height="10" rx="2" fill="#7cc4f0" />
    </g>
  ),
  cup: (
    <g {...line}>
      <path d="M14 12h36l-5 42H19z" fill="#e3f3fd" />
      <path d="M16 26h32l-3.2 28H19.2z" fill="#7cc4f0" />
    </g>
  ),
  tap: (
    <g {...line}>
      <path d="M6 22h28c10 0 16 6 16 16H38c0-4-2-5-5-5H6z" fill="#cfd4da" />
      <path d="M22 22v-9m-10 0h20" fill="none" />
      <path d="M44 44c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z" fill="#7cc4f0" />
    </g>
  ),
  soap: (
    <g {...line}>
      <path d="M18 28h28v28H18z" fill="#f7ce46" />
      <path d="M32 28V14m0 0H18v5m14-5h8" fill="none" />
      <circle cx="32" cy="42" r="6" fill="#fff" />
    </g>
  ),
  towel: (
    <g {...line}>
      <path d="M6 10h52" fill="none" />
      <path d="M14 10h36v44H14z" fill="#f6a96c" />
      <path d="M14 40h36M14 46h36" fill="none" />
    </g>
  ),
  'water-bottle': (
    <g {...line}>
      <path d="M22 20h20v34a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill="#7cc4f0" />
      <path d="M26 8h12v12H26z" fill="#8c3b6e" />
      <path d="M22 32h20v12H22z" fill="#fff" />
    </g>
  ),
  'pencil-case': (
    <g {...line}>
      <rect x="6" y="20" width="52" height="26" rx="8" fill="#9bd18b" />
      <path d="M12 30h36m0 0v6" fill="none" />
    </g>
  ),
  notebook: (
    <g {...line}>
      <rect x="14" y="8" width="38" height="48" rx="3" fill="#f28bb8" />
      <path d="M22 8v48" fill="none" />
      <rect x="29" y="18" width="16" height="10" fill="#fff" />
    </g>
  ),
  bag: (
    <g {...line}>
      <path d="M24 14V9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v5" fill="none" />
      <path d="M12 26a12 12 0 0 1 12-12h16a12 12 0 0 1 12 12v32H12z" fill="#7cc4f0" />
      <path d="M20 36h24v14H20zM24 24h16" fill="#f7ce46" />
    </g>
  ),
};

/** A mistyped drawing name is plain text and would look broken as a picture. */
const isPlainText = (name: string) => /^[\w\s-]*$/.test(name);

/**
 * Decorative picture. Works offline because nothing is downloaded. Always show
 * a text label next to it: screen readers skip the picture itself.
 */
export function Picture({ name }: PictureProps) {
  const drawing = DRAWINGS[name];
  return (
    <span className="dq-picture" aria-hidden="true">
      {drawing ? <svg viewBox="0 0 64 64">{drawing}</svg> : isPlainText(name) ? '⭐' : name}
    </span>
  );
}
