import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../../components';
import type { Mission } from '../../types';
import { useAuth } from '../authentication';
import { stopGuidance } from '../guidance';
import { getProgress } from '../progress';
import { MissionRun } from './MissionRun';
import { startMission } from './missionService';

export function MissionRunnerPage() {
  const { missionId } = useParams();
  // A different mission or child must never inherit this one's steps.
  return <MissionLoader key={missionId} missionID={Number(missionId)} />;
}

function MissionLoader({ missionID }: { missionID: number }) {
  const { user } = useAuth();
  const studentID = user?.studentID ?? null;
  // undefined: still loading. null: no such mission.
  const [mission, setMission] = useState<Mission | null | undefined>(undefined);

  // updateProgress() builds on the saved progress, so have it ready.
  useEffect(() => {
    if (studentID) void getProgress(studentID);
  }, [studentID]);

  useEffect(() => {
    let active = true;
    startMission(missionID).then(
      (found) => active && setMission(found ?? null),
      () => active && setMission(null),
    );
    return () => {
      active = false;
      stopGuidance();
    };
  }, [missionID]);

  if (mission === undefined) {
    return (
      <div className="dq-page dq-page--narrow">
        <Card title="Starting your mission">
          <p className="dq-muted" role="status">
            Getting the steps ready...
          </p>
        </Card>
      </div>
    );
  }

  if (mission === null) {
    return (
      <div className="dq-page dq-page--narrow">
        <Card title="We can't find this mission">
          <p className="dq-muted">It may have been removed. Please pick another one.</p>
          <div className="dq-row">
            <Link to="/missions" className="dq-btn dq-btn--primary dq-btn--big">
              See all missions
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <MissionRun key={studentID} mission={mission} studentID={studentID} />;
}
