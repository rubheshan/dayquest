import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, StatusBadge } from '../../components';
import type { StudentPerformance } from '../../types';

interface StudentPerformanceListProps {
  students: StudentPerformance[];
  unassignedCount: number;
  selectedStudentId: string | null;
  generatingStudentId: string | null;
  onSelectStudent: (student: StudentPerformance) => void;
  onGenerateReport: (student: StudentPerformance) => void;
}

export function StudentPerformanceList({
  students,
  unassignedCount,
  selectedStudentId,
  generatingStudentId,
  onSelectStudent,
  onGenerateReport,
}: StudentPerformanceListProps) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const filtered = query
    ? students.filter(
        (student) =>
          student.name.toLowerCase().includes(query) ||
          student.learningLevel.toLowerCase().includes(query),
      )
    : students;

  return (
    <Card
      title="Monitor Student Performance"
      subtitle="Track task completion, completed missions, and total points for your class"
    >
      {students.length > 0 && (
        <label className="dq-field">
          Find a student
          <input
            type="search"
            value={search}
            placeholder="Filter by name or level..."
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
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
      ) : filtered.length === 0 ? (
        <p className="dq-empty">No students match "{search}".</p>
      ) : (
        <ul className="dq-list">
          {filtered.map((student) => {
            const completedCount = student.progress?.completedTasks.length ?? 0;
            const missionsCompleted =
              student.progress?.missions.filter((m) => m.status === 'completed')
                .length ?? 0;
            const totalPoints = student.progress?.totalPoints ?? 0;
            const lastUpdated = student.progress?.updatedAt?.slice(0, 10) ?? null;
            const isSelected = selectedStudentId === student.studentID;
            const isGenerating = generatingStudentId === student.studentID;

            return (
              <li
                key={student.studentID}
                className={`dq-list__item ${isSelected ? 'is-selected' : ''}`}
              >
                <div>
                  <strong>{student.name}</strong>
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
                    <StatusBadge label={`${totalPoints} pts`} tone="success" />
                    {lastUpdated && (
                      <span className="dq-muted">Last active {lastUpdated}</span>
                    )}
                  </div>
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
