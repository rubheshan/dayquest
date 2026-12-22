import { Icon, Picture } from '../../../../components';
import type { ActivityViewProps } from '../../activityType';
import type { SelfCheckConfig } from './logic';

/** The child looks away from the screen here, so there is one thing to come back to. */
export function SelfCheckView({
  config,
  picture,
  disabled,
  onAnswer,
}: ActivityViewProps<SelfCheckConfig, true>) {
  return (
    <div className="dq-selfcheck">
      <Picture name={config.picture ?? picture} />
      <button
        type="button"
        className="dq-go"
        disabled={disabled}
        onClick={() => onAnswer(true)}
      >
        {disabled ? (
          <>
            <Icon name="check" /> Done
          </>
        ) : (
          'I did this step!'
        )}
      </button>
    </div>
  );
}
