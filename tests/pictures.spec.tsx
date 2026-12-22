import { render } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { MISSIONS } from '../src/data';

vi.mock('../src/lib/supabase', () => ({ supabase: {} }));
const { getDayLight, Picture } = await import('../src/components');

/** Every "picture" value anywhere in the mission content. */
function findPictures(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    key === 'picture' && typeof child === 'string' ? [child] : findPictures(child),
  );
}

test.each([...new Set(findPictures(MISSIONS))])('%s has its own drawing', (name) => {
  const { container } = render(<Picture name={name} />);
  // Text would mean an emoji, which looks different on every device.
  expect(container.querySelector('text')).toBeNull();
  expect(container.querySelector('svg')?.childElementCount).toBeGreaterThan(0);
});

test('unknown emoji still show, and mistyped names become a star', () => {
  expect(render(<Picture name="🦄" />).container.textContent).toBe('🦄');
  expect(render(<Picture name="tooth-brsh" />).container.textContent).toBe('');
});

test('each default mission has a different light', () => {
  const lights = MISSIONS.map((mission) => getDayLight(mission.missionID));
  expect(new Set(lights).size).toBe(6);
  expect(lights[0]).toBe(getDayLight(1));
  expect(getDayLight(NaN)).toBe('morning');
});
