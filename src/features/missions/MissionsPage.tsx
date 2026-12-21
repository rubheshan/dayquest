import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, StatusBadge } from '../../components';
import type { Mission } from '../../types';
import { viewMissions } from './missionService';

export function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    viewMissions()
      .then((data) => {
        if (active) setMissions(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="dq-page">
      <div className="dq-page__header">
        <h1>Daily Living Missions</h1>
        <p>Pick an adventure below and follow each step at your own pace.</p>
      </div>

      {loading ? (
        <Card title="Loading Missions">
          <p className="dq-muted">Getting your missions ready...</p>
        </Card>
      ) : missions.length === 0 ? (
        <Card title="No Missions Available">
          <p className="dq-empty">No learning missions are available right now.</p>
        </Card>
      ) : (
        <div className="dq-grid">
          {missions.map((mission) => (
            <Card
              key={mission.missionID}
              title={mission.title}
              subtitle={mission.description}
            >
              <div className="dq-stack">
                <div className="dq-row">
                  <StatusBadge label={mission.learningLevel} tone="info" />
                  <StatusBadge
                    label={`${mission.activities.length} steps`}
                    tone="neutral"
                  />
                </div>

                <Link to={`/missions/${mission.missionID}`}>
                  <Button variant="primary">Start Mission</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
