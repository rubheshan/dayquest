import type { ActivityTypeDefinition } from '../../activityType';
import { checkSequence, parseSequence, type SequenceConfig } from './logic';
import { SequenceView } from './SequenceView';

export const sequenceActivity: ActivityTypeDefinition<SequenceConfig, string[]> = {
  type: 'sequence',
  parseConfig: parseSequence,
  getPrompt: (config) => config.question,
  checkAnswer: checkSequence,
  View: SequenceView,
};
