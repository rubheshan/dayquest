import { beforeEach, expect, test, vi } from 'vitest';
import { MISSIONS } from '../src/data';
import type { MissionRepository } from '../src/features/missions/missionRepository';
import type { Mission } from '../src/types';

vi.mock('../src/lib/supabase', () => ({ supabase: {} }));
const { createMissionService } = await import('../src/features/missions/missionService');
const { mapMissionRow } = await import('../src/features/missions/missionRepository');

const mission = (missionID: number, learningLevel = 'Beginner'): Mission => ({
  ...MISSIONS[0],
  missionID,
  learningLevel,
  isBuiltIn: undefined,
});

function fakeRepository(overrides: Partial<MissionRepository> = {}): MissionRepository {
  return {
    getActiveMissions: vi.fn(async () => [mission(1), mission(2, 'Intermediate')]),
    getLearningLevel: vi.fn(async () => 'intermediate'), // As the database spells it.
    ...overrides,
  };
}
const broken = fakeRepository({
  getActiveMissions: () => Promise.reject(new Error('down')),
  getLearningLevel: () => Promise.reject(new Error('down')),
});
const ids = (missions: Mission[]) => missions.map((item) => item.missionID);

beforeEach(() => localStorage.clear());

test("shows the child's level first and hides nothing", async () => {
  const service = createMissionService(fakeRepository(), () => true);
  expect(ids(await service.viewMissions('s1'))).toEqual([2, 1]);
  expect(ids(await service.viewMissions(null))).toEqual([1, 2]);
});

test('starting a listed mission needs no second request', async () => {
  const repository = fakeRepository();
  const service = createMissionService(repository, () => true);
  await service.viewMissions('s1');
  expect((await service.startMission(2))?.missionID).toBe(2);
  expect(repository.getActiveMissions).toHaveBeenCalledTimes(1);
});

test('opening a mission link directly still loads it', async () => {
  const service = createMissionService(fakeRepository(), () => true);
  expect((await service.startMission(2))?.missionID).toBe(2);
  expect(await service.startMission(NaN)).toBeUndefined();
});

test.each([
  ['server failure', broken, true],
  ['no connection', fakeRepository(), false],
])('%s: uses the copy saved on the device, still in level order', async (_name, repository, online) => {
  await createMissionService(fakeRepository(), () => true).viewMissions('s1');
  const service = createMissionService(repository, () => online);
  expect(ids(await service.viewMissions('s1'))).toEqual([2, 1]);
});

test('offline never waits for the network', async () => {
  const repository = fakeRepository();
  await createMissionService(repository, () => false).viewMissions('s1');
  expect(repository.getActiveMissions).not.toHaveBeenCalled();
});

test.each([
  ['nothing saved and server down', broken],
  ['empty database', fakeRepository({ getActiveMissions: async () => [] })],
  ['only a mission without steps', fakeRepository({ getActiveMissions: async () => [{ ...mission(1), activities: [] }] })],
])('%s: uses bundled missions', async (_name, repository) => {
  const missions = await createMissionService(repository, () => true).viewMissions(null);
  expect(missions).toEqual(MISSIONS);
});

test('database rows from before migration 0003 still work', () => {
  const mapped = mapMissionRow({
    id: 5,
    title: 'Old',
    description: 'Old mission',
    activities: [
      { id: 2, mission_id: 5, step_order: 2, task_name: 'B', instructions: 'b', guidance: [], rewards: [] },
      { id: 1, mission_id: 5, step_order: 1, task_name: 'A', instructions: 'a', guidance: null, rewards: { id: 9, points: 5, badge: null } },
    ],
  });
  expect(mapped.learningLevel).toBe('Beginner');
  expect(mapped.activities.map((item) => item.activityID)).toEqual([1, 2]);
  expect(mapped.activities[0]).toMatchObject({ activityType: 'self_check', reward: { points: 5 } });
  expect(mapped.activities[1].guidance.audioInstruction).toBe('b');
});
