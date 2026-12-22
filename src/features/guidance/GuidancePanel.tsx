import { Icon } from '../../components';
import type { Guidance } from '../../types';
import { provideGuidance } from './guidanceService';

interface GuidancePanelProps {
  guidance: Guidance;
}

/** One large button to hear the step. The words beside it are what it says. */
export function GuidancePanel({ guidance }: GuidancePanelProps) {
  return (
    <div className="dq-guidance">
      <button type="button" aria-label="Listen" onClick={() => provideGuidance(guidance)}>
        <Icon name="speaker" />
      </button>
      <p>{guidance.audioInstruction}</p>
      <p className="dq-sr">Picture: {guidance.visualInstruction}</p>
    </div>
  );
}
