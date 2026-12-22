import type { ActivityTypeDefinition } from '../../activityType';
import { checkMatch, parseMatch, type MatchConfig, type MatchedIDs } from './logic';
import { MatchView } from './MatchView';

export const matchActivity: ActivityTypeDefinition<MatchConfig, MatchedIDs[]> = {
  type: 'match',
  parseConfig: parseMatch,
  getPrompt: (config) => config.question,
  checkAnswer: checkMatch,
  View: MatchView,
};
