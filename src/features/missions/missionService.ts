import { MISSIONS } from '../../data';
import { readStorage, writeStorage } from '../../lib/storage';
import { supabase } from '../../lib/supabase';
import type { Activity, Mission } from '../../types';

const MISSIONS_CACHE_KEY = 'cached_missions';

interface GuidanceRow {
  visual_instruction: string;
  audio_instruction: string;
}

interface RewardRow {
  id: number;
  points: number;
  badge: string | null;
}

interface ActivityRow {
  id: number;
  mission_id: number;
  step_order: number;
  task_name: string;
  instructions: string;
  guidance: GuidanceRow | GuidanceRow[] | null;
  rewards: RewardRow | RewardRow[] | null;
}

interface MissionRow {
  id: number;
  title: string;
  description: string;
  is_active: boolean;
  activities: ActivityRow[] | null;
}

function firstOrNull<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapActivityRow(row: ActivityRow): Activity {
  const guidance = firstOrNull(row.guidance);
  const reward = firstOrNull(row.rewards);

  return {
    activityID: row.id,
    missionID: row.mission_id,
    stepOrder: row.step_order,
    taskName: row.task_name,
    instructions: row.instructions,
    guidance: {
      visualInstruction: guidance?.visual_instruction || row.instructions,
      audioInstruction: guidance?.audio_instruction || row.instructions,
    },
    reward: reward
      ? {
          rewardID: reward.id,
          points: reward.points,
          badge: reward.badge ?? 'Star Step',
        }
      : null,
  };
}

function mapMissionRow(row: MissionRow): Mission {
  const activities = [...(row.activities ?? [])]
    .sort((a, b) => a.step_order - b.step_order)
    .map(mapActivityRow);

  return {
    missionID: row.id,
    title: row.title,
    description: row.description,
    learningLevel: 'Beginner',
    activities,
  };
}

/**
 * Mission & Activity Module (Section 2.2 & 3.1: viewMissions(), startMission()).
 * Fetches active missions, activities, guidance, and rewards from Supabase.
 */
export async function viewMissions(): Promise<Mission[]> {
  try {
    const { data, error } = await supabase
      .from('missions')
      .select(
        'id, title, description, is_active, activities(id, mission_id, step_order, task_name, instructions, guidance(visual_instruction, audio_instruction), rewards(id, points, badge))',
      )
      .eq('is_active', true)
      .order('id', { ascending: true });

    if (error) throw new Error(error.message);

    const rows = (data ?? []) as MissionRow[];
    if (rows.length > 0) {
      const mapped = rows.map(mapMissionRow);
      writeStorage(MISSIONS_CACHE_KEY, mapped);
      return mapped;
    }
  } catch {
    const cached = readStorage<Mission[]>(MISSIONS_CACHE_KEY, []);
    if (cached.length > 0) return cached;
  }

  return MISSIONS;
}

export async function startMission(missionID: number): Promise<Mission | undefined> {
  const missions = await viewMissions();
  return missions.find((mission) => mission.missionID === missionID);
}
