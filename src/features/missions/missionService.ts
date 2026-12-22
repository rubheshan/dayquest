import { MISSIONS } from '../../data';
import { readStorage, writeStorage } from '../../lib/storage';
import type { Mission } from '../../types';
import { supabaseMissionRepository, type MissionRepository } from './missionRepository';

const MISSIONS_CACHE_KEY = 'cached_missions';
const levelCacheKey = (studentID: string) => `learning_level:${studentID}`;

/** Missions at the child's level come first. Nothing is hidden or locked. */
export function sortForLevel(missions: Mission[], level: string | null): Mission[] {
  if (!level) return missions;
  // The database writes levels in lowercase, the screens show them capitalised.
  const isSameLevel = (other: string) => other.toLowerCase() === level.toLowerCase();
  const rank = (mission: Mission) => (isSameLevel(mission.learningLevel) ? 0 : 1);
  return [...missions].sort((a, b) => rank(a) - rank(b)); // Keeps order within a rank.
}

/**
 * Mission & Activity Module (Section 2.2 & 3.1: viewMissions(), startMission()).
 *
 * Missions come from the database, then the copy saved on this device, then the
 * bundled set, so a child always has something to open (Section 5.3).
 */
export function createMissionService(
  repository: MissionRepository = supabaseMissionRepository,
  isOnline: () => boolean = () => navigator.onLine,
) {
  // Loaded missions stay in memory so starting one needs no second request
  // (Section 3.3: the full payload is ready at startMission()).
  let loaded: Mission[] = [];

  async function loadMissions(): Promise<Mission[]> {
    if (isOnline()) {
      try {
        // A mission without steps cannot be played, so it is not offered.
        const missions = (await repository.getActiveMissions()).filter(
          (mission) => mission.activities.length > 0,
        );
        if (missions.length > 0) {
          writeStorage(MISSIONS_CACHE_KEY, missions);
          return missions;
        }
        return MISSIONS;
      } catch {
        // Fall through to the saved copy.
      }
    }
    const saved = readStorage<Mission[]>(MISSIONS_CACHE_KEY, []);
    return saved.length > 0 ? saved : MISSIONS;
  }

  async function loadLevel(studentID: string | null): Promise<string | null> {
    if (!studentID) return null;
    if (isOnline()) {
      try {
        const level = await repository.getLearningLevel(studentID);
        writeStorage(levelCacheKey(studentID), level);
        return level;
      } catch {
        // Fall through to the saved level.
      }
    }
    return readStorage<string | null>(levelCacheKey(studentID), null);
  }

  async function viewMissions(studentID: string | null = null): Promise<Mission[]> {
    const [missions, level] = await Promise.all([loadMissions(), loadLevel(studentID)]);
    loaded = missions;
    return sortForLevel(missions, level);
  }

  async function startMission(missionID: number): Promise<Mission | undefined> {
    const byID = (mission: Mission) => mission.missionID === missionID;
    return loaded.find(byID) ?? (await viewMissions()).find(byID);
  }

  return { viewMissions, startMission };
}

export const { viewMissions, startMission } = createMissionService();
