import { useCallback, useEffect, useState } from 'react';
import { Button, Card } from '../../components';
import type { Progress, Report, StudentPerformance } from '../../types';
import { ReportPreview } from './ReportPreview';
import { StudentPerformanceList } from './StudentPerformanceList';
import { StudentProgressPanel } from './StudentProgressPanel';
import {
  generateReport,
  viewDashboard,
  viewLearningProgress,
} from './teacherService';

export function TeacherDashboardPage() {
  const [students, setStudents] = useState<StudentPerformance[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedStudent, setSelectedStudent] =
    useState<StudentPerformance | null>(null);
  const [selectedProgress, setSelectedProgress] = useState<Progress | null>(
    null,
  );
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [generatingStudentId, setGeneratingStudentId] = useState<number | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRefresh = useCallback(async () => {
    setLoadingDashboard(true);
    setErrorMessage(null);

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
    setSelectedStudent(student);
    setLoadingProgress(true);
    setErrorMessage(null);

    try {
      const progress = await viewLearningProgress(student.studentID);
      setSelectedProgress(progress);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to load student learning progress.',
      );
      setSelectedProgress(student.progress);
    } finally {
      setLoadingProgress(false);
    }
  }

  async function handleGenerateReport(student: StudentPerformance) {
    setGeneratingStudentId(student.studentID);
    setErrorMessage(null);

    try {
      const createdReport = await generateReport(student);
      setReports((prev) => [createdReport, ...prev]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate report.',
      );
    } finally {
      setGeneratingStudentId(null);
    }
  }

  const totalCompletedTasks = students.reduce(
    (sum, student) => sum + (student.progress?.completedTasks.length ?? 0),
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

        <Button
          variant="outline"
          disabled={loadingDashboard}
          onClick={() => void handleRefresh()}
        >
          {loadingDashboard ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {errorMessage && (
        <div className="dq-error" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="dq-grid">
        <Card title="Students Monitored">
          <p className="dq-metric">{students.length}</p>
        </Card>
        <Card title="Total Completed Tasks">
          <p className="dq-metric">{totalCompletedTasks}</p>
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
            students={students}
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

          <ReportPreview reports={reports} />
        </>
      )}
    </div>
  );
}
