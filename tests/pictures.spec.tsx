import { render } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { MISSIONS } from '../src/data';

vi.mock('../src/lib/supabase', () => ({ supabase: {} }));
const { getArt, getDayLight, Picture } = await import('../src/components');

/** Every "picture" value anywhere in the mission content. */
function findPictures(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    key === 'picture' && typeof child === 'string' ? [child] : findPictures(child),
  );
}

test.each([...new Set(findPictures(MISSIONS))])('%s has its own drawing', (name) => {
  expect(getArt(name)).toBeTruthy();
  const { container } = render(<Picture name={name} />);
  expect(container.querySelector('img')?.getAttribute('src')).toBe(getArt(name));
  // Decorative: the label next to it is what screen readers say.
  expect(container.querySelector('img')?.getAttribute('alt')).toBe('');
});

test.each(['dawn', 'morning', 'noon', 'afternoon', 'dusk', 'night'])(
  'the %s light has a sun, hills, a town and a medal',
  (light) => {
    for (const part of ['sun', 'land', 'hill', 'town', 'medal']) {
      expect(getArt(`${part}-${light}`)).toBeTruthy();
    }
  },
);

test('unknown emoji still show, and mistyped names become a star', () => {
  expect(render(<Picture name="🦄" />).container.textContent).toBe('🦄');
  const { container } = render(<Picture name="tooth-brsh" />);
  expect(container.querySelector('img')?.getAttribute('src')).toBe(getArt('star'));
});

test('each default mission has a different light', () => {
  const lights = MISSIONS.map((mission) => getDayLight(mission.missionID));
  expect(new Set(lights).size).toBe(6);
  expect(lights[0]).toBe(getDayLight(1));
  expect(getDayLight(NaN)).toBe('morning');
});
