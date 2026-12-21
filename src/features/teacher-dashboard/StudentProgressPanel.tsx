import { Card, StatusBadge } from '../../components';
import type { Progress } from '../../types';

interface StudentProgressPanelProps {
  studentName: string | null;
  progress: Progress | null;
  loading: boolean;
}

export function StudentProgressPanel({
  studentName,
  progress,
  loading,
}: StudentProgressPanelProps) {
  return (
    <Card
      title="View Learning Progress"
      subtitle={
        studentName
          ? `Recorded activities and points for ${studentName}`
          : 'Select a student to inspect their learning progress'
      }
    >
      {!studentName ? (
        <p className="dq-empty">
          Choose "View Progress" on any student above to view completed tasks.
        </p>
      ) : loading ? (
        <p className="dq-muted">Loading learning progress...</p>
      ) : !progress ? (
        <p className="dq-empty">
          No progress record found for {studentName} yet.
        </p>
      ) : (
        <div className="dq-stack">
          <div className="dq-row">
            <StatusBadge
              label={`Total Points: ${progress.totalPoints}`}
              tone="success"
            />
            <StatusBadge
              label={`Completed Tasks: ${progress.completedTasks.length}`}
              tone="info"
            />
          </div>

          {progress.completedTasks.length === 0 ? (
            <p className="dq-empty">No completed tasks recorded yet.</p>
          ) : (
            <ul className="dq-list">
              {progress.completedTasks.map((task, index) => (
                <li key={`${task}-${index}`} className="dq-list__item">
                  <span>{task}</span>
                  <StatusBadge label="Completed" tone="success" />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Card>
  );
}
