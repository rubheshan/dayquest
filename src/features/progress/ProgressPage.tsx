import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, StatusBadge } from '../../components';
import type { Progress } from '../../types';
import { useAuth } from '../authentication';
import { getProgress } from './progressService';

export function ProgressPage() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(() => Boolean(user?.studentID));

  useEffect(() => {
    if (!user?.studentID) return;
    let active = true;

    getProgress(user.studentID)
      .then((data) => {
        if (active) setProgress(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.studentID]);

  if (!user?.studentID) {
    return (
      <div className="dq-page">
        <Card title="Learning Progress">
          <p className="dq-empty">
            Sign in with a Student account to view recorded learning progress.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="dq-page">
      <div className="dq-page__header">
        <h1>Learning Progress</h1>
        <p>Completed tasks and total points recorded for {user.username}.</p>
      </div>

      {loading ? (
        <Card title="Loading Progress">
          <p className="dq-muted">Loading your progress...</p>
        </Card>
      ) : (
        <>
          <div className="dq-grid">
            <Card title="Total Points" subtitle="Earned across completed activities">
              <p className="dq-metric">{progress?.totalPoints ?? 0} pts</p>
            </Card>
            <Card title="Completed Tasks" subtitle="Tracked for teacher reporting">
              <p className="dq-metric">{progress?.completedTasks.length ?? 0}</p>
            </Card>
          </div>

          <Card title="Completed Task History">
            {!progress || progress.completedTasks.length === 0 ? (
              <div className="dq-stack">
                <p className="dq-empty">
                  No completed tasks yet. Start a mission to record your progress!
                </p>
                <Link to="/missions">
                  <Button variant="primary">Browse Missions</Button>
                </Link>
              </div>
            ) : (
              <ul className="dq-list">
                {progress.completedTasks.map((task, index) => (
                  <li key={`${task}-${index}`} className="dq-list__item">
                    <span>{task}</span>
                    <StatusBadge label="Done" tone="success" />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
