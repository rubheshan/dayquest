import { useEffect, useRef } from 'react';
import { Icon } from '../../components';
import type { Activity } from '../../types';
import { GuidancePanel } from '../guidance';
import { initTask } from './activityService';
import type { AnswerStatus } from './activityType';

interface ActivityStepCardProps {
  activity: Activity;
  stepNumber: number;
  /** The mission's picture, for steps that have none of their own. */
  picture: string;
  /** Message for the latest tap, or null before the first one. */
  feedback: { status: AnswerStatus; text: string } | null;
  /** True once this step is finished. */
  finished: boolean;
  onAnswer: (answer: unknown) => AnswerStatus;
  onNext: () => void;
}

/**
 * One step of a mission. What to do is on the left, where to do it on the
 * right, and what happened is always on the ground at the bottom.
 * Give it key={activity.activityID} so every step starts fresh.
 */
export function ActivityStepCard({
  activity,
  stepNumber,
  picture,
  feedback,
  finished,
  onAnswer,
  onNext,
}: ActivityStepCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { View, prompt } = initTask(activity);

  // A new step: start at its top and let screen readers announce it.
  useEffect(() => {
    if (stepNumber > 1) headingRef.current?.focus();
  }, [stepNumber]);

  return (
    <>
      <div className="dq-step">
        <div className="dq-step__words">
          <h2 ref={headingRef} tabIndex={-1}>
            {prompt ?? activity.taskName}
          </h2>
          <GuidancePanel guidance={activity.guidance} />
        </div>
        <View
          picture={picture}
          seed={activity.activityID}
          disabled={finished}
          onAnswer={onAnswer}
        />
      </div>

      <footer className="dq-ground">
        <svg className="dq-ground__hills" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="dq-scene__far" d="M0 60C170 4 330 0 520 38s330 4 480-34v86H0z" />
          <path className="dq-scene__ground" d="M0 84c190-26 330 10 500-4s320-54 500-24v44H0z" />
        </svg>
        {/* Always present so screen readers announce changes to it. */}
        <p role="status" className={feedback ? `is-${feedback.status}` : undefined}>
          {feedback?.text}
        </p>
        {finished && (
          <button type="button" className="dq-go" onClick={onNext}>
            Next step <Icon name="arrow" />
          </button>
        )}
      </footer>
    </>
  );
}
