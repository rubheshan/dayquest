import type { Mission, MissionProgress, StudentPerformance } from '../../types';

/** One column of the class chart. */
export interface ChartMission {
  missionID: number;
  title: string;
  picture: string;
  /** Unknown when the mission is no longer offered but a child has progress in it. */
  steps: number | null;
}

/** Every mission on offer, then any older one the class still has progress in. */
export function getChartMissions(
  missions: Mission[],
  students: StudentPerformance[],
): ChartMission[] {
  const records = students.flatMap((student) => student.progress?.missions ?? []);
  const columns = new Map<number, ChartMission>();
  for (const mission of missions) {
    // Without a connection the bundled missions are used, which have their own ids.
    const saved = mission.isBuiltIn
      ? records.find((record) => record.missionTitle === mission.title)
      : undefined;
    const missionID = saved?.missionID ?? mission.missionID;
    columns.set(missionID, {
      missionID,
      title: mission.title,
      picture: mission.picture ?? 'star',
      steps: mission.activities.length,
    });
  }
  for (const record of records) {
    if (!columns.has(record.missionID)) {
      columns.set(record.missionID, {
        missionID: record.missionID,
        title: record.missionTitle,
        picture: 'star',
        steps: null,
      });
    }
  }
  return [...columns.values()].sort((a, b) => a.missionID - b.missionID);
}

export function countFinished(student: StudentPerformance): number {
  return (student.progress?.missions ?? []).filter((m) => m.status === 'completed').length;
}

export function hasStarted(student: StudentPerformance): boolean {
  return (student.progress?.missions.length ?? 0) > 0;
}

export function countText(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Says how far a child is in words, for screen readers and the student card. */
export function describeMission(
  record: MissionProgress | undefined,
  steps: number | null,
): string {
  if (!record) return 'Not started';
  if (record.status === 'completed') return 'Finished';
  return steps
    ? `${record.completedTasksCount} of ${countText(steps, 'step')}`
    : `${countText(record.completedTasksCount, 'step')} so far`;
}

/** "29 Dec", or "29 Dec 2025" for another year. */
export function formatDay(date: string): string {
  const day = new Date(date);
  if (Number.isNaN(day.getTime())) return date;
  const sameYear = day.getFullYear() === new Date().getFullYear();
  return day.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}
