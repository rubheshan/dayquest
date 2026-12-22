import type { ActivityTypeDefinition } from '../../activityType';
import { SelfCheckView } from './SelfCheckView';

/** For steps done away from the screen, such as brushing teeth. */
export const selfCheckActivity: ActivityTypeDefinition<Record<string, never>, true> = {
  type: 'self_check',
  parseConfig: () => ({}),
  checkAnswer: () => 'complete',
  View: SelfCheckView,
};
