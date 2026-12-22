import { createElement } from 'react';
import type { Activity } from '../../types';
import type { ActivityTypeDefinition, ReadyActivityType } from './activityType';
import { matchActivity } from './types/match';
import { selfCheckActivity } from './types/self-check';
import { sequenceActivity } from './types/sequence';
import { tapChoiceActivity } from './types/tap-choice';

type Prepare = (rawConfig: unknown) => ReadyActivityType | null;

/** Hides each type's own Config and Answer types from the rest of the app. */
function register<Config, Answer>(
  definition: ActivityTypeDefinition<Config, Answer>,
): [string, Prepare] {
  return [
    definition.type,
    (rawConfig) => {
      const config = definition.parseConfig(rawConfig);
      if (config === null) return null;
      return {
        type: definition.type,
        prompt: definition.getPrompt?.(config) ?? null,
        checkAnswer: (answer) => definition.checkAnswer(config, answer as Answer),
        View: (props) => createElement(definition.View, { ...props, config }),
      };
    },
  ];
}

/** Every activity type in the app. Add a new one here. */
const ACTIVITY_TYPES = new Map<string, Prepare>([
  register(selfCheckActivity),
  register(tapChoiceActivity),
  register(sequenceActivity),
  register(matchActivity),
]);

const prepareSelfCheck = register(selfCheckActivity)[1];
const readyTypes = new WeakMap<Activity, ReadyActivityType>();

/**
 * Finds how to show and check an activity. A mistyped type or broken settings
 * in the database fall back to "I did this step!", so a child is never stuck.
 */
export function getActivityType(activity: Activity): ReadyActivityType {
  let ready = readyTypes.get(activity);
  if (!ready) {
    ready =
      ACTIVITY_TYPES.get(activity.activityType ?? 'self_check')?.(activity.activityConfig) ??
      (prepareSelfCheck({}) as ReadyActivityType);
    readyTypes.set(activity, ready); // Keeps the same component between renders.
  }
  return ready;
}
