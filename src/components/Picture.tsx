import { getArt } from './art';

interface PictureProps {
  /** A drawing name from /art, or an emoji. */
  name: string;
  className?: string;
}

/**
 * Decorative picture. Always show a text label with it: screen readers skip
 * the picture itself.
 */
export function Picture({ name, className = '' }: PictureProps) {
  const isEmoji = /[^\w\s-]/.test(name);
  const src = getArt(name) ?? (isEmoji ? undefined : getArt('star'));

  if (!src) {
    // An emoji we have no drawing for. It still shows, in the device's own style.
    return (
      <svg className={`dq-emoji ${className}`.trim()} viewBox="0 0 120 120" aria-hidden="true">
        <text x="60" y="94" fontSize="92" textAnchor="middle">
          {name}
        </text>
      </svg>
    );
  }
  return <img className={`dq-picture ${className}`.trim()} src={src} alt="" draggable={false} />;
}
