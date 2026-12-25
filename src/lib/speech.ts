/**
 * Audio guidance speech utility (Section 5.2: speech.ts).
 * Skeleton uses Web Speech API when available; expand with pre-recorded audio support later.
 */

/** 1 is normal speed. Slower, so a child can follow along. */
export const SPEECH_RATE = 0.75;

/** Returns false when this device cannot speak, so the screen can say so. */
export function speakInstruction(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = SPEECH_RATE;
    // A voice stored on the device keeps working without Wi-Fi.
    const localVoice = window.speechSynthesis
      .getVoices?.()
      .find((voice) => voice.localService && voice.lang.startsWith('en'));
    if (localVoice) utterance.voice = localVoice;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    // Sound must never stop a child from doing the step.
    return false;
  }
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}