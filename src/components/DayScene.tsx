import type { DayLight } from './dayLight';
import { Picture } from './Picture';

interface SceneObject {
  name: string;
  /** Percentages of the picture area. */
  size: number;
  left: number;
  bottom?: number;
}

/** Hand-placed groups for the default missions. Later items stand in front. */
const COMPOSITIONS: Record<string, SceneObject[]> = {
  toothbrush: [
    { name: 'toothbrush', size: 88, left: 12, bottom: 17 },
    { name: 'toothpaste', size: 56, left: 2 },
    { name: 'cup', size: 50, left: 58 },
  ],
  soap: [
    { name: 'water', size: 17, left: 2, bottom: 20 },
    { name: 'water', size: 13, left: 93, bottom: 8 },
    { name: 'soap', size: 88, left: 12 },
  ],
  '👕': [
    { name: 'shirt', size: 84, left: 6, bottom: 6 },
    { name: 'shoe', size: 48, left: 62 },
  ],
  '👋': [
    // Rises from below the picture, so the child is never cut off.
    { name: 'wave', size: 104, left: -4, bottom: -20 },
    { name: 'ball', size: 32, left: 78 },
  ],
  bag: [
    { name: 'books', size: 50, left: -8 },
    { name: 'water-bottle', size: 52, left: 66 },
    { name: 'bag', size: 86, left: 10 },
  ],
  '🍽️': [
    { name: 'cup', size: 50, left: -4 },
    { name: 'plate', size: 82, left: 16 },
    { name: 'rice', size: 42, left: 68 },
  ],
};

interface DaySceneProps {
  light: DayLight;
  picture: string;
}

/** A sky, a sun, two hills and the things a mission needs, standing on them. */
export function DayScene({ light, picture }: DaySceneProps) {
  const objects = COMPOSITIONS[picture] ?? [{ name: picture, size: 86, left: 7 }];

  return (
    <div className="dq-scene" data-light={light} aria-hidden="true">
      <div className="dq-scene__air" />
      <div className="dq-scene__sun">
        <Picture name={`sun-${light}`} />
      </div>
      <div className="dq-scene__land" />
      <div className="dq-scene__town" />
      <div className="dq-scene__objects">
        {objects.map(({ name, size, left, bottom = 0 }, index) => (
          <span
            key={index}
            style={{ width: `${size}%`, left: `${left}%`, bottom: `${bottom}%` }}
          >
            <Picture name={name} />
          </span>
        ))}
      </div>
    </div>
  );
}
