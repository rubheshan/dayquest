import { speakInstruction, stopSpeech } from '../../lib/speech';
import type { Guidance } from '../../types';

export interface ProvidedGuidance extends Guidance {
  /** True when the device accepted the request to speak. */
  audioRequested: boolean;
}

/**
 * Learning Guidance Module (Section 2.2 & 3.1: provideGuidance()).
 * Plays the audio instruction and returns both instructions to be shown
 * (sequence diagram messages 3 and 4).
 * Decoupled from Activity validation logic per Section 3.3.
 */
export function provideGuidance(guidance: Guidance): ProvidedGuidance {
  const visualInstruction = guidance.visualInstruction.trim();
  const audioInstruction = guidance.audioInstruction.trim() || visualInstruction;

  return {
    visualInstruction: visualInstruction || audioInstruction,
    audioInstruction,
    audioRequested: audioInstruction ? speakInstruction(audioInstruction) : false,
  };
}

export function stopGuidance(): void {
  stopSpeech();
}