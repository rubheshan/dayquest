import { Link } from 'react-router-dom';
import { getDayLight, Icon } from '../../components';
import type { Mission } from '../../types';
import { ActivityStepCard } from '../activities';
import { MissionComplete } from './MissionComplete';
import { useMissionRun } from './useMissionRun';

interface MissionRunProps {
  mission: Mission;
  studentID: string | null;
}

/** Plays a loaded mission, one step at a time, with nothing else on screen. */
export function MissionRun({ mission, studentID }: MissionRunProps) {
  const run = useMissionRun(mission, studentID);
  const { session } = run;
  const light = getDayLight(mission.missionID);
  const totalSteps = mission.activities.length;
  const doneSteps = session.completedIDs.length;

  if (session.phase === 'mission_finished') {
    return (
      <MissionComplete
        mission={mission}
        points={run.points}
        isSaved={Boolean(studentID) && !mission.isBuiltIn}
        onPlayAgain={run.restart}
      />
    );
  }

  return (
    <div className="dq-full dq-play" data-light={light}>
      <header className="dq-play__top">
        <Link to="/missions" className="dq-play__exit">
          <Icon name="back" /> Exit
        </Link>
        <h1>{mission.title}</h1>
        <ol className="dq-path" aria-label={`Step ${session.stepIndex + 1} of ${totalSteps}`}>
          {mission.activities.map((activity, index) => {
            const isDone = index < doneSteps;
            return (
              <li
                key={activity.activityID}
                className={isDone ? 'is-done' : index === session.stepIndex ? 'is-now' : undefined}
              >
                {isDone ? <Icon name="check" /> : index + 1}
              </li>
            );
          })}
        </ol>
      </header>

      {run.resumed && (
        <p className="dq-resume">
          Welcome back! You can carry on from step {session.stepIndex + 1}.
          <button type="button" className="dq-textlink" onClick={run.restart}>
            Start again
          </button>
        </p>
      )}

      <ActivityStepCard
        key={run.activity.activityID}
        activity={run.activity}
        stepNumber={session.stepIndex + 1}
        picture={mission.picture ?? 'star'}
        feedback={run.feedback}
        finished={session.phase === 'step_finished'}
        onAnswer={run.answer}
        onNext={run.next}
      />
    </div>
  );
}
