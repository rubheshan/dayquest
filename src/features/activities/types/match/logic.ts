import type { AnswerStatus } from '../../activityType';
import {
  isRecord,
  parseItem,
  parseText,
  type ActivityItem,
} from '../../activityItems';

export interface MatchPair {
  left: ActivityItem;
  right: ActivityItem;
}

export interface MatchConfig {
  question: string;
  pairs: MatchPair[];
}

/** [left item id, right item id] */
export type MatchedIDs = [string, string];

/** Settings: { question, pairs: [{ left: item, right: item }] } */
export function parseMatch(raw: unknown): MatchConfig | null {
  if (!isRecord(raw) || !Array.isArray(raw.pairs) || raw.pairs.length < 2) return null;
  const question = parseText(raw.question);
  if (!question) return null;

  const pairs: MatchPair[] = [];
  for (const entry of raw.pairs) {
    if (!isRecord(entry)) return null;
    const left = parseItem(entry.left);
    const right = parseItem(entry.right);
    if (!left || !right) return null;
    pairs.push({ left, right });
  }

  const ids = pairs.flatMap((pair) => [pair.left.id, pair.right.id]);
  return new Set(ids).size === ids.length ? { question, pairs } : null;
}

/** The answer is every pair made so far, including the newest one. */
export function checkMatch(config: MatchConfig, matched: MatchedIDs[]): AnswerStatus {
  const allCorrect =
    matched.length > 0 &&
    matched.every(([leftID, rightID]) =>
      config.pairs.some(({ left, right }) => left.id === leftID && right.id === rightID),
    );
  if (!allCorrect) return 'retry';
  const matchedLeftIDs = new Set(matched.map(([leftID]) => leftID));
  return matchedLeftIDs.size === config.pairs.length ? 'complete' : 'continue';
}
