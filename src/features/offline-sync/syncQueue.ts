import { readStorage, writeStorage } from '../../lib/storage';
import { supabase } from '../../lib/supabase';
import type { PendingSyncItem } from '../../types';

const QUEUE_KEY = 'pending_sync_queue';
export const SYNC_QUEUE_EVENT = 'dayquest:sync-queue-updated';

function notifyQueueUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SYNC_QUEUE_EVENT));
  }
}

export function getPendingSyncItems(): PendingSyncItem[] {
  return readStorage<PendingSyncItem[]>(QUEUE_KEY, []);
}

export function enqueueSyncItem(item: Omit<PendingSyncItem, 'id' | 'createdAt'>): void {
  const queue = getPendingSyncItems();
  const next: PendingSyncItem = {
    ...item,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  writeStorage(QUEUE_KEY, [...queue, next]);
  notifyQueueUpdated();
}

export async function flushSyncQueue(): Promise<number> {
  const queue = getPendingSyncItems();
  if (queue.length === 0) return 0;

  const remaining: PendingSyncItem[] = [];

  for (const item of queue) {
    try {
      if (item.type === 'activity_completion') {
        const studentID = String(item.payload.studentID);
        const activityID = Number(item.payload.activityID);
        const completedAt = String(
          item.payload.completedAt ?? new Date().toISOString(),
        );

        const { error } = await supabase.from('activity_completions').upsert(
          {
            student_id: studentID,
            activity_id: activityID,
            completed_at: completedAt,
          },
          { onConflict: 'student_id,activity_id' },
        );
        if (error) throw new Error(error.message);
      } else if (item.type === 'progress_update') {
        const studentID = String(item.payload.studentID);
        const missionID = Number(item.payload.missionID);
        const completedTasks = Number(item.payload.completedTasks ?? 0);
        const totalPoints = Number(item.payload.totalPoints ?? 0);
        const status = String(item.payload.status ?? 'in_progress');
        const updatedAt = String(
          item.payload.updatedAt ?? new Date().toISOString(),
        );

        const { error } = await supabase.from('progress').upsert(
          {
            student_id: studentID,
            mission_id: missionID,
            completed_tasks: completedTasks,
            total_points: totalPoints,
            status,
            updated_at: updatedAt,
          },
          { onConflict: 'student_id,mission_id' },
        );
        if (error) throw new Error(error.message);
      } else if (item.type === 'reward_claim') {
        const studentID = String(item.payload.studentID);
        const rewardID = Number(item.payload.rewardID);

        const { error } = await supabase.from('student_rewards').upsert(
          {
            student_id: studentID,
            reward_id: rewardID,
          },
          { onConflict: 'student_id,reward_id' },
        );
        if (error) throw new Error(error.message);
      }
    } catch {
      remaining.push(item);
    }
  }

  writeStorage(QUEUE_KEY, remaining);
  notifyQueueUpdated();
  return remaining.length;
}
