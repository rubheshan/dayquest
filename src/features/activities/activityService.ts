import { playStepFeedbackSound, playTapSound, playTryAgainSound } from '../../lib/sound';
import type { Activity } from '../../types';
import { getActivityType } from './activityRegistry';
import type { AnswerStatus, ReadyActivityType } from './activityType';

export interface TaskResult {
  status: AnswerStatus;
  feedback: string;
}

/**
 * Activity logic (Section 3.1: initTask() and completeTask()).
 */
export function initTask(activity: Activity): ReadyActivityType {
  return getActivityType(activity);
}

/**
 * Checks an answer and gives sound feedback at once (Section 3.2: "validate
 * input and return immediate feedback"). Runs on the device, with no network.
 */
export function completeTask(activity: Activity, answer: unknown): TaskResult {
  const status = getActivityType(activity).checkAnswer(answer);

  if (status === 'complete') {
    playStepFeedbackSound();
    return { status, feedback: `Great job! You finished "${activity.taskName}".` };
  }
  if (status === 'continue') {
    playTapSound();
    return { status, feedback: 'Yes! Keep going.' };
  }
  playTryAgainSound();
  return { status, feedback: 'Not this one. Try again!' };
}
