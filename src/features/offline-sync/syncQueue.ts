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

/** True while this device holds newer data than the server for a student. */
export function hasPendingSyncItems(studentID: string): boolean {
  return getPendingSyncItems().some((item) => item.payload.studentID === studentID);
}

// A request that never answers must not block the items behind it.
const requestTimeout = () => AbortSignal.timeout(10_000);

let activeFlush: Promise<number> | null = null;

/**
 * Sends every pending item. Only one flush runs at a time, and calls made
 * while one is running share its result.
 */
export function flushSyncQueue(): Promise<number> {
  activeFlush ??= sendPendingItems().finally(() => {
    activeFlush = null;
  });
  return activeFlush;
}

async function sendPendingItems(): Promise<number> {
  const attempted = new Set<string>();

  // Re-read the queue every time: a child may finish another step while an item
  // is being sent, and that step must be neither overwritten nor left waiting.
  for (;;) {
    const item = getPendingSyncItems().find((pending) => !attempted.has(pending.id));
    if (!item) return getPendingSyncItems().length;
    attempted.add(item.id);

    try {
      await sendItem(item);
    } catch {
      continue; // Stays in the queue for the next attempt.
    }
    writeStorage(
      QUEUE_KEY,
      getPendingSyncItems().filter((pending) => pending.id !== item.id),
    );
    notifyQueueUpdated();
  }
}

async function sendItem(item: PendingSyncItem): Promise<void> {
  const studentID = String(item.payload.studentID);

  if (item.type === 'activity_completion') {
    const { error } = await supabase.from('activity_completions').upsert(
      {
        student_id: studentID,
        activity_id: Number(item.payload.activityID),
        completed_at: String(item.payload.completedAt ?? new Date().toISOString()),
      },
      { onConflict: 'student_id,activity_id' },
    ).abortSignal(requestTimeout());
    if (error) throw new Error(error.message);
  } else if (item.type === 'progress_update') {
    await sendProgressUpdate(studentID, item.payload);
  } else if (item.type === 'reward_claim') {
    const { error } = await supabase.from('student_rewards').upsert(
      {
        student_id: studentID,
        reward_id: Number(item.payload.rewardID),
      },
      { onConflict: 'student_id,reward_id' },
    ).abortSignal(requestTimeout());
    if (error) throw new Error(error.message);
  }
}

/**
 * A queued update can be older than what the server already has, for example
 * when step 1 was saved offline and step 2 online. Keep the higher values so
 * syncing never takes progress away from a child.
 */
async function sendProgressUpdate(
  studentID: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const missionID = Number(payload.missionID);

  const { data: saved, error: readError } = await supabase
    .from('progress')
    .select('completed_tasks, total_points, status')
    .eq('student_id', studentID)
    .eq('mission_id', missionID)
    .retry(false)
    .abortSignal(requestTimeout())
    .maybeSingle();
  if (readError) throw new Error(readError.message);

  const { error } = await supabase.from('progress').upsert(
    {
      student_id: studentID,
      mission_id: missionID,
      completed_tasks: Math.max(
        Number(payload.completedTasks ?? 0),
        Number(saved?.completed_tasks ?? 0),
      ),
      total_points: Math.max(
        Number(payload.totalPoints ?? 0),
        Number(saved?.total_points ?? 0),
      ),
      status:
        saved?.status === 'completed'
          ? 'completed'
          : String(payload.status ?? 'in_progress'),
      updated_at: String(payload.updatedAt ?? new Date().toISOString()),
    },
    { onConflict: 'student_id,mission_id' },
  ).abortSignal(requestTimeout());
  if (error) throw new Error(error.message);
}
