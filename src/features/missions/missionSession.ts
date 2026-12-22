import { readStorage, removeStorage, writeStorage } from '../../lib/storage';
import type { Activity, Mission } from '../../types';

/** Points for a step that has no reward set in the database. */
const DEFAULT_STEP_POINTS = 10;

/**
 * Where a child is in a mission. These functions never change a session, they
 * return a new one, so the rules can be tested without any screen.
 */
export interface MissionSession {
  completedIDs: number[];
  stepIndex: number;
  phase: 'working' | 'step_finished' | 'mission_finished';
}

export const NEW_SESSION: MissionSession = {
  completedIDs: [],
  stepIndex: 0,
  phase: 'working',
};

/**
 * Finishes the current step. Finishing it twice changes nothing, so a double
 * tap can never add points twice.
 */
export function finishStep(session: MissionSession, mission: Mission): MissionSession {
  const activity = mission.activities[session.stepIndex];
  if (session.phase !== 'working' || !activity) return session;

  const isLastStep = session.stepIndex === mission.activities.length - 1;
  return {
    ...session,
    completedIDs: [...session.completedIDs, activity.activityID],
    phase: isLastStep ? 'mission_finished' : 'step_finished',
  };
}

export function goToNextStep(session: MissionSession): MissionSession {
  if (session.phase !== 'step_finished') return session;
  return { ...session, stepIndex: session.stepIndex + 1, phase: 'working' };
}

export function getStepPoints(activity: Activity): number {
  return activity.reward?.points ?? DEFAULT_STEP_POINTS;
}

/** Counted from finished steps, never added up as taps arrive. */
export function getMissionPoints(session: MissionSession, mission: Mission): number {
  return mission.activities
    .filter((activity) => session.completedIDs.includes(activity.activityID))
    .reduce((total, activity) => total + getStepPoints(activity), 0);
}

function sessionKey(studentID: string, missionID: number): string {
  return `mission_session:${studentID}:${missionID}`;
}

export function hasSavedSession(studentID: string | null, missionID: number): boolean {
  if (!studentID) return false;
  return readStorage<number[]>(sessionKey(studentID, missionID), []).length > 0;
}

/** Continues at the first unfinished step, even if the mission was edited. */
export function loadSession(studentID: string | null, mission: Mission): MissionSession {
  if (!studentID) return NEW_SESSION;
  const saved = readStorage<unknown>(sessionKey(studentID, mission.missionID), []);
  if (!Array.isArray(saved)) return NEW_SESSION;

  const stepIndex = mission.activities.findIndex(
    (activity) => !saved.includes(activity.activityID),
  );
  if (stepIndex <= 0) return NEW_SESSION;
  return {
    completedIDs: mission.activities.slice(0, stepIndex).map((item) => item.activityID),
    stepIndex,
    phase: 'working',
  };
}

export function saveSession(
  studentID: string | null,
  missionID: number,
  session: MissionSession,
): void {
  if (!studentID) return;
  if (session.phase === 'mission_finished' || session.completedIDs.length === 0) {
    removeStorage(sessionKey(studentID, missionID));
  } else {
    writeStorage(sessionKey(studentID, missionID), session.completedIDs);
  }
}
