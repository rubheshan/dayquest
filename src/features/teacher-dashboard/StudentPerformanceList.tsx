import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, StatusBadge } from '../../components';
import type { StudentPerformance } from '../../types';
import { getStudentStatus } from './reportSummary';
import type { StudentBadgeRecord } from './teacherReportingRepository';

type SortOption = 'name' | 'points' | 'tasks' | 'support';

interface StudentPerformanceListProps {
  students: StudentPerformance[];
  badgesByStudent: Record<string, StudentBadgeRecord[]>;
  unassignedCount: number;
  selectedStudentId: string | null;
  generatingStudentId: string | null;
  onSelectStudent: (student: StudentPerformance) => void;
  onGenerateReport: (student: StudentPerformance) => void;
}

const STATUS_LABELS = {
  on_track: { label: 'On track', tone: 'success' as const },
  in_progress: { label: 'In progress', tone: 'info' as const },
  needs_support: { label: 'Needs support', tone: 'warning' as const },
};

const SUPPORT_ORDER = { needs_support: 0, in_progress: 1, on_track: 2 };

export function StudentPerformanceList({
  students,
  badgesByStudent,
  unassignedCount,
  selectedStudentId,
  generatingStudentId,
  onSelectStudent,
  onGenerateReport,
}: StudentPerformanceListProps) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('name');

  const levels = [...new Set(students.map((s) => s.learningLevel))];
  const query = search.trim().toLowerCase();

  const visibleStudents = students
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
      if (sortBy === 'tasks') {
        return (
          (b.progress?.completedTasks.length ?? 0) -
          (a.progress?.completedTasks.length ?? 0)
        );
      }
      if (sortBy === 'support') {
        return (
          SUPPORT_ORDER[getStudentStatus(a)] -
          SUPPORT_ORDER[getStudentStatus(b)]
        );
      }
      return a.name.localeCompare(b.name);
    });

  return (
    <Card
      title="Monitor Student Performance"
      subtitle="Search, filter, and sort learners to track progress across daily living missions"
    >
      {students.length > 0 && (
        <div className="dq-tr-toolbar">
          <label className="dq-field">
            Find a student
            <input
              type="search"
              value={search}
              placeholder="Filter by name or level..."
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label className="dq-field">
            Learning level
            <select
              className="dq-tr-select"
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
            Sort by
            <select
              className="dq-tr-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
            >
              <option value="name">Name (A–Z)</option>
              <option value="points">Highest points</option>
              <option value="tasks">Most tasks</option>
              <option value="support">Needs support first</option>
            </select>
          </label>
        </div>
      )}

      {students.length === 0 ? (
        <div className="dq-stack">
          <p className="dq-empty">No students are assigned to your class yet.</p>
          {unassignedCount > 0 && (
            <p className="dq-muted">
              {unassignedCount} unassigned student(s) are waiting in{' '}
              <Link to="/teacher/students" className="dq-textlink">
                Manage Students
              </Link>
              .
            </p>
          )}
        </div>
      ) : visibleStudents.length === 0 ? (
        <p className="dq-empty">No students match the current filter.</p>
      ) : (
        <ul className="dq-list">
          {visibleStudents.map((student) => {
            const completedCount = student.progress?.completedTasks.length ?? 0;
            const missions = student.progress?.missions ?? [];
            const missionsCompleted = missions.filter(
              (m) => m.status === 'completed',
            ).length;
            const totalPoints = student.progress?.totalPoints ?? 0;
            const badgesCount = badgesByStudent[student.studentID]?.length ?? 0;
            const lastUpdated =
              student.progress?.updatedAt?.slice(0, 10) ?? null;
            const status = STATUS_LABELS[getStudentStatus(student)];
            const completionRatio =
              missions.length > 0
                ? Math.round((missionsCompleted / missions.length) * 100)
                : 0;
            const isSelected = selectedStudentId === student.studentID;
            const isGenerating = generatingStudentId === student.studentID;

            return (
              <li
                key={student.studentID}
                className={`dq-list__item ${isSelected ? 'is-selected' : ''}`}
              >
                <div className="dq-tr-student-main">
                  <div className="dq-tr-student-top">
                    <span className="dq-tr-avatar" aria-hidden="true">
                      {student.name.slice(0, 1).toUpperCase()}
                    </span>
                    <strong>{student.name}</strong>
                    <StatusBadge label={status.label} tone={status.tone} />
                  </div>

                  <div className="dq-row">
                    <StatusBadge label={student.learningLevel} tone="neutral" />
                    <StatusBadge
                      label={`${missionsCompleted} missions`}
                      tone="info"
                    />
                    <StatusBadge
                      label={`${completedCount} tasks`}
                      tone="info"
                    />
                    <StatusBadge
                      label={`${badgesCount} badges`}
                      tone="neutral"
                    />
                    <StatusBadge label={`${totalPoints} pts`} tone="success" />
                    {lastUpdated && (
                      <span className="dq-muted">
                        Last active {lastUpdated}
                      </span>
                    )}
                  </div>

                  {missions.length > 0 && (
                    <div className="dq-tr-bar dq-tr-mini-bar" aria-hidden="true">
                      <div
                        className={`dq-tr-bar__fill ${completionRatio === 100 ? 'dq-tr-bar__fill--done' : ''}`}
                        style={{ width: `${completionRatio}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="dq-row">
                  <Button
                    variant={isSelected ? 'secondary' : 'outline'}
                    onClick={() => onSelectStudent(student)}
                  >
                    {isSelected ? 'Viewing Progress' : 'View Progress'}
                  </Button>
                  <Button
                    variant="primary"
                    disabled={isGenerating}
                    onClick={() => onGenerateReport(student)}
                  >
                    {isGenerating ? 'Generating...' : 'Generate Report'}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {students.length > 0 && unassignedCount > 0 && (
        <p className="dq-muted">
          {unassignedCount} unassigned student(s) can be added in{' '}
          <Link to="/teacher/students" className="dq-textlink">
            Manage Students
          </Link>
          .
        </p>
      )}
    </Card>
  );
}
