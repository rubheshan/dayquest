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
    { name: 'toothbrush', size: 96, left: 14 },
    { name: 'toothpaste', size: 54, left: 10 },
    { name: 'cup', size: 48, left: 59 },
  ],
  soap: [
    { name: 'water', size: 17, left: 6, bottom: 58 },
    { name: 'water', size: 11, left: 88, bottom: 44 },
    { name: 'soap', size: 90, left: 8 },
  ],
  '👕': [
    { name: 'shirt', size: 88, left: 0 },
    { name: 'shoe', size: 48, left: 58 },
  ],
  '👋': [
    // Rises from below the picture, so the child is never cut off.
    { name: 'wave', size: 112, left: -14, bottom: -24 },
    { name: 'ball', size: 34, left: 76 },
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
      <div className="dq-scene__sun" />
      <svg className="dq-scene__land" viewBox="0 0 1000 300" preserveAspectRatio="none">
        <path className="dq-scene__far" d="M0 112C160 44 330 40 520 92s330 14 480-66v260H0z" />
        <path className="dq-scene__ground" d="M0 158c190-34 330 16 500-8S820 74 1000 112v188H0z" />
      </svg>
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
