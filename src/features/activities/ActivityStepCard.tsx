import { useEffect, useRef } from 'react';
import { Button } from '../../components';
import type { Activity } from '../../types';
import { GuidancePanel } from '../guidance';
import { initTask } from './activityService';
import type { AnswerStatus } from './activityType';

interface ActivityStepCardProps {
  activity: Activity;
  stepNumber: number;
  /** Message for the latest tap, or null before the first one. */
  feedback: { status: AnswerStatus; text: string } | null;
  /** True once this step is finished. */
  finished: boolean;
  onAnswer: (answer: unknown) => AnswerStatus;
  onNext: () => void;
}

/**
 * One step of a mission: guidance, the interactive task and its feedback.
 * Give it key={activity.activityID} so every step starts fresh.
 */
export function ActivityStepCard({
  activity,
  stepNumber,
  feedback,
  finished,
  onAnswer,
  onNext,
}: ActivityStepCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const { View } = initTask(activity);

  // A new step: start at its top and let screen readers announce it.
  useEffect(() => {
    if (stepNumber > 1) headingRef.current?.focus();
  }, [stepNumber]);

  useEffect(() => {
    if (finished) resultRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [finished]);

  return (
    <section className="dq-card">
      <header className="dq-card__header">
        <h2 className="dq-card__title dq-step-title" ref={headingRef} tabIndex={-1}>
          {activity.taskName}
        </h2>
        <p className="dq-step-instructions">{activity.instructions}</p>
      </header>

      <div className="dq-step-body">
        <div className="dq-step-task">
          <View seed={activity.activityID} disabled={finished} onAnswer={onAnswer} />

          <div className="dq-step-result" ref={resultRef}>
            {/* Always present so screen readers announce changes to it. */}
            <p
              className={feedback ? `dq-step-feedback dq-step-feedback--${feedback.status}` : ''}
              role="status"
            >
              {feedback?.text}
            </p>
            {finished && (
              <Button className="dq-btn--big" onClick={onNext}>
                Next step →
              </Button>
            )}
          </div>
        </div>

        <GuidancePanel guidance={activity.guidance} />
      </div>
    </section>
  );
}
