/** One thing a child can tap: a picture with a short label. */
export interface ActivityItem {
  id: string;
  label: string;
  /** Picture name or emoji (see components/Picture). */
  picture: string;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

export function parseItem(value: unknown): ActivityItem | null {
  if (!isRecord(value)) return null;
  const id = parseText(value.id);
  const label = parseText(value.label);
  if (!id || !label) return null;
  return { id, label, picture: parseText(value.picture) ?? '⭐' };
}

/** Returns null unless every item is valid and every id is different. */
export function parseItems(value: unknown, minimum: number): ActivityItem[] | null {
  if (!Array.isArray(value) || value.length < minimum) return null;
  const items: ActivityItem[] = [];
  for (const entry of value) {
    const item = parseItem(entry);
    if (!item) return null;
    items.push(item);
  }
  return new Set(items.map((item) => item.id)).size === items.length ? items : null;
}

/**
 * Shuffles the same way every time for the same seed, so pictures never jump
 * around while a child is looking at them. Never returns the original order,
 * because that would give away the answer to an ordering activity.
 */
export function shuffleItems<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  if (result.length < 2) return result;

  let state = (Math.trunc(seed) || 1) >>> 0;
  const nextRandom = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRandom() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  if (result.every((item, index) => item === items[index])) {
    result.push(result.shift() as T);
  }
  return result;
}
