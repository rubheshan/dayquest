import { getArt } from '../../components';

/** Words in an instruction that have a drawing under another name. */
const OTHER_NAMES: Record<string, string> = { teeth: 'smile', waving: 'wave' };
/** Drawings that are backgrounds, not things. */
const NOT_THINGS = new Set(['paper', 'panel', 'stroke', 'grain', 'scribble', 'rays', 'stars', 'confetti']);

/** The first thing named in the instruction that the team has drawn, or null. */
export function findIllustration(visualInstruction: string): string | null {
  const words = visualInstruction.toLowerCase().match(/[a-z]+/g) ?? [];

  for (const [index, word] of words.entries()) {
    const pair = `${word}-${words[index + 1]}`; // "water bottle" is "water-bottle".
    const candidates = [pair, OTHER_NAMES[word] ?? word, word.replace(/s$/, '')];
    const found = candidates.find((name) => !NOT_THINGS.has(name) && getArt(name));
    if (found) return found;
  }
  return null;
}