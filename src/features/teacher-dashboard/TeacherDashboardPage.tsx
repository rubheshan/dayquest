import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card } from '../../components';
import { useAuth } from '../authentication';
import type { Progress, Report, StudentPerformance } from '../../types';
import { ClassInsightsCard } from './ClassInsightsCard';
import { ReportPreview } from './ReportPreview';
import { StudentPerformanceList } from './StudentPerformanceList';
import { StudentProgressPanel } from './StudentProgressPanel';
import { computeClassInsights, toCsv } from './reportSummary';
import type { StudentBadgeRecord } from './teacherReportingRepository';
import {
  deleteReport,
  generateReport,
  viewDashboard,
  viewStudentDetails,
} from './teacherService';
import './teacherDashboard.css';

function downloadCsv(text: string) {
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dayquest-students.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export function TeacherDashboardPage() {
  const { user } = useAuth();
  const teacherID = user?.teacherID ?? null;

  const [students, setStudents] = useState<StudentPerformance[]>([]);
  const [badgesByStudent, setBadgesByStudent] = useState<
    Record<string, StudentBadgeRecord[]>
  >({});
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedStudent, setSelectedStudent] =
    useState<StudentPerformance | null>(null);
  const [selectedProgress, setSelectedProgress] = useState<Progress | null>(
    null,
  );
  const [selectedBadges, setSelectedBadges] = useState<StudentBadgeRecord[]>(
    [],
  );
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [generatingStudentId, setGeneratingStudentId] = useState<string | null>(
    null,
  );
  const [deletingReportId, setDeletingReportId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const latestSelection = useRef<string | null>(null);

  const handleRefresh = useCallback(async () => {
    setLoadingDashboard(true);
    setErrorMessage(null);
    setStatusMessage(null);
    latestSelection.current = null;
    setSelectedStudent(null);
    setSelectedProgress(null);
    setSelectedBadges([]);

    try {
      const data = await viewDashboard();
      setStudents(data.students);
      setBadgesByStudent(data.badgesByStudent);
      setReports(data.reports);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to load Teacher Dashboard.',
      );
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    viewDashboard()
      .then((data) => {
        if (!active) return;
        setStudents(data.students);
        setBadgesByStudent(data.badgesByStudent);
        setReports(data.reports);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load Teacher Dashboard.',
        );
      })
      .finally(() => {
        if (active) {
          setLoadingDashboard(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSelectStudent(student: StudentPerformance) {
    latestSelection.current = student.studentID;
    setSelectedStudent(student);
    setLoadingProgress(true);
    setErrorMessage(null);

    try {
      const details = await viewStudentDetails(student.studentID);
      if (latestSelection.current !== student.studentID) return;
      setSelectedProgress(details.progress);
      setSelectedBadges(details.badges);
    } catch (err) {
      if (latestSelection.current !== student.studentID) return;
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to load student learning progress.',
      );
      setSelectedProgress(student.progress);
      setSelectedBadges(badgesByStudent[student.studentID] ?? []);
    } finally {
      if (latestSelection.current === student.studentID) {
        setLoadingProgress(false);
      }
    }
  }

  async function handleGenerateReport(
    student: StudentPerformance,
    teacherNote?: string,
  ) {
    setGeneratingStudentId(student.studentID);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const createdReport = await generateReport(student, teacherID, {
        teacherNote,
        earnedBadgesCount: badgesByStudent[student.studentID]?.length ?? 0,
      });
      setReports((prev) => [createdReport, ...prev]);
      setStatusMessage(`Report generated for ${student.name}.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate report.',
      );
    } finally {
      setGeneratingStudentId(null);
    }
  }

  async function handleDeleteReport(reportID: number) {
    setDeletingReportId(reportID);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      await deleteReport(reportID);
      setReports((prev) => prev.filter((item) => item.reportID !== reportID));
      setStatusMessage(`Report #${reportID} deleted.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to delete report.',
      );
    } finally {
      setDeletingReportId(null);
    }
  }

  const classStudents = students.filter(
    (student) => student.teacherID !== null && student.teacherID === teacherID,
  );
  const unassignedCount = students.filter(
    (student) => student.teacherID === null,
  ).length;

  const insights = computeClassInsights(classStudents);
  const totalCompletedTasks = classStudents.reduce(
    (sum, student) => sum + (student.progress?.completedTasks.length ?? 0),
    0,
  );
  const totalCompletedMissions = classStudents.reduce(
    (sum, student) =>
      sum +
      (student.progress?.missions.filter((m) => m.status === 'completed')
        .length ?? 0),
    0,
  );
  const totalBadgesEarned = classStudents.reduce(
    (sum, student) => sum + (badgesByStudent[student.studentID]?.length ?? 0),
    0,
  );

  return (
    <div className="dq-page">
      <div className="dq-tr-hero">
        <div className="dq-page__header">
          <h1>Teacher Dashboard</h1>
          <p>
            Monitor class performance, inspect student missions and badges, and
            generate progress reports.
          </p>
        </div>

        <div className="dq-tr-hero__actions">
          <Button
            variant="outline"
            disabled={loadingDashboard || classStudents.length === 0}
            onClick={() => downloadCsv(toCsv(classStudents))}
          >
            Download CSV
          </Button>

          <Button
            variant="outline"
            disabled={loadingDashboard}
            onClick={() => void handleRefresh()}
          >
            {loadingDashboard ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div className="dq-feedback" role="status">
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div className="dq-error" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="dq-tr-stats">
        <div className="dq-tr-stat dq-tr-stat--sun">
          <span className="dq-tr-stat__label">Students Monitored</span>
          <span className="dq-tr-stat__value">{classStudents.length}</span>
          <span className="dq-tr-stat__hint">
            {insights.activeStudentsCount} active in missions
          </span>
        </div>

        <div className="dq-tr-stat dq-tr-stat--mint">
          <span className="dq-tr-stat__label">Average Points</span>
          <span className="dq-tr-stat__value">{insights.averagePoints}</span>
          <span className="dq-tr-stat__hint">
            {totalCompletedTasks} tasks • {totalBadgesEarned} badges
          </span>
        </div>

        <div className="dq-tr-stat dq-tr-stat--sky">
          <span className="dq-tr-stat__label">Completed Missions</span>
          <span className="dq-tr-stat__value">{totalCompletedMissions}</span>
          <span className="dq-tr-stat__hint">
            {insights.studentsNeedingSupport.length} need support
          </span>
        </div>

        <div className="dq-tr-stat dq-tr-stat--coral">
          <span className="dq-tr-stat__label">Generated Reports</span>
          <span className="dq-tr-stat__value">{reports.length}</span>
          <span className="dq-tr-stat__hint">Saved to PPDK records</span>
        </div>
      </div>

      {loadingDashboard ? (
        <Card title="Loading Dashboard">
          <p className="dq-muted">
            Retrieving student performance, badges, and reports...
          </p>
        </Card>
      ) : (
        <>
          <ClassInsightsCard
            students={classStudents}
            onSelectStudent={(student) => void handleSelectStudent(student)}
          />

          <StudentPerformanceList
            students={classStudents}
            badgesByStudent={badgesByStudent}
            unassignedCount={unassignedCount}
            selectedStudentId={selectedStudent?.studentID ?? null}
            generatingStudentId={generatingStudentId}
            onSelectStudent={(student) => void handleSelectStudent(student)}
            onGenerateReport={(student) => void handleGenerateReport(student)}
          />

          <StudentProgressPanel
            student={selectedStudent}
            progress={selectedProgress}
            badges={selectedBadges}
            loading={loadingProgress}
            generating={
              selectedStudent !== null &&
              generatingStudentId === selectedStudent.studentID
            }
            onGenerateReportWithNote={(student, note) =>
              handleGenerateReport(student, note)
            }
          />

          <ReportPreview
            reports={reports}
            deletingReportId={deletingReportId}
            onDeleteReport={(id) => void handleDeleteReport(id)}
          />
        </>
      )}
    </div>
  );
}
