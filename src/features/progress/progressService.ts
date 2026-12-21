import { readStorage, writeStorage } from '../../lib/storage';
import { supabase } from '../../lib/supabase';
import type { MissionProgress, Progress } from '../../types';
import { enqueueSyncItem } from '../offline-sync';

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

/**
 * Progress module (Section 2.2 & 3.3: updateProgress()).
 * Reads/writes live Supabase progress & activity_completions with localStorage fallback.
 */
export async function getProgress(studentID: string | null): Promise<Progress | null> {
  if (!studentID) return null;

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
      totalPoints,
      missions,
      updatedAt,
    };

    writeStorage(cacheKey(studentID), result);
    return result;
  } catch {
    return readStorage<Progress | null>(cacheKey(studentID), null);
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

  const runUpdate = async (): Promise<Progress | null> => {
    const existing =
      readStorage<Progress | null>(cacheKey(studentID), null) ??
      (await getProgress(studentID));

    const updatedAt = new Date().toISOString();
    const status: 'in_progress' | 'completed' =
      options.completedCount >= options.totalSteps ? 'completed' : 'in_progress';

    const existingTasks = existing?.completedTasks ?? [];
    const nextTasks = existingTasks.includes(options.taskName)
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
      totalPoints: nextTotalPoints,
      missions: nextMissions,
      updatedAt,
    };

    writeStorage(cacheKey(studentID), localNext);

    try {
      const [completionRes, progressRes] = await Promise.all([
        supabase.from('activity_completions').upsert(
          {
            student_id: studentID,
            activity_id: options.activityID,
            completed_at: updatedAt,
          },
          { onConflict: 'student_id,activity_id' },
        ),
        supabase.from('progress').upsert(
          {
            student_id: studentID,
            mission_id: options.missionID,
            completed_tasks: nextMission.completedTasksCount,
            total_points: nextMission.totalPoints,
            status: nextMission.status,
            updated_at: updatedAt,
          },
          { onConflict: 'student_id,mission_id' },
        ),
      ]);

      if (completionRes.error) throw new Error(completionRes.error.message);
      if (progressRes.error) throw new Error(progressRes.error.message);

      return localNext;
    } catch {
      enqueueSyncItem({
        type: 'activity_completion',
        payload: {
          studentID,
          activityID: options.activityID,
          completedAt: updatedAt,
        },
      });
      enqueueSyncItem({
        type: 'progress_update',
        payload: {
          studentID,
          missionID: options.missionID,
          completedTasks: nextMission.completedTasksCount,
          totalPoints: nextMission.totalPoints,
          status: nextMission.status,
          updatedAt,
        },
      });
      return localNext;
    }
  };

  const result = writeChain.then(runUpdate, runUpdate);
  writeChain = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}
