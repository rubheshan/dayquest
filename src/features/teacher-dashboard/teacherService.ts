import type { Progress, Report, StudentPerformance } from '../../types';
import {
  supabaseTeacherReportingRepository,
  type ReportRecord,
  type TeacherReportingRepository,
} from './teacherReportingRepository';

export interface TeacherDashboardData {
  students: StudentPerformance[];
  reports: Report[];
}

function hydrateReport(
  record: ReportRecord,
  studentName: string,
  progress: Progress | null,
): Report {
  return {
    reportID: record.reportID,
    teacherID: record.teacherID,
    studentID: record.studentID,
    studentName,
    reportDate: record.reportDate,
    completedTasksCount: progress?.completedTasks.length ?? 0,
    totalPoints: progress?.totalPoints ?? 0,
    summary: record.summary,
  };
}

function buildReportSummary(student: StudentPerformance): string {
  const completedCount = student.progress?.completedTasks.length ?? 0;
  const totalPoints = student.progress?.totalPoints ?? 0;

  return `${student.name} (${student.learningLevel}) has completed ${completedCount} task(s) and earned ${totalPoints} point(s).`;
}

/**
 * Teacher Reporting service (Section 2.2 & 4.2: Teacher Reporting Module / teacher-reporting).
 * Depends only on TeacherReportingRepository to maintain separation between
 * data access, reporting logic, and the teacher-dashboard UI.
 */
export function createTeacherReportingService(
  repository: TeacherReportingRepository = supabaseTeacherReportingRepository,
) {
  return {
    async viewDashboard(): Promise<TeacherDashboardData> {
      const [students, progressList, reportRecords] = await Promise.all([
        repository.getStudents(),
        repository.getAllProgress(),
        repository.getReports(),
      ]);

      const progressByStudentId = new Map<number, Progress>(
        progressList.map((entry) => [entry.studentID, entry]),
      );
      const studentById = new Map(
        students.map((student) => [student.studentID, student]),
      );

      const performanceList: StudentPerformance[] = students.map((student) => ({
        studentID: student.studentID,
        name: student.name,
        learningLevel: student.learningLevel,
        progress: progressByStudentId.get(student.studentID) ?? null,
      }));

      const reports: Report[] = reportRecords.map((record) => {
        const student = studentById.get(record.studentID);
        const progress = progressByStudentId.get(record.studentID) ?? null;
        return hydrateReport(
          record,
          student?.name ?? `Student #${record.studentID}`,
          progress,
        );
      });

      return {
        students: performanceList,
        reports,
      };
    },

    async viewLearningProgress(studentID: number): Promise<Progress | null> {
      return repository.getProgressByStudentId(studentID);
    },

    async generateReport(
      student: StudentPerformance,
      teacherID: number | null = null,
    ): Promise<Report> {
      const reportDate = new Date().toISOString().slice(0, 10);
      const summary = buildReportSummary(student);

      const created = await repository.createReport({
        teacherID,
        studentID: student.studentID,
        reportDate,
        summary,
      });

      return hydrateReport(created, student.name, student.progress);
    },
  };
}

const defaultService = createTeacherReportingService();

export const viewDashboard = () => defaultService.viewDashboard();
export const viewLearningProgress = (studentID: number) =>
  defaultService.viewLearningProgress(studentID);
export const generateReport = (
  student: StudentPerformance,
  teacherID: number | null = null,
) => defaultService.generateReport(student, teacherID);
