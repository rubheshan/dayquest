import { beforeEach, expect, test, vi } from 'vitest';

interface Call { table: string; method: 'upsert'; row: Record<string, unknown> }
const db = vi.hoisted(() => ({
  calls: [] as Call[],
  savedProgress: null as Record<string, unknown> | null,
  fail: false,
  beforeUpsert: null as (() => void) | null,
}));

vi.mock('../src/lib/supabase', () => ({
  supabase: {
    from: (table: string) => {
      const read = {
        select: () => read,
        eq: () => read,
        retry: () => read,
        abortSignal: () => read,
        maybeSingle: async () => ({ data: db.savedProgress, error: null }),
        upsert: (row: Record<string, unknown>) => ({
          abortSignal: async () => {
            db.beforeUpsert?.();
            db.beforeUpsert = null;
            if (db.fail) return { error: { message: 'offline' } };
            db.calls.push({ table, method: 'upsert', row });
            return { error: null };
          },
        }),
      };
      return read;
    },
  },
}));

const { enqueueSyncItem, flushSyncQueue, getPendingSyncItems } = await import(
  '../src/features/offline-sync/syncQueue'
);

const completion = (activityID: number) => ({
  type: 'activity_completion' as const,
  payload: { studentID: 's1', activityID },
});

beforeEach(() => {
  localStorage.clear();
  Object.assign(db, { calls: [], savedProgress: null, fail: false, beforeUpsert: null });
});

test('a step saved while syncing is sent too, not lost', async () => {
  enqueueSyncItem(completion(1));
  db.beforeUpsert = () => enqueueSyncItem(completion(2));

  expect(await flushSyncQueue()).toBe(0);
  expect(db.calls.map((call) => call.row.activity_id)).toEqual([1, 2]);
});

test('failed items stay queued', async () => {
  db.fail = true;
  enqueueSyncItem(completion(1));
  expect(await flushSyncQueue()).toBe(1);
  expect(getPendingSyncItems()).toHaveLength(1);
});

test('two flushes at once send each item only once', async () => {
  enqueueSyncItem(completion(1));
  await Promise.all([flushSyncQueue(), flushSyncQueue()]);
  expect(db.calls).toHaveLength(1);
});

test('an old queued update never lowers saved progress', async () => {
  db.savedProgress = { completed_tasks: 3, total_points: 30, status: 'completed' };
  enqueueSyncItem({
    type: 'progress_update',
    payload: { studentID: 's1', missionID: 1, completedTasks: 1, totalPoints: 10, status: 'in_progress' },
  });
  await flushSyncQueue();
  expect(db.calls[0].row).toMatchObject({ completed_tasks: 3, total_points: 30, status: 'completed' });
});
