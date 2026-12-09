import type { Reward } from '../../types';

/**
 * Reward module skeleton (Section 2.2 & 3.1).
 * TODO: Persist earned rewards to backend/Supabase.
 */
export function getEarnedRewards(): Reward[] {
  return [];
}

export function awardMissionReward(missionTitle: string): Reward | null {
  void missionTitle;
  return null;
}
