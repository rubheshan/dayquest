import type { AnswerStatus } from '../../activityType';
import {
  isRecord,
  parseItems,
  parseText,
  type ActivityItem,
} from '../../activityItems';

export interface SequenceConfig {
  question: string;
  /** In the correct order. */
  items: ActivityItem[];
}

/** Settings: { question, items: [{ id, label, picture }] in the correct order } */
export function parseSequence(raw: unknown): SequenceConfig | null {
  if (!isRecord(raw)) return null;
  const question = parseText(raw.question);
  const items = parseItems(raw.items, 2);
  return question && items ? { question, items } : null;
}

/** The answer is every item placed so far, including the newest one. */
export function checkSequence(config: SequenceConfig, placedIDs: string[]): AnswerStatus {
  const correctSoFar =
    placedIDs.length > 0 &&
    placedIDs.length <= config.items.length &&
    placedIDs.every((id, index) => id === config.items[index].id);
  if (!correctSoFar) return 'retry';
  return placedIDs.length === config.items.length ? 'complete' : 'continue';
}
