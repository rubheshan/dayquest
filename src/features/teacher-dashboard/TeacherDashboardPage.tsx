import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components';
import { useAuth } from '../authentication';
import { viewMissions } from '../missions/missionService';
import type { Mission, Progress, Report, StudentPerformance } from '../../types';
import {
  countFinished,
  countText,
  getChartMissions,
  hasStarted,
} from './classChart';
import { ClassInsightsCard } from './ClassInsightsCard';
import { ReportPreview } from './ReportPreview';
import { StudentPerformanceList } from './StudentPerformanceList';
import { StudentProgressPanel } from './StudentProgressPanel';
import { computeClassInsights, getStudentStatus, toCsv } from './reportSummary';
import type { StudentBadgeRecord } from './teacherReportingRepository';
import {
  deleteReport,
  generateReport,
  viewDashboard,
  viewStudentDetails,
} from './teacherService';
import '../../styles/wall.css';
import './dashboard.css';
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
  const [missions, setMissions] = useState<Mission[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'points' | 'support'>('name');
  const [teacherNote, setTeacherNote] = useState('');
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
    setSelectedBadges([]);

    try {
      const [data, missionList] = await Promise.all([
        viewDashboard(),
        viewMissions(),
      ]);
      setStudents(data.students);
      setBadgesByStudent(data.badgesByStudent);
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
        setBadgesByStudent(data.badgesByStudent);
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
    setSelectedBadges(badgesByStudent[student.studentID] ?? []);
    setTeacherNote('');
    setLoadingProgress(true);
    setErrorMessage(null);
    setReportMessage(null);

    // On a narrow screen the student's page is under the chart.
    const pupil = pupilRef.current;
    if (pupil && pupil.getBoundingClientRect().top > window.innerHeight * 0.7) {
      pupil.scrollIntoView({ behavior: 'smooth' });
    }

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
    } finally {
      if (latestSelection.current === student.studentID) {
        setLoadingProgress(false);
      }
    }
  }

  async function handleGenerateReport(
    student: StudentPerformance,
    note?: string,
  ) {
    setGeneratingStudentId(student.studentID);
    setErrorMessage(null);
    setReportMessage(null);

    try {
      const createdReport = await generateReport(student, teacherID, {
        teacherNote: note,
        earnedBadgesCount: badgesByStudent[student.studentID]?.length ?? 0,
      });
      setReports((prev) => [createdReport, ...prev]);
      setReportMessage(`Report generated for ${student.name}.`);
      setTeacherNote('');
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
    .filter(
      (student) => student.teacherID !== null && student.teacherID === teacherID,
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  const waiting = students.filter((student) => student.teacherID === null).length;

  const levels = [...new Set(classStudents.map((s) => s.learningLevel))];
  const supportRank = { needs_support: 0, in_progress: 1, on_track: 2 };

  const query = search.trim().toLowerCase();
  const shown = classStudents
    .filter((student) => {
      if (levelFilter !== 'all' && student.learningLevel !== levelFilter) {
        return false;
      }
      if (!query) return true;
      return (
        student.name.toLowerCase().includes(query) ||
        student.learningLevel.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'points') {
        return (b.progress?.totalPoints ?? 0) - (a.progress?.totalPoints ?? 0);
      }
      if (sortBy === 'support') {
        return (
          supportRank[getStudentStatus(a)] - supportRank[getStudentStatus(b)]
        );
      }
      return a.name.localeCompare(b.name);
    });

  const insights = computeClassInsights(classStudents);
  const totalTasks = classStudents.reduce(
    (sum, student) => sum + (student.progress?.completedTasks.length ?? 0),
    0,
  );
  const totalBadges = classStudents.reduce(
    (sum, student) => sum + (badgesByStudent[student.studentID]?.length ?? 0),
    0,
  );
  const finished = classStudents.reduce(
    (sum, student) => sum + countFinished(student),
    0,
  );
  const notStarted = classStudents.filter((student) => !hasStarted(student));

  const chartMissions = getChartMissions(missions, classStudents);
  const pupil = selectedStudent ?? classStudents[0];
  const pupilProgress = selectedStudent
    ? selectedProgress
    : (pupil?.progress ?? null);
  const pupilBadges = selectedStudent
    ? selectedBadges
    : pupil
      ? (badgesByStudent[pupil.studentID] ?? [])
      : [];

  return (
    <div className="wall" data-light="class">
      <header className="wall-top">
        <h1>Teacher Dashboard</h1>
        {!loadingDashboard && classStudents.length > 0 && (
          <p>
            {countText(classStudents.length, 'student')},{' '}
            {countText(finished, 'mission')} finished.
            {notStarted.length === 1 &&
              ` ${notStarted[0].name} has not started yet.`}
            {notStarted.length > 1 &&
              ` ${notStarted.length} have not started yet.`}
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
        <>
          <div className="dq-tr-stats" aria-label="Class summary metrics">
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
                {countText(totalTasks, 'task')}, {countText(totalBadges, 'badge')}
              </span>
            </div>

            <div className="dq-tr-stat dq-tr-stat--sky">
              <span className="dq-tr-stat__label">Missions Finished</span>
              <span className="dq-tr-stat__value">{finished}</span>
              <span className="dq-tr-stat__hint">
                {insights.studentsNeedingSupport.length}{' '}
                {insights.studentsNeedingSupport.length === 1
                  ? 'needs support'
                  : 'need support'}
              </span>
            </div>

            <div className="dq-tr-stat dq-tr-stat--coral">
              <span className="dq-tr-stat__label">Generated Reports</span>
              <span className="dq-tr-stat__value">{reports.length}</span>
              <span className="dq-tr-stat__hint">Saved to PPDK records</span>
            </div>
          </div>

          <div className="wall-sheets">
            <section className="sheet class-sheet" aria-labelledby="class-title">
              {classStudents.length === 0 ? (
                <>
                  <h2 id="class-title">Class chart</h2>
                  <p>No students are in your class yet.</p>
                </>
              ) : (
                <>
                  <div className="dq-tr-toolbar">
                    <label className="dq-field">
                      <span className="dq-sr">Find a student</span>
                      <input
                        type="search"
                        value={search}
                        placeholder="Find a student"
                        onChange={(event) => setSearch(event.target.value)}
                      />
                    </label>

                    <label className="dq-field">
                      <span className="dq-sr">Learning level</span>
                      <select
                        className="dq-tr-select"
                        aria-label="Learning level"
                        value={levelFilter}
                        onChange={(event) => setLevelFilter(event.target.value)}
                      >
                        <option value="all">All levels</option>
                        {levels.map((level) => (
                          <option key={level} value={level}>
                            {level}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="dq-field">
                      <span className="dq-sr">Sort students</span>
                      <select
                        className="dq-tr-select"
                        aria-label="Sort students"
                        value={sortBy}
                        onChange={(event) =>
                          setSortBy(
                            event.target.value as 'name' | 'points' | 'support',
                          )
                        }
                      >
                        <option value="name">Sort: Name (A–Z)</option>
                        <option value="points">Sort: Highest points</option>
                        <option value="support">Sort: Needs support</option>
                      </select>
                    </label>
                  </div>

                  <StudentPerformanceList
                    students={shown}
                    missions={chartMissions}
                    selectedStudentId={pupil?.studentID ?? null}
                    onSelectStudent={(student) =>
                      void handleSelectStudent(student)
                    }
                    empty={
                      search
                        ? `No students match "${search}".`
                        : 'No students match the selected filter.'
                    }
                    corner={
                      <div className="class-corner">
                        <h2 id="class-title">Class chart</h2>
                      </div>
                    }
                  />
                </>
              )}

              {waiting > 0 && (
                <p className="class-waiting">
                  {countText(waiting, 'student is', 'students are')} waiting for
                  a class.{' '}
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
                  badges={pupilBadges}
                  loading={loadingProgress}
                >
                  <label className="dq-field">
                    Teacher observation note (optional)
                    <textarea
                      className="dq-tr-textarea"
                      value={teacherNote}
                      maxLength={240}
                      placeholder={`Add a note for ${pupil.name}...`}
                      onChange={(event) => setTeacherNote(event.target.value)}
                    />
                  </label>
                  <Button
                    disabled={generatingStudentId === pupil.studentID}
                    onClick={() => void handleGenerateReport(pupil, teacherNote)}
                  >
                    {generatingStudentId === pupil.studentID
                      ? 'Generating...'
                      : 'Generate Report'}
                  </Button>
                  <p className="pupil-message" role="status">
                    {reportMessage}
                  </p>
                </StudentProgressPanel>
              </div>
            )}

            <div className="wall-reports dq-stack">
              <ClassInsightsCard
                students={classStudents}
                onSelectStudent={(student) => void handleSelectStudent(student)}
              />

              <ReportPreview
                reports={reports}
                deletingReportId={deletingReportId}
                onDeleteReport={(id) => void handleDeleteReport(id)}
              />
              {deleteMessage && <p role="status">{deleteMessage}</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
