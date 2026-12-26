export { TeacherDashboardPage } from './TeacherDashboardPage';
export { StudentPerformanceList } from './StudentPerformanceList';
export { StudentProgressPanel } from './StudentProgressPanel';
export { ReportPreview } from './ReportPreview';
export {
  createTeacherReportingService,
  viewDashboard,
  viewLearningProgress,
  generateReport,
  deleteReport,
} from './teacherService';
export type { TeacherReportingRepository } from './teacherReportingRepository';
