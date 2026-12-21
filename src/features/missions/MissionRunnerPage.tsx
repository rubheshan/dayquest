import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, Card } from '../../components';
import type { Mission, Reward } from '../../types';
import { ActivityStepCard, completeTask, initTask } from '../activities';
import { useAuth } from '../authentication';
import { stopGuidance } from '../guidance';
import { getProgress, updateProgress } from '../progress';
import { awardMissionReward, RewardBanner } from '../rewards';
import { startMission } from './missionService';

/**
 * Client-side mission execution (Section 3.1 Sequence Diagram & Section 3.3):
 * startMission() -> [For each task step] initTask() + provideGuidance() -> completeTask() -> Reward + updateProgress()
 */
export function MissionRunnerPage() {
  const { missionId } = useParams();
  const { user } = useAuth();

  const [mission, setMission] = useState<Mission | null>(null);
  const [loading, setLoading] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [accumulatedPoints, setAccumulatedPoints] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [earnedReward, setEarnedReward] = useState<Reward | null>(null);

  useEffect(() => {
    if (user?.studentID) {
      void getProgress(user.studentID);
    }
  }, [user?.studentID]);

  useEffect(() => {
    let active = true;

    startMission(Number(missionId))
      .then((loaded) => {
        if (active) setMission(loaded ?? null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      stopGuidance();
    };
  }, [missionId]);

  if (loading) {
    return (
      <div className="dq-page dq-page--narrow">
        <Card title="Starting Mission">
          <p className="dq-muted">Loading mission steps...</p>
        </Card>
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="dq-page dq-page--narrow">
        <Card title="Mission Not Found">
          <Link to="/missions">
            <Button variant="outline">Back to Missions</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const currentActivity = mission.activities[stepIndex]
    ? initTask(mission.activities[stepIndex])
    : null;
  const progressPercent = mission.activities.length
    ? Math.round(
        ((earnedReward ? mission.activities.length : stepIndex) /
          mission.activities.length) *
          100,
      )
    : 0;

  async function handleCompleteStep() {
    if (!currentActivity || !mission) return;

    stopGuidance();
    const result = completeTask(currentActivity);
    setFeedback(result.feedback);

    const stepPoints = currentActivity.reward?.points ?? 10;
    const nextMissionPoints = accumulatedPoints + stepPoints;
    setAccumulatedPoints(nextMissionPoints);

    // Asynchronous progress persistence (Section 3.3)
    void updateProgress(user?.studentID ?? null, {
      missionID: mission.missionID,
      missionTitle: mission.title,
      activityID: currentActivity.activityID,
      taskName: currentActivity.taskName,
      completedCount: stepIndex + 1,
      totalSteps: mission.activities.length,
      missionPoints: nextMissionPoints,
    });

    if (currentActivity.reward) {
      void awardMissionReward(
        user?.studentID ?? null,
        mission.title,
        currentActivity.reward,
      );
    }

    if (stepIndex + 1 < mission.activities.length) {
      setStepIndex((prev) => prev + 1);
    } else {
      const finalReward = await awardMissionReward(
        user?.studentID ?? null,
        mission.title,
        currentActivity.reward,
      );
      setEarnedReward(finalReward);
    }
  }

  if (earnedReward) {
    return (
      <div className="dq-page dq-page--narrow">
        <Card>
          <div className="dq-complete-hero">
            <span className="dq-complete-hero__emoji" aria-hidden="true">
              ★
            </span>
            <h1>Mission Complete!</h1>
            <p className="dq-muted">Awesome work finishing {mission.title}.</p>
          </div>

          <div className="dq-stack">
            <RewardBanner reward={earnedReward} />
            <div className="dq-row">
              <Link to="/missions">
                <Button variant="primary">Back to Missions</Button>
              </Link>
              <Link to="/progress">
                <Button variant="outline">View Progress</Button>
              </Link>
              <Link to="/rewards">
                <Button variant="outline">View Rewards</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="dq-page dq-page--narrow">
      <div className="dq-row dq-row--between">
        <div>
          <h1>{mission.title}</h1>
          <p className="dq-muted">
            Step {stepIndex + 1} of {mission.activities.length}
          </p>
        </div>
        <Link to="/missions">
          <Button variant="outline">Exit Mission</Button>
        </Link>
      </div>

      <div
        className="dq-progress-bar"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="dq-progress-bar__fill"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {feedback && (
        <p className="dq-feedback" role="status">
          {feedback}
        </p>
      )}

      {currentActivity && (
        <ActivityStepCard
          activity={currentActivity}
          stepNumber={stepIndex + 1}
          totalSteps={mission.activities.length}
          onCompleteStep={() => void handleCompleteStep()}
        />
      )}
    </div>
  );
}
