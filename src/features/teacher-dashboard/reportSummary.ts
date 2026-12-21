import type { StudentPerformance } from '../../types';

export function buildReportSummary(student: StudentPerformance): string {
  const tasks = student.progress?.completedTasks ?? [];
  const points = student.progress?.totalPoints ?? 0;
  const head = `${student.name} (${student.learningLevel}) has completed ${tasks.length} task(s) and earned ${points} point(s).`;
  return tasks.length
    ? `${head} Completed: ${tasks.join(', ')}.`
    : `${head} No completed tasks are recorded yet.`;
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
