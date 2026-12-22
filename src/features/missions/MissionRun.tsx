import { Link } from 'react-router-dom';
import { Button, Picture } from '../../components';
import type { Mission } from '../../types';
import { ActivityStepCard } from '../activities';
import { MissionComplete } from './MissionComplete';
import { useMissionRun } from './useMissionRun';

interface MissionRunProps {
  mission: Mission;
  studentID: string | null;
}

/** Plays a loaded mission, one step at a time. */
export function MissionRun({ mission, studentID }: MissionRunProps) {
  const run = useMissionRun(mission, studentID);
  const { session } = run;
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
    <div className="dq-page dq-page--mission">
      <div className="dq-row dq-row--between">
        <div className="dq-row">
          <Picture name={mission.picture ?? '⭐'} />
          <div>
            <h1>{mission.title}</h1>
            <p className="dq-muted">
              Step {session.stepIndex + 1} of {totalSteps}
            </p>
          </div>
        </div>
        <Link to="/missions" className="dq-btn dq-btn--outline">
          Exit
        </Link>
      </div>

      <ol
        className="dq-step-track"
        role="progressbar"
        aria-label="Steps finished"
        aria-valuenow={doneSteps}
        aria-valuemin={0}
        aria-valuemax={totalSteps}
      >
        {mission.activities.map((activity, index) => (
          <li
            key={activity.activityID}
            className={
              index < doneSteps ? 'is-done' : index === session.stepIndex ? 'is-now' : ''
            }
          >
            {index < doneSteps ? '✓' : index + 1}
          </li>
        ))}
      </ol>

      {run.resumed && (
        <div className="dq-resume">
          <p>Welcome back! You can carry on from step {session.stepIndex + 1}.</p>
          <Button variant="outline" onClick={run.restart}>
            Start again
          </Button>
        </div>
      )}

      <ActivityStepCard
        key={run.activity.activityID}
        activity={run.activity}
        stepNumber={session.stepIndex + 1}
        feedback={run.feedback}
        finished={session.phase === 'step_finished'}
        onAnswer={run.answer}
        onNext={run.next}
      />
    </div>
  );
}
