import { Button, Card, StatusBadge } from '../../components';
import type { Activity } from '../../types';
import { GuidancePanel } from '../guidance';

interface ActivityStepCardProps {
  activity: Activity;
  stepNumber: number;
  totalSteps: number;
  onCompleteStep: () => void;
}

export function ActivityStepCard({
  activity,
  stepNumber,
  totalSteps,
  onCompleteStep,
}: ActivityStepCardProps) {
  return (
    <Card
      title={`Step ${stepNumber} of ${totalSteps}: ${activity.taskName}`}
      subtitle={activity.instructions}
    >
      <div className="dq-stack">
        <StatusBadge label={`Activity #${activity.activityID}`} tone="info" />
        <GuidancePanel guidance={activity.guidance} />
        <div className="dq-actions">
          <Button variant="primary" onClick={onCompleteStep}>
            Complete Step
          </Button>
        </div>
      </div>
    </Card>
  );
}
