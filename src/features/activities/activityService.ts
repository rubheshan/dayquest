import { playStepFeedbackSound } from '../../lib/sound';
import type { Activity } from '../../types';

/**
 * Activity logic (Section 3.1: initTask() and completeTask()).
 */
export function initTask(activity: Activity): Activity {
  return activity;
}

export function completeTask(activity: Activity): { feedback: string } {
  playStepFeedbackSound();
  return {
    feedback: `Great job! Completed "${activity.taskName}"`,
  };
}
