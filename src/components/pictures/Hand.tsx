import { stroke } from './palette';

/** An open hand. Gloves share its shape, which is what makes them match. */
export function Hand({ fill, shade }: { fill: string; shade: string }) {
  return (
    <>
      <path d="M42 84 24 60" {...stroke(fill, 14)} />
      <path d="M42 62V32M55 60V18M68 60V20M81 64V36" {...stroke(fill, 13)} />
      <path d="M35.5 58h52v24c0 16-9 26-26 26s-26-10-26-26z" fill={fill} />
      <path d="M50 88c4-10 13-15 25-15" {...stroke(shade, 4)} />
    </>
  );
}
