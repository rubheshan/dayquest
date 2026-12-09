import { speakInstruction, stopSpeech } from '../../lib/speech';
import type { Guidance } from '../../types';

/**
 * Learning Guidance Module (Section 2.2 & 3.1: provideGuidance()).
 * Decoupled from Activity validation logic per Section 3.3.
 */
export function provideGuidance(guidance: Guidance): void {
  speakInstruction(guidance.audioInstruction);
}

export function stopGuidance(): void {
  stopSpeech();
}
