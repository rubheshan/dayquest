import type { ComponentType } from 'react';

/** Result of checking one tap or answer. */
export type AnswerStatus =
  | 'complete' // the step is finished
  | 'continue' // correct so far, more to do
  | 'retry'; // not this one, try again

export interface ActivityViewProps<Config, Answer> {
  config: Config;
  /** Picture for activities that have none of their own. */
  picture: string;
  /** Stable number used to shuffle items the same way on every render. */
  seed: number;
  /** True once the step is finished. */
  disabled: boolean;
  onAnswer: (answer: Answer) => AnswerStatus;
}

/**
 * Contract for one kind of interactive activity.
 *
 * To add a new kind: create a folder in ./types that exports a definition, then
 * list it in activityRegistry.ts. No existing file needs any other change.
 */
export interface ActivityTypeDefinition<Config, Answer> {
  /** Value stored in the activities.activity_type database column. */
  type: string;
  /** Reads the database settings. Returns null when they are not usable. */
  parseConfig: (raw: unknown) => Config | null;
  /** The one question to show in large type. Without it, the task name is shown. */
  getPrompt?: (config: Config) => string;
  checkAnswer: (config: Config, answer: Answer) => AnswerStatus;
  View: ComponentType<ActivityViewProps<Config, Answer>>;
}

/** An activity type bound to one activity's settings, ready to show. */
export interface ReadyActivityType {
  type: string;
  prompt: string | null;
  checkAnswer: (answer: unknown) => AnswerStatus;
  View: ComponentType<Omit<ActivityViewProps<unknown, unknown>, 'config'>>;
}
