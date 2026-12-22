import { beforeEach, expect, test } from 'vitest';
import {
  finishStep,
  getMissionPoints,
  goToNextStep,
  hasSavedSession,
  loadSession,
  NEW_SESSION,
  saveSession,
} from '../src/features/missions/missionSession';
import { getMissionStatus, pickNextMission } from '../src/features/missions/missionStatus';
import { MISSIONS } from '../src/data';
import type { MissionProgress } from '../src/types';

const mission = MISSIONS[2]; // 3 steps, 10 points each

beforeEach(() => localStorage.clear());

test('finishing the same step twice counts once', () => {
  const once = finishStep(NEW_SESSION, mission);
  expect(finishStep(once, mission)).toBe(once);
  expect(getMissionPoints(once, mission)).toBe(10);
});

test('plays from the first step to the end', () => {
  let session = NEW_SESSION;
  for (let step = 0; step < 3; step += 1) session = finishStep(goToNextStep(session), mission);
  expect(session.phase).toBe('mission_finished');
  expect(getMissionPoints(session, mission)).toBe(30);
  expect(goToNextStep(session)).toBe(session);
});

test('resumes at the first unfinished step, separately for each child', () => {
  saveSession('aiman', mission.missionID, finishStep(NEW_SESSION, mission));
  expect(loadSession('aiman', mission)).toMatchObject({ stepIndex: 1, phase: 'working' });
  expect(loadSession('meiling', mission)).toEqual(NEW_SESSION);
  expect(hasSavedSession('aiman', mission.missionID)).toBe(true);
});

test('starts over if the saved steps no longer match the mission', () => {
  localStorage.setItem(`dayquest:mission_session:aiman:${mission.missionID}`, '[1,2,3]');
  expect(loadSession('aiman', mission)).toEqual(NEW_SESSION);
  localStorage.setItem(`dayquest:mission_session:aiman:${mission.missionID}`, '{"broken":true}');
  expect(loadSession('aiman', mission)).toEqual(NEW_SESSION);
});

test('mission status', () => {
  const done = { status: 'completed' } as MissionProgress;
  expect(getMissionStatus(undefined, false)).toBe('not_started');
  expect(getMissionStatus(done, false)).toBe('completed');
  expect(getMissionStatus(done, true)).toBe('in_progress');
});

test('the first thing shown is a started mission, then a new one', () => {
  const pick = (statuses: ReturnType<typeof getMissionStatus>[]) => {
    const missions = MISSIONS.slice(0, statuses.length);
    return missions.indexOf(pickNextMission(missions, (item) => statuses[missions.indexOf(item)])!);
  };
  expect(pick(['completed', 'not_started', 'in_progress'])).toBe(2);
  expect(pick(['completed', 'not_started', 'not_started'])).toBe(1);
  expect(pick(['completed', 'completed'])).toBe(0);
});
