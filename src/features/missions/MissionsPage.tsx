import { useEffect, useState } from 'react';
import { Card } from '../../components';
import type { Mission, MissionProgress } from '../../types';
import { useAuth } from '../authentication';
import { getProgress } from '../progress';
import { MissionCard } from './MissionCard';
import { viewMissions } from './missionService';
import { hasSavedSession } from './missionSession';
import { getMissionStatus } from './missionStatus';

export function MissionsPage() {
  const { user } = useAuth();
  const studentID = user?.studentID ?? null;
  const [missions, setMissions] = useState<Mission[] | null>(null);
  const [progress, setProgress] = useState<MissionProgress[]>([]);

  // Loaded separately, so slow progress never holds back the missions.
  useEffect(() => {
    let active = true;
    void viewMissions(studentID).then((data) => active && setMissions(data));
    void getProgress(studentID).then((data) => active && setProgress(data?.missions ?? []));
    return () => {
      active = false;
    };
  }, [studentID]);

  return (
    <div className="dq-page">
      <div className="dq-page__header">
        <h1>Daily Living Missions</h1>
        <p>Pick a mission and follow each step at your own pace.</p>
      </div>

      {user?.role === 'teacher' && (
        <p className="dq-resume">Teacher preview: you can try every mission. Nothing is saved.</p>
      )}

      {missions === null ? (
        <Card title="Loading missions">
          <p className="dq-muted" role="status">
            Getting your missions ready...
          </p>
        </Card>
      ) : (
        <div className="dq-grid">
          {missions.map((mission) => (
            <MissionCard
              key={mission.missionID}
              mission={mission}
              status={getMissionStatus(
                progress.find((item) => item.missionID === mission.missionID),
                hasSavedSession(studentID, mission.missionID),
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
