import { DRAWINGS, EMOJI_DRAWINGS } from './pictures';

interface PictureProps {
  /** A drawing name from ./pictures, or an emoji. */
  name: string;
  className?: string;
}

// Emoji can be stored with or without this invisible character.
const withoutVariant = (text: string) => text.replaceAll('\uFE0F', '');
const DRAWING_FOR_EMOJI = new Map(
  Object.entries(EMOJI_DRAWINGS).map(([emoji, drawing]) => [withoutVariant(emoji), drawing]),
);

/**
 * Decorative picture, drawn in code so it works offline. Always show a text
 * label with it: screen readers skip the picture itself.
 */
export function Picture({ name, className = '' }: PictureProps) {
  const drawing = DRAWINGS[DRAWING_FOR_EMOJI.get(withoutVariant(name)) ?? name];
  const isMistypedName = !drawing && /^[\w\s-]*$/.test(name);

  return (
    <svg className={`dq-picture ${className}`.trim()} viewBox="0 0 120 120" aria-hidden="true">
      {drawing ??
        (isMistypedName ? (
          DRAWINGS.star
        ) : (
          <text x="60" y="94" fontSize="92" textAnchor="middle">
            {name}
          </text>
        ))}
    </svg>
  );
}
