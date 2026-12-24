import { readStorage, writeStorage } from '../../lib/storage';
import { supabase } from '../../lib/supabase';
import type { Mission, MissionProgress, Progress } from '../../types';
import {
  enqueueSyncItem,
  flushSyncQueue,
  hasPendingSyncItems,
} from '../offline-sync';

function cacheKey(studentID: string): string {
  return `student_progress:${studentID}`;
}

interface ProgressRow {
  id: number;
  student_id: string;
  mission_id: number;
  completed_tasks: number;
  total_points: number;
  status: 'in_progress' | 'completed';
  updated_at: string;
  missions?: { title: string } | { title: string }[] | null;
}

interface CompletionRow {
  activity_id: number;
  completed_at: string;
  activities?: { task_name: string } | { task_name: string }[] | null;
}

function getTitle(
  missions: { title: string } | { title: string }[] | null | undefined,
  missionID: number,
): string {
  const item = Array.isArray(missions) ? missions[0] : missions;
  return item?.title ?? `Mission #${missionID}`;
}

function getTaskName(
  activities: { task_name: string } | { task_name: string }[] | null | undefined,
  activityID: number,
): string {
  const item = Array.isArray(activities) ? activities[0] : activities;
  return item?.task_name ?? `Activity #${activityID}`;
}

let writeChain: Promise<void> = Promise.resolve();

// Older caches kept only names. Missions run in order, so recover their
// completed steps from the saved counts when the catalogue is available.
function upgradeHistory(record: Progress | null): Progress | null {
  if (!record || record.completedActivityIDs) return record;
  const catalogue = readStorage<Mission[]>('cached_missions', []);
  const steps = record.missions.flatMap(row =>
    catalogue.find(m => m.missionID === row.missionID)?.activities
      .slice(0, row.completedTasksCount) ?? [],
  );
  const count = record.missions.reduce((sum, row) => sum + row.completedTasksCount, 0);
  if (steps.length !== count || count < record.completedTasks.length) return record;
  return {
    ...record,
    completedTasks: steps.map(step => step.taskName),
    completedActivityIDs: steps.map(step => step.activityID),
  };
}

/**
 * Progress module (Section 2.2 & 3.3: updateProgress()).
 * Reads/writes live Supabase progress & activity_completions with localStorage fallback.
 */
export async function getProgress(studentID: string | null): Promise<Progress | null> {
  if (!studentID) return null;

  // Offline, or until everything is sent, use the copy on this device.
  if (!navigator.onLine || hasPendingSyncItems(studentID)) {
    const local = readStorage<Progress | null>(cacheKey(studentID), null);
    if (!navigator.onLine || local) return upgradeHistory(local);
  }

  try {
    const [progressRes, completionsRes] = await Promise.all([
      supabase
        .from('progress')
        .select('id, student_id, mission_id, completed_tasks, total_points, status, updated_at, missions(title)')
        .eq('student_id', studentID)
        .order('updated_at', { ascending: false }),
      supabase
        .from('activity_completions')
        .select('activity_id, completed_at, activities(task_name)')
        .eq('student_id', studentID)
        .order('completed_at', { ascending: true }),
    ]);

    if (progressRes.error) throw new Error(progressRes.error.message);
    if (completionsRes.error) throw new Error(completionsRes.error.message);

    const progressRows = (progressRes.data ?? []) as ProgressRow[];
    const completionRows = (completionsRes.data ?? []) as CompletionRow[];

    const missions: MissionProgress[] = progressRows.map((row) => ({
      progressID: row.id,
      studentID: row.student_id,
      missionID: row.mission_id,
      missionTitle: getTitle(row.missions, row.mission_id),
      completedTasksCount: row.completed_tasks,
      totalPoints: row.total_points,
      status: row.status,
      updatedAt: row.updated_at,
    }));

    const completedTasks = completionRows.map((row) =>
      getTaskName(row.activities, row.activity_id),
    );
    const totalPoints = missions.reduce((sum, item) => sum + item.totalPoints, 0);
    const updatedAt = missions[0]?.updatedAt ?? null;

    const result: Progress = {
      studentID,
      completedTasks,
      completedActivityIDs: completionRows.map(row => row.activity_id),
      totalPoints,
      missions,
      updatedAt,
    };

    writeStorage(cacheKey(studentID), result);
    return result;
  } catch {
    return upgradeHistory(readStorage<Progress | null>(cacheKey(studentID), null));
  }
}

export function updateProgress(
  studentID: string | null,
  options: {
    missionID: number;
    missionTitle: string;
    activityID: number;
    taskName: string;
    completedCount: number;
    totalSteps: number;
    missionPoints: number;
  },
): Promise<Progress | null> {
  if (!studentID) return Promise.resolve(null);

  const updatedAt = new Date().toISOString();
  const status: 'in_progress' | 'completed' =
    options.completedCount >= options.totalSteps ? 'completed' : 'in_progress';

  // Queue first, then send. The step is safe on this device even if the network
  // hangs or the tablet is closed straight away.
  enqueueSyncItem({
    type: 'activity_completion',
    payload: { studentID, activityID: options.activityID, completedAt: updatedAt },
  });
  enqueueSyncItem({
    type: 'progress_update',
    payload: {
      studentID,
      missionID: options.missionID,
      completedTasks: options.completedCount,
      totalPoints: options.missionPoints,
      status,
      updatedAt,
    },
  });
  void flushSyncQueue();

  const runUpdate = async (): Promise<Progress | null> => {
    const existing =
      upgradeHistory(readStorage<Progress | null>(cacheKey(studentID), null)) ??
      (await getProgress(studentID));

    const existingTasks = existing?.completedTasks ?? [];
    const ids = existing?.completedActivityIDs ?? [];
    const replay = ids.includes(options.activityID);
    const nextTasks = replay
      ? existingTasks
      : [...existingTasks, options.taskName];

    const existingMissions = existing?.missions ?? [];
    const otherMissions = existingMissions.filter(
      (m) => m.missionID !== options.missionID,
    );
    const previousMission = existingMissions.find(
      (m) => m.missionID === options.missionID,
    );

    const nextMission: MissionProgress = {
      progressID: previousMission?.progressID ?? 0,
      studentID,
      missionID: options.missionID,
      missionTitle: options.missionTitle,
      completedTasksCount: Math.max(
        previousMission?.completedTasksCount ?? 0,
        options.completedCount,
      ),
      totalPoints: Math.max(
        previousMission?.totalPoints ?? 0,
        options.missionPoints,
      ),
      status:
        previousMission?.status === 'completed' ? 'completed' : status,
      updatedAt,
    };

    const nextMissions = [nextMission, ...otherMissions];
    const nextTotalPoints = nextMissions.reduce(
      (sum, item) => sum + item.totalPoints,
      0,
    );

    const localNext: Progress = {
      studentID,
      completedTasks: nextTasks,
      completedActivityIDs: replay ? ids : [...ids, options.activityID],
      totalPoints: nextTotalPoints,
      missions: nextMissions,
      updatedAt,
    };

    writeStorage(cacheKey(studentID), localNext);
    return localNext;
  };

  const result = writeChain.then(runUpdate, runUpdate);
  writeChain = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}
