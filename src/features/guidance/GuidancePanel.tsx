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
        <span className="dq-guidance__placeholder-label">Visual Guide</span>
        <p>{guidance.visualInstruction}</p>
      </div>

      <div className="dq-guidance__audio">
        <p className="dq-guidance__caption">
          <strong>Audio Guide:</strong> "{guidance.audioInstruction}"
        </p>
        <Button variant="secondary" onClick={() => provideGuidance(guidance)}>
          Listen to Guide
        </Button>
      </div>
    </div>
  );
}
