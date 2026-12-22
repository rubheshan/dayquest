import { supabase } from '../../lib/supabase';
import type { Activity, Mission } from '../../types';

/**
 * Repository contract (Section 4.1 & 4.2: Backend -> Repositories).
 * Keeps database access apart from mission logic and screens.
 */
export interface MissionRepository {
  getActiveMissions(): Promise<Mission[]>;
  getLearningLevel(studentID: string): Promise<string | null>;
}

interface GuidanceRow {
  visual_instruction: string | null;
  audio_instruction: string | null;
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
  activity_type?: string | null;
  activity_config?: unknown;
  guidance: GuidanceRow | GuidanceRow[] | null;
  rewards: RewardRow | RewardRow[] | null;
}

export interface MissionRow {
  id: number;
  title: string;
  description: string;
  learning_level?: string | null;
  picture?: string | null;
  activities: ActivityRow[] | null;
}

const REQUEST_TIMEOUT_MS = 6000;
const UNDEFINED_COLUMN = '42703';

const GUIDANCE_AND_REWARDS =
  'guidance(visual_instruction, audio_instruction), rewards(id, points, badge)';
const MISSION_COLUMNS =
  'id, title, description, learning_level, picture, ' +
  'activities(id, mission_id, step_order, task_name, instructions, activity_type, activity_config, ' +
  `${GUIDANCE_AND_REWARDS})`;
/** Used until migration 0003_mission_activity.sql has been run. */
const MISSION_COLUMNS_BEFORE_0003 =
  'id, title, description, ' +
  `activities(id, mission_id, step_order, task_name, instructions, ${GUIDANCE_AND_REWARDS})`;

function firstOrNull<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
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
    activityType: row.activity_type ?? 'self_check',
    activityConfig: row.activity_config ?? {},
  };
}

export function mapMissionRow(row: MissionRow): Mission {
  return {
    missionID: row.id,
    title: row.title,
    description: row.description,
    learningLevel: capitalise(row.learning_level || 'beginner'),
    picture: row.picture ?? null,
    activities: [...(row.activities ?? [])]
      .sort((a, b) => a.step_order - b.step_order)
      .map(mapActivityRow),
  };
}

function selectMissions(columns: string) {
  return supabase
    .from('missions')
    .select(columns)
    .eq('is_active', true)
    .order('id', { ascending: true })
    // The service falls back to saved missions, which is faster for a child
    // than the library's own repeated attempts.
    .retry(false)
    .abortSignal(AbortSignal.timeout(REQUEST_TIMEOUT_MS));
}

export const supabaseMissionRepository: MissionRepository = {
  async getActiveMissions() {
    let { data, error } = await selectMissions(MISSION_COLUMNS);
    if (error?.code === UNDEFINED_COLUMN) {
      ({ data, error } = await selectMissions(MISSION_COLUMNS_BEFORE_0003));
    }
    if (error) throw new Error(`Failed to load missions: ${error.message}`);
    return ((data ?? []) as unknown as MissionRow[]).map(mapMissionRow);
  },

  async getLearningLevel(studentID) {
    const { data, error } = await supabase
      .from('students')
      .select('learning_level')
      .eq('id', studentID)
      .retry(false)
      .abortSignal(AbortSignal.timeout(REQUEST_TIMEOUT_MS))
      .maybeSingle();
    if (error) throw new Error(`Failed to load learning level: ${error.message}`);
    return (data?.learning_level as string | undefined) ?? null;
  },
};
