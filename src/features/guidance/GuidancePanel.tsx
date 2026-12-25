import { useEffect, useState } from 'react';
import { Icon, Picture } from '../../components';
import type { Guidance } from '../../types';
import { provideGuidance, stopGuidance } from './guidanceService';
import { findIllustration } from './illustration';
import './guidance.css';

/** A short pause, so the new step is on screen before the voice starts. */
const AUTO_PLAY_DELAY_MS = 300;

interface GuidancePanelProps {
  guidance: Guidance;
}

/** Reads each new step aloud, with a large button to hear it again. */
export function GuidancePanel({ guidance }: GuidancePanelProps) {
  const [noSound, setNoSound] = useState(false);

  const illustration = findIllustration(guidance.visualInstruction);

  function play() {
    setNoSound(!provideGuidance(guidance).audioRequested);
  }

  // Section 3.1: provideGuidance() runs for each task step.
  useEffect(() => {
    const timer = window.setTimeout(
      () => setNoSound(!provideGuidance(guidance).audioRequested),
      AUTO_PLAY_DELAY_MS,
    );
    // Leaving the step must not leave its voice talking.
    return () => {
      window.clearTimeout(timer);
      stopGuidance();
    };
  }, [guidance]);

  return (
    <div className="dq-lg">
      <button type="button" className="dq-lg__listen" onClick={play}>
        <Icon name="speaker" />
        Listen
      </button>
      <p className="dq-lg__words">{guidance.audioInstruction}</p>
      <div className="dq-lg__visual">
        {illustration && <Picture name={illustration} />}
        <p>
          <span className="dq-sr">Picture: </span>
          {guidance.visualInstruction}
        </p>
      </div>
      {noSound && (
        <p className="dq-lg__notice" role="alert">
          Sound is not working. Ask a grown-up to read this.
        </p>
      )}
    </div>
  );
}