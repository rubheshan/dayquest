import type { ActivityTypeDefinition } from '../../activityType';
import { parseSelfCheck, type SelfCheckConfig } from './logic';
import { SelfCheckView } from './SelfCheckView';

/** For steps done away from the screen, such as brushing teeth. */
export const selfCheckActivity: ActivityTypeDefinition<SelfCheckConfig, true> = {
  type: 'self_check',
  parseConfig: parseSelfCheck,
  checkAnswer: () => 'complete',
  View: SelfCheckView,
};
