import { Button } from '../../components';
import type { Guidance } from '../../types';
import { provideGuidance } from './guidanceService';

interface GuidancePanelProps {
  guidance: Guidance;
}

export function GuidancePanel({ guidance }: GuidancePanelProps) {
  return (
    <div className="dq-guidance">
      <div className="dq-guidance__visual" role="img" aria-label={guidance.visualInstruction}>
        <span className="dq-guidance__placeholder-label">Visual Guide Placeholder</span>
        <p>{guidance.visualInstruction}</p>
      </div>

      <div className="dq-guidance__audio">
        <p className="dq-guidance__caption">Audio Guide: "{guidance.audioInstruction}"</p>
        <Button variant="secondary" onClick={() => provideGuidance(guidance)}>
          Play Audio Guidance
        </Button>
      </div>
    </div>
  );
}
