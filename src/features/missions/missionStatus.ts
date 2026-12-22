import type { MissionProgress } from '../../types';

export type MissionStatus = 'not_started' | 'in_progress' | 'completed';

/**
 * A mission being replayed shows as in progress, because "Carry on" is then
 * what happens when the child opens it.
 */
export function getMissionStatus(
  progress: MissionProgress | undefined,
  hasSavedSteps: boolean,
): MissionStatus {
  if (hasSavedSteps) return 'in_progress';
  return progress?.status ?? 'not_started';
}
