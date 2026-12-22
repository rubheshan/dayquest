/** Every drawing uses only these colours, so the whole set looks like one hand made it. */
export const C = {
  navy: '#2a3263',
  blue: '#3f86c4',
  blueDeep: '#2d68a0',
  sky: '#a9d8ec',
  red: '#e2553d',
  redDeep: '#b93d2a',
  yellow: '#ffc93c',
  orange: '#ee9036',
  green: '#3a9670',
  greenDeep: '#28755a',
  leaf: '#a5d39a',
  white: '#ffffff',
  mist: '#d9e4ec',
  steel: '#9db2c4',
  cream: '#fbe3b5',
  blush: '#f2a08f',
  skin: '#d6976a',
  skinDeep: '#bd7c50',
  hair: '#3d2a33',
} as const;

/** A rounded line, for limbs, stripes and small details. */
export const stroke = (color: string, width: number) =>
  ({
    fill: 'none',
    stroke: color,
    strokeWidth: width,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }) as const;
