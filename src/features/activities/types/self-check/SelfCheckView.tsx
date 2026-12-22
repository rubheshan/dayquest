import { Button } from '../../../../components';
import type { ActivityViewProps } from '../../activityType';

export function SelfCheckView({
  disabled,
  onAnswer,
}: ActivityViewProps<Record<string, never>, true>) {
  return (
    <Button
      className="dq-btn--big"
      disabled={disabled}
      onClick={() => onAnswer(true)}
    >
      {disabled ? '✓ Done!' : 'I did this step!'}
    </Button>
  );
}
