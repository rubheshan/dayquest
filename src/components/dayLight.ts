/** The day, from first light to bedtime. Colours are in styles/day.css. */
const DAY_LIGHTS = ['dawn', 'morning', 'noon', 'afternoon', 'dusk', 'night'] as const;

export type DayLight = (typeof DAY_LIGHTS)[number];

/** A mission always has the same light, so a child can know it by its colour. */
export function getDayLight(missionID: number): DayLight {
  const index = (Math.trunc(missionID) - 1) % DAY_LIGHTS.length;
  return DAY_LIGHTS[index] ?? 'morning';
}
