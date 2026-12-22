import type { AnswerStatus } from '../../activityType';
import {
  isRecord,
  parseItems,
  parseText,
  type ActivityItem,
} from '../../activityItems';

export interface TapChoiceConfig {
  question: string;
  choices: ActivityItem[];
  correctID: string;
}

/** Settings: { question, choices: [{ id, label, picture }], correct } */
export function parseTapChoice(raw: unknown): TapChoiceConfig | null {
  if (!isRecord(raw)) return null;
  const question = parseText(raw.question);
  const choices = parseItems(raw.choices, 2);
  const correctID = parseText(raw.correct);
  if (!question || !choices || !correctID) return null;
  if (!choices.some((choice) => choice.id === correctID)) return null;
  return { question, choices, correctID };
}

export function checkTapChoice(config: TapChoiceConfig, choiceID: string): AnswerStatus {
  return choiceID === config.correctID ? 'complete' : 'retry';
}
