import type {
  MissionProgress,
  Progress,
  Report,
  StudentPerformance,
} from '../../types';
import { buildReportSummary } from './reportSummary';
import {
  buildProgressFromRecords,
  supabaseTeacherReportingRepository,
  type ActivityCompletionRecord,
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
    completedTasksCount:
      record.data?.completedTasksCount ?? progress?.completedTasks.length ?? 0,
    totalPoints: record.data?.totalPoints ?? progress?.totalPoints ?? 0,
    summary: record.summary,
  };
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
      const [students, missionProgressList, completions, reportRecords] =
        await Promise.all([
          repository.getStudents(),
          repository.getAllMissionProgress(),
          repository.getActivityCompletions(),
          repository.getReports(),
        ]);

      const missionsByStudent = new Map<string, MissionProgress[]>();
      for (const entry of missionProgressList) {
        const list = missionsByStudent.get(entry.studentID) ?? [];
        list.push(entry);
        missionsByStudent.set(entry.studentID, list);
      }

      const completionsByStudent = new Map<string, ActivityCompletionRecord[]>();
      for (const entry of completions) {
        const list = completionsByStudent.get(entry.studentID) ?? [];
        list.push(entry);
        completionsByStudent.set(entry.studentID, list);
      }

      const progressByStudentId = new Map<string, Progress | null>();
      const studentById = new Map(
        students.map((student) => [student.studentID, student]),
      );

      const performanceList: StudentPerformance[] = students.map((student) => {
        const progress = buildProgressFromRecords(
          student.studentID,
          missionsByStudent.get(student.studentID) ?? [],
          completionsByStudent.get(student.studentID) ?? [],
        );
        progressByStudentId.set(student.studentID, progress);

        return {
          studentID: student.studentID,
          name: student.name,
          learningLevel: student.learningLevel,
          teacherID: student.teacherID,
          progress,
        };
      });

      const reports: Report[] = reportRecords.map((record) => {
        const student = studentById.get(record.studentID);
        const progress = progressByStudentId.get(record.studentID) ?? null;
        return hydrateReport(
          record,
          student?.name ?? 'Student',
          progress,
        );
      });

      return {
        students: performanceList,
        reports,
      };
    },

    async viewLearningProgress(studentID: string): Promise<Progress | null> {
      const [missions, completions] = await Promise.all([
        repository.getMissionProgressByStudentId(studentID),
        repository.getActivityCompletions(studentID),
      ]);
      return buildProgressFromRecords(studentID, missions, completions);
    },

    async generateReport(
      student: StudentPerformance,
      teacherID: string | null,
    ): Promise<Report> {
      if (!teacherID) {
        throw new Error('Only signed-in teachers can generate reports.');
      }
      if (student.teacherID !== teacherID) {
        throw new Error('Add this student to your class before generating a report.');
      }

      const reportDate = new Date().toISOString().slice(0, 10);
      const summary = buildReportSummary(student);
      const completedTasksCount = student.progress?.completedTasks.length ?? 0;
      const completedMissionsCount =
        student.progress?.missions.filter((m) => m.status === 'completed')
          .length ?? 0;
      const totalPoints = student.progress?.totalPoints ?? 0;

      const created = await repository.createReport({
        teacherID,
        studentID: student.studentID,
        reportDate,
        summary,
        data: {
          completedTasksCount,
          completedMissionsCount,
          totalPoints,
        },
      });

      return hydrateReport(created, student.name, student.progress);
    },

    async deleteReport(reportID: number): Promise<void> {
      await repository.deleteReport(reportID);
    },
  };
}

const defaultService = createTeacherReportingService();

export const viewDashboard = () => defaultService.viewDashboard();
export const viewLearningProgress = (studentID: string) =>
  defaultService.viewLearningProgress(studentID);
export const generateReport = (
  student: StudentPerformance,
  teacherID: string | null,
) => defaultService.generateReport(student, teacherID);
export const deleteReport = (reportID: number) =>
  defaultService.deleteReport(reportID);
