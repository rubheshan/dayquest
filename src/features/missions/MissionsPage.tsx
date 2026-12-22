import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DayScene, getDayLight, Icon } from '../../components';
import type { Mission, MissionProgress } from '../../types';
import { useAuth } from '../authentication';
import { getProgress } from '../progress';
import { DayStrip } from './DayStrip';
import { viewMissions } from './missionService';
import { hasSavedSession } from './missionSession';
import { getMissionStatus, pickNextMission, type MissionStatus } from './missionStatus';

const PROGRESS_WAIT_MS = 800;
const ACTION: Record<MissionStatus, string> = {
  not_started: 'Start',
  in_progress: 'Carry on',
  completed: 'Play again',
};

/**
 * One mission at a time, large, with the whole day underneath. It works like the
 * visual schedules used with autistic learners: what is now, and what comes next.
 */
export function MissionsPage() {
  const { user } = useAuth();
  const studentID = user?.studentID ?? null;
  const [missions, setMissions] = useState<Mission[] | null>(null);
  const [progress, setProgress] = useState<MissionProgress[]>([]);
  const [selectedID, setSelectedID] = useState<number | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const statusOf = (mission: Mission, saved: MissionProgress[]) =>
    getMissionStatus(
      saved.find((item) => item.missionID === mission.missionID),
      hasSavedSession(studentID, mission.missionID),
    );

  useEffect(() => {
    let active = true;
    const savedProgress = getProgress(studentID).then((data) => data?.missions ?? []);
    // Slow progress must not hold back the missions, only their "Done" marks.
    const quickProgress = Promise.race([
      savedProgress,
      new Promise<MissionProgress[]>((resolve) => {
        setTimeout(() => resolve([]), PROGRESS_WAIT_MS);
      }),
    ]);

    void Promise.all([viewMissions(studentID), quickProgress]).then(([list, saved]) => {
      if (!active) return;
      setMissions(list);
      setProgress(saved);
      // Chosen once, so the picture never changes by itself later.
      setSelectedID(
        pickNextMission(list, (mission) =>
          getMissionStatus(
            saved.find((item) => item.missionID === mission.missionID),
            hasSavedSession(studentID, mission.missionID),
          ),
        )?.missionID ?? null,
      );
    });
    void savedProgress.then((saved) => active && setProgress(saved));

    return () => {
      active = false;
    };
  }, [studentID]);

  const mission = missions?.find((item) => item.missionID === selectedID);

  if (!missions || !mission) {
    return (
      <div className="dq-full dq-day" data-light="morning">
        <p className="dq-day__waiting" role="status">
          Getting your day ready…
        </p>
      </div>
    );
  }

  const light = getDayLight(mission.missionID);
  const status = statusOf(mission, progress);
  const stepCount = mission.activities.length;

  function select(missionID: number) {
    setSelectedID(missionID);
    titleRef.current?.scrollIntoView?.({ block: 'center' });
  }

  return (
    <div className="dq-full dq-day" data-light={light}>
      <section className="dq-day__now" aria-live="polite">
        <DayScene light={light} picture={mission.picture ?? 'star'} />
        <div className="dq-day__words">
          <h1>{user?.role === 'teacher' ? 'Preview. Nothing is saved.' : `Hello, ${user?.fullName}`}</h1>
          <h2 ref={titleRef}>{mission.title}</h2>
          <p>{mission.description}</p>
          <div className="dq-day__go">
            <Link
              to={`/missions/${mission.missionID}`}
              className="dq-go"
              aria-label={`${ACTION[status]}: ${mission.title}`}
            >
              {ACTION[status]} <Icon name="arrow" />
            </Link>
            <span className="dq-day__facts">
              <span>{stepCount === 1 ? '1 step' : `${stepCount} steps`}</span>
              <span>{mission.learningLevel}</span>
            </span>
          </div>
        </div>
      </section>

      <DayStrip
        missions={missions}
        selectedID={mission.missionID}
        statusOf={(item) => statusOf(item, progress)}
        onSelect={select}
      />
    </div>
  );
}
