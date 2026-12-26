import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card } from '../../components';
import { useAuth } from '../authentication';
import type { Progress, Report, StudentPerformance } from '../../types';
import { ReportPreview } from './ReportPreview';
import { StudentPerformanceList } from './StudentPerformanceList';
import { StudentProgressPanel } from './StudentProgressPanel';
import {
  deleteReport,
  generateReport,
  viewDashboard,
  viewLearningProgress,
} from './teacherService';
import { toCsv } from './reportSummary';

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
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedStudent, setSelectedStudent] =
    useState<StudentPerformance | null>(null);
  const [selectedProgress, setSelectedProgress] = useState<Progress | null>(
    null,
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

    try {
      const data = await viewDashboard();
      setStudents(data.students);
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
      const progress = await viewLearningProgress(student.studentID);
      if (latestSelection.current !== student.studentID) return;
      setSelectedProgress(progress);
    } catch (err) {
      if (latestSelection.current !== student.studentID) return;
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to load student learning progress.',
      );
      setSelectedProgress(student.progress);
    } finally {
      if (latestSelection.current === student.studentID) {
        setLoadingProgress(false);
      }
    }
  }

  async function handleGenerateReport(student: StudentPerformance) {
    setGeneratingStudentId(student.studentID);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const createdReport = await generateReport(student, teacherID);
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

  return (
    <div className="dq-page">
      <div className="dq-row dq-row--between">
        <div className="dq-page__header">
          <h1>Teacher Dashboard</h1>
          <p>
            Monitor student performance, view learning progress, and generate
            reports.
          </p>
        </div>

        <div className="dq-row">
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

      <div className="dq-grid">
        <Card title="Students Monitored">
          <p className="dq-metric">{classStudents.length}</p>
        </Card>
        <Card title="Completed Tasks">
          <p className="dq-metric">{totalCompletedTasks}</p>
        </Card>
        <Card title="Completed Missions">
          <p className="dq-metric">{totalCompletedMissions}</p>
        </Card>
        <Card title="Generated Reports">
          <p className="dq-metric">{reports.length}</p>
        </Card>
      </div>

      {loadingDashboard ? (
        <Card title="Loading Dashboard">
          <p className="dq-muted">Retrieving student performance and reports...</p>
        </Card>
      ) : (
        <>
          <StudentPerformanceList
            students={classStudents}
            unassignedCount={unassignedCount}
            selectedStudentId={selectedStudent?.studentID ?? null}
            generatingStudentId={generatingStudentId}
            onSelectStudent={(student) => void handleSelectStudent(student)}
            onGenerateReport={(student) => void handleGenerateReport(student)}
          />

          <StudentProgressPanel
            studentName={selectedStudent?.name ?? null}
            progress={selectedProgress}
            loading={loadingProgress}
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
