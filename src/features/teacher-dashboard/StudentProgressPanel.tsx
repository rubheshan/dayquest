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
          ? `Mission progress and completed activities for ${studentName}`
          : 'Select a student to inspect their learning progress'
      }
    >
      {!studentName ? (
        <p className="dq-empty">
          Choose "View Progress" on any student above to inspect missions and
          completed tasks.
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
            <StatusBadge
              label={`Missions Tracked: ${progress.missions.length}`}
              tone="neutral"
            />
          </div>

          {progress.missions.length > 0 && (
            <div className="dq-stack">
              <strong>Mission Progress</strong>
              <ul className="dq-list">
                {progress.missions.map((mission) => (
                  <li key={mission.missionID} className="dq-list__item">
                    <div>
                      <strong>{mission.missionTitle}</strong>
                      <p className="dq-muted">
                        {mission.completedTasksCount} task(s) •{' '}
                        {mission.totalPoints} pts • Updated{' '}
                        {mission.updatedAt.slice(0, 10)}
                      </p>
                    </div>
                    <StatusBadge
                      label={
                        mission.status === 'completed'
                          ? 'Completed'
                          : 'In progress'
                      }
                      tone={
                        mission.status === 'completed' ? 'success' : 'neutral'
                      }
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="dq-stack">
            <strong>Completed Activities</strong>
            {progress.completedTasks.length === 0 ? (
              <p className="dq-empty">No completed activities recorded yet.</p>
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
        </div>
      )}
    </Card>
  );
}
