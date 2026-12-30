import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components';
import { useAuth } from '../authentication';
import { viewMissions } from '../missions/missionService';
import type { Mission, Progress, Report, StudentPerformance } from '../../types';
import { countFinished, countText, getChartMissions, hasStarted } from './classChart';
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
import '../../styles/wall.css';
import './dashboard.css';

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
  const [missions, setMissions] = useState<Mission[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState('');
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
  const [reportMessage, setReportMessage] = useState<string | null>(null);
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const latestSelection = useRef<string | null>(null);
  const pupilRef = useRef<HTMLDivElement>(null);

  const handleRefresh = useCallback(async () => {
    setLoadingDashboard(true);
    setErrorMessage(null);
    setReportMessage(null);
    setDeleteMessage(null);
    latestSelection.current = null;
    setSelectedStudent(null);
    setSelectedProgress(null);

    try {
      const [data, missionList] = await Promise.all([viewDashboard(), viewMissions()]);
      setStudents(data.students);
      setMissions(missionList);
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

    Promise.all([viewDashboard(), viewMissions()])
      .then(([data, missionList]) => {
        if (!active) return;
        setStudents(data.students);
        setMissions(missionList);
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
    setSelectedProgress(student.progress);
    setLoadingProgress(true);
    setErrorMessage(null);
    setReportMessage(null);

    // On a narrow screen the student's page is under the chart.
    const pupil = pupilRef.current;
    if (pupil && pupil.getBoundingClientRect().top > window.innerHeight * 0.7) {
      pupil.scrollIntoView({ behavior: 'smooth' });
    }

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
    } finally {
      if (latestSelection.current === student.studentID) {
        setLoadingProgress(false);
      }
    }
  }

  async function handleGenerateReport(student: StudentPerformance) {
    setGeneratingStudentId(student.studentID);
    setErrorMessage(null);
    setReportMessage(null);

    try {
      const createdReport = await generateReport(student, teacherID);
      setReports((prev) => [createdReport, ...prev]);
      setReportMessage(`Report generated for ${student.name}.`);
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
    setDeleteMessage(null);

    try {
      await deleteReport(reportID);
      setReports((prev) => prev.filter((item) => item.reportID !== reportID));
      setDeleteMessage(`Report #${reportID} deleted.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to delete report.',
      );
    } finally {
      setDeletingReportId(null);
    }
  }

  const classStudents = students
    .filter((student) => student.teacherID !== null && student.teacherID === teacherID)
    .sort((a, b) => a.name.localeCompare(b.name));
  const waiting = students.filter((student) => student.teacherID === null).length;

  const query = search.trim().toLowerCase();
  const shown = classStudents.filter(
    (student) =>
      student.name.toLowerCase().includes(query) ||
      student.learningLevel.toLowerCase().includes(query),
  );

  const finished = classStudents.reduce((sum, student) => sum + countFinished(student), 0);
  const notStarted = classStudents.filter((student) => !hasStarted(student));

  const chartMissions = getChartMissions(missions, classStudents);
  const pupil = selectedStudent ?? classStudents[0];
  const pupilProgress = selectedStudent ? selectedProgress : (pupil?.progress ?? null);

  return (
    <div className="wall" data-light="class">
      <header className="wall-top">
        <h1>Teacher Dashboard</h1>
        {!loadingDashboard && classStudents.length > 0 && (
          <p>
            {countText(classStudents.length, 'student')}, {countText(finished, 'mission')}{' '}
            finished.
            {notStarted.length === 1 && ` ${notStarted[0].name} has not started yet.`}
            {notStarted.length > 1 && ` ${notStarted.length} have not started yet.`}
          </p>
        )}
        <div className="wall-tools">
          <button
            type="button"
            className="dq-textlink"
            disabled={loadingDashboard || classStudents.length === 0}
            onClick={() => downloadCsv(toCsv(classStudents))}
          >
            Download CSV
          </button>
          <button
            type="button"
            className="dq-textlink"
            disabled={loadingDashboard}
            onClick={() => void handleRefresh()}
          >
            {loadingDashboard ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </header>

      {errorMessage && (
        <div className="dq-error" role="alert">
          {errorMessage}
        </div>
      )}

      {loadingDashboard ? (
        <p className="wall-wait">Getting your class ready...</p>
      ) : (
        <div className="wall-sheets">
          <section className="sheet class-sheet" aria-labelledby="class-title">
            {classStudents.length === 0 ? (
              <>
                <h2 id="class-title">Class chart</h2>
                <p>No students are in your class yet.</p>
              </>
            ) : (
              <StudentPerformanceList
                students={shown}
                missions={chartMissions}
                selectedStudentId={pupil?.studentID ?? null}
                onSelectStudent={(student) => void handleSelectStudent(student)}
                empty={`No students match "${search}".`}
                corner={
                  <div className="class-corner">
                    <h2 id="class-title">Class chart</h2>
                    <label className="dq-field">
                      <span className="dq-sr">Find a student</span>
                      <input
                        type="search"
                        value={search}
                        placeholder="Find a student"
                        onChange={(event) => setSearch(event.target.value)}
                      />
                    </label>
                  </div>
                }
              />
            )}

            {waiting > 0 && (
              <p className="class-waiting">
                {countText(waiting, 'student is', 'students are')} waiting for a class.{' '}
                <Link to="/teacher/students" className="dq-textlink">
                  Add {waiting === 1 ? 'this student' : 'them'}
                </Link>
              </p>
            )}
          </section>

          {pupil && (
            <div className="wall-side" ref={pupilRef}>
              <StudentProgressPanel
                key={pupil.studentID}
                student={pupil}
                progress={pupilProgress}
                missions={chartMissions}
                loading={loadingProgress}
              >
                <Button
                  disabled={generatingStudentId === pupil.studentID}
                  onClick={() => void handleGenerateReport(pupil)}
                >
                  {generatingStudentId === pupil.studentID ? 'Generating...' : 'Generate Report'}
                </Button>
                <p className="pupil-message" role="status">
                  {reportMessage}
                </p>
              </StudentProgressPanel>
            </div>
          )}

          <div className="wall-reports">
            <ReportPreview
              reports={reports}
              deletingReportId={deletingReportId}
              onDeleteReport={(id) => void handleDeleteReport(id)}
            />
            <p role="status">{deleteMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}
