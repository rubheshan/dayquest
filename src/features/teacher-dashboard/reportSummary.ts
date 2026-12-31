import type { Report, StudentPerformance } from '../../types';

export interface MissionInsight {
  missionID: number;
  missionTitle: string;
  startedCount: number;
  completedCount: number;
  completionRate: number;
}

export interface ClassInsights {
  averagePoints: number;
  activeStudentsCount: number;
  studentsNeedingSupport: StudentPerformance[];
  topStudents: StudentPerformance[];
  missionInsights: MissionInsight[];
}

export function buildReportSummary(
  student: StudentPerformance,
  teacherNote?: string,
): string {
  const tasks = student.progress?.completedTasks ?? [];
  const points = student.progress?.totalPoints ?? 0;
  const head = `${student.name} (${student.learningLevel}) has completed ${tasks.length} task(s) and earned ${points} point(s).`;
  const detail = tasks.length
    ? `${head} Completed: ${tasks.join(', ')}.`
    : `${head} No completed tasks are recorded yet.`;

  const cleanNote = teacherNote?.trim();
  return cleanNote ? `${detail} Teacher note: ${cleanNote}` : detail;
}

export function getStudentStatus(
  student: StudentPerformance,
): 'on_track' | 'in_progress' | 'needs_support' {
  const completedTasks = student.progress?.completedTasks.length ?? 0;
  const completedMissions =
    student.progress?.missions.filter((m) => m.status === 'completed').length ??
    0;

  if (completedMissions > 0) return 'on_track';
  if (completedTasks > 0) return 'in_progress';
  return 'needs_support';
}

export function computeClassInsights(
  students: StudentPerformance[],
): ClassInsights {
  if (students.length === 0) {
    return {
      averagePoints: 0,
      activeStudentsCount: 0,
      studentsNeedingSupport: [],
      topStudents: [],
      missionInsights: [],
    };
  }

  const totalPoints = students.reduce(
    (sum, s) => sum + (s.progress?.totalPoints ?? 0),
    0,
  );
  const averagePoints = Math.round(totalPoints / students.length);
  const activeStudentsCount = students.filter(
    (s) => (s.progress?.completedTasks.length ?? 0) > 0,
  ).length;

  const studentsNeedingSupport = students.filter(
    (s) => getStudentStatus(s) === 'needs_support',
  );

  const topStudents = [...students]
    .filter((s) => (s.progress?.totalPoints ?? 0) > 0)
    .sort(
      (a, b) =>
        (b.progress?.totalPoints ?? 0) - (a.progress?.totalPoints ?? 0),
    )
    .slice(0, 3);

  const missionMap = new Map<
    number,
    { missionID: number; missionTitle: string; started: number; completed: number }
  >();

  for (const student of students) {
    for (const mission of student.progress?.missions ?? []) {
      const current = missionMap.get(mission.missionID) ?? {
        missionID: mission.missionID,
        missionTitle: mission.missionTitle,
        started: 0,
        completed: 0,
      };
      current.started += 1;
      if (mission.status === 'completed') current.completed += 1;
      missionMap.set(mission.missionID, current);
    }
  }

  const missionInsights: MissionInsight[] = [...missionMap.values()]
    .map((item) => ({
      missionID: item.missionID,
      missionTitle: item.missionTitle,
      startedCount: item.started,
      completedCount: item.completed,
      completionRate: Math.round((item.completed / students.length) * 100),
    }))
    .sort((a, b) => b.completionRate - a.completionRate);

  return {
    averagePoints,
    activeStudentsCount,
    studentsNeedingSupport,
    topStudents,
    missionInsights,
  };
}

export function formatReportText(report: Report): string {
  return [
    'DayQuest — Student Progress Report',
    `Report #: ${report.reportID}`,
    `Date: ${report.reportDate}`,
    `Student: ${report.studentName}`,
    `Completed Tasks: ${report.completedTasksCount}`,
    `Total Points: ${report.totalPoints}`,
    '',
    'Evaluation Summary:',
    report.summary,
  ].join('\n');
}

function cell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`; // stop spreadsheet formula injection
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(students: StudentPerformance[]): string {
  const head = ['Student', 'Level', 'Completed tasks', 'Points', 'Last updated'];
  const body = students.map((s) => [
    s.name,
    s.learningLevel,
    s.progress?.completedTasks.length ?? 0,
    s.progress?.totalPoints ?? 0,
    s.progress?.updatedAt?.slice(0, 10) ?? '',
  ]);
  return [head, ...body].map((row) => row.map(cell).join(',')).join('\r\n');
}
