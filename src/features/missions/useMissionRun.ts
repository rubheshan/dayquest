import { useRef, useState } from 'react';
import { playRewardSound } from '../../lib/sound';
import type { Mission } from '../../types';
import { completeTask, type AnswerStatus } from '../activities';
import { stopGuidance } from '../guidance';
import { updateProgress } from '../progress';
import { awardMissionReward } from '../rewards';
import {
  finishStep,
  getMissionPoints,
  goToNextStep,
  loadSession,
  NEW_SESSION,
  saveSession,
  type MissionSession,
} from './missionSession';

interface StepFeedback {
  status: AnswerStatus;
  text: string;
}

/**
 * Runs one mission on the device (Section 3.1 sequence diagram). Feedback is
 * shown first. Rewards and progress are saved in the background and never
 * awaited, so a slow network cannot freeze the screen (Section 3.3).
 */
export function useMissionRun(mission: Mission, studentID: string | null) {
  const [session, setSession] = useState(() => loadSession(studentID, mission));
  const [resumed, setResumed] = useState(session.stepIndex > 0);
  const [feedback, setFeedback] = useState<StepFeedback | null>(null);
  // Read by taps, so two very fast taps never both see the old session.
  const latest = useRef(session);

  // Bundled missions have no database rows, so saving them would always fail.
  const saveAsID = mission.isBuiltIn ? null : studentID;

  function change(next: MissionSession) {
    latest.current = next;
    setSession(next);
    saveSession(studentID, mission.missionID, next);
  }

  function saveFinishedStep(next: MissionSession) {
    const activity = mission.activities[next.stepIndex];

    void updateProgress(saveAsID, {
      missionID: mission.missionID,
      missionTitle: mission.title,
      activityID: activity.activityID,
      taskName: activity.taskName,
      completedCount: next.completedIDs.length,
      totalSteps: mission.activities.length,
      missionPoints: getMissionPoints(next, mission),
    });

    if (activity.reward) {
      void awardMissionReward(saveAsID, mission.title, activity.reward);
    } else if (next.phase === 'mission_finished') {
      playRewardSound();
    }
  }

  function answer(value: unknown): AnswerStatus {
    const current = latest.current;
    if (current.phase !== 'working') return 'complete';

    const result = completeTask(mission.activities[current.stepIndex], value);
    setFeedback({ status: result.status, text: result.feedback });

    if (result.status === 'complete') {
      stopGuidance();
      const next = finishStep(current, mission);
      change(next);
      saveFinishedStep(next);
    }
    return result.status;
  }

  function next() {
    setFeedback(null);
    setResumed(false);
    change(goToNextStep(latest.current));
  }

  function restart() {
    stopGuidance();
    setFeedback(null);
    setResumed(false);
    change(NEW_SESSION);
  }

  return {
    session,
    resumed,
    feedback,
    activity: mission.activities[session.stepIndex],
    points: getMissionPoints(session, mission),
    answer,
    next,
    restart,
  };
}
