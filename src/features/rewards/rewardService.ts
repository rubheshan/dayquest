import { playRewardSound } from '../../lib/sound';
import { readStorage, writeStorage } from '../../lib/storage';
import { supabase } from '../../lib/supabase';
import type { ActivityReward, Reward } from '../../types';
import {
  enqueueSyncItem,
  flushSyncQueue,
  hasPendingSyncItems,
} from '../offline-sync';

function cacheKey(studentID: string): string {
  return `student_rewards:${studentID}`;
}

interface StudentRewardRow {
  id: number;
  reward_id: number;
  earned_at: string;
  rewards:
    | { id: number; points: number; badge: string | null }
    | { id: number; points: number; badge: string | null }[]
    | null;
}

function mapStudentRewardRow(row: StudentRewardRow): Reward {
  const reward = Array.isArray(row.rewards) ? row.rewards[0] : row.rewards;
  return {
    rewardID: row.reward_id,
    points: reward?.points ?? 0,
    badge: reward?.badge ?? 'Star Learner',
    title: `Earned on ${row.earned_at.slice(0, 10)}`,
  };
}

/**
 * Reward module (Section 2.2 & 3.1).
 * Reads and persists student_rewards in Supabase with offline-sync fallback.
 */
export async function getEarnedRewards(studentID: string | null): Promise<Reward[]> {
  if (!studentID) return [];

  // Until everything is sent, the copy on this device is the newest one.
  if (!navigator.onLine || hasPendingSyncItems(studentID)) {
    const local = readStorage<Reward[]>(cacheKey(studentID), []);
    if (!navigator.onLine || local.length > 0) return local;
  }

  try {
    const { data, error } = await supabase
      .from('student_rewards')
      .select('id, reward_id, earned_at, rewards(id, points, badge)')
      .eq('student_id', studentID)
      .order('earned_at', { ascending: false });

    if (error) throw new Error(error.message);

    const mapped = ((data ?? []) as StudentRewardRow[]).map(mapStudentRewardRow);
    writeStorage(cacheKey(studentID), mapped);
    return mapped;
  } catch {
    return readStorage<Reward[]>(cacheKey(studentID), []);
  }
}

export async function awardMissionReward(
  studentID: string | null,
  missionTitle: string,
  activityReward?: ActivityReward | null,
): Promise<Reward> {
  playRewardSound();

  const rewardID = activityReward?.rewardID ?? Date.now();
  const points = activityReward?.points ?? 15;
  const badge = activityReward?.badge ?? `${missionTitle} Star`;

  const fallbackReward: Reward = {
    rewardID,
    points,
    badge,
    title: `Completed ${missionTitle}`,
  };

  if (!studentID || !activityReward) return fallbackReward;

  const existing = readStorage<Reward[]>(cacheKey(studentID), []);
  writeStorage(cacheKey(studentID), [
    fallbackReward,
    ...existing.filter((item) => item.rewardID !== fallbackReward.rewardID),
  ]);

  // Queue first, then send, so a hanging network cannot lose the reward.
  enqueueSyncItem({
    type: 'reward_claim',
    payload: { studentID, rewardID: activityReward.rewardID },
  });
  void flushSyncQueue();
  return fallbackReward;
}
