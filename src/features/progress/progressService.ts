import type { Progress } from '../../types';

/**
 * Progress module skeleton (Section 2.2 & 3.3: updateProgress()).
 * TODO: Read and update student progress locally and via backend/Supabase.
 */
export function getProgress(): Progress | null {
  return null;
}

export async function updateProgress(
  completedTask: string,
  pointsEarned: number,
): Promise<Progress | null> {
  void completedTask;
  void pointsEarned;
  return null;
}
