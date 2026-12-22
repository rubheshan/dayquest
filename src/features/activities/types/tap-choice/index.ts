import type { ActivityTypeDefinition } from '../../activityType';
import { checkTapChoice, parseTapChoice, type TapChoiceConfig } from './logic';
import { TapChoiceView } from './TapChoiceView';

export const tapChoiceActivity: ActivityTypeDefinition<TapChoiceConfig, string> = {
  type: 'tap_choice',
  parseConfig: parseTapChoice,
  getPrompt: (config) => config.question,
  checkAnswer: checkTapChoice,
  View: TapChoiceView,
};
