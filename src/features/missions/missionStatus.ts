import type { Mission, MissionProgress } from '../../types';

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

/** What a child should see first: a started mission, then the next new one. */
export function pickNextMission(
  missions: Mission[],
  statusOf: (mission: Mission) => MissionStatus,
): Mission | undefined {
  return (
    missions.find((mission) => statusOf(mission) === 'in_progress') ??
    missions.find((mission) => statusOf(mission) === 'not_started') ??
    missions[0]
  );
}
