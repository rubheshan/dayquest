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
        <StatusBadge label={`Task #${stepNumber}`} tone="info" />
        <GuidancePanel guidance={activity.guidance} />
        <div className="dq-row">
          <Button variant="primary" onClick={onCompleteStep}>
            I Did This Step!
          </Button>
        </div>
      </div>
    </Card>
  );
}
