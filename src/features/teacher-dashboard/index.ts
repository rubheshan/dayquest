export { TeacherDashboardPage } from './TeacherDashboardPage';
export { ClassInsightsCard } from './ClassInsightsCard';
export { StudentPerformanceList } from './StudentPerformanceList';
export { StudentProgressPanel } from './StudentProgressPanel';
export { ReportPreview } from './ReportPreview';
export {
  createTeacherReportingService,
  viewDashboard,
  viewLearningProgress,
  viewStudentDetails,
  generateReport,
  deleteReport,
} from './teacherService';
export type {
  TeacherReportingRepository,
  StudentBadgeRecord,
} from './teacherReportingRepository';
