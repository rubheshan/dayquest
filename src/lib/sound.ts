/**
 * Sound feedback utility (Section 5.2: sound.ts).
 * Uses Web Audio API for instant (<100ms) gentle chimes without external assets.
 *
 * One AudioContext is shared by every sound. Browsers limit how many can be
 * open, so creating one per tap would eventually silence the app.
 */
let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  if (!sharedContext || sharedContext.state === 'closed') {
    sharedContext = new window.AudioContext();
  }
  if (sharedContext.state !== 'running') {
    // Tablets suspend audio when the app is in the background.
    void sharedContext.resume().catch(() => undefined);
  }
  return sharedContext;
}

function playTone(frequencies: number[], durationSeconds: number, volume = 0.08): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    frequencies.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.09);
      gain.gain.setValueAtTime(volume, now + index * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.09 + durationSeconds);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + index * 0.09);
      osc.stop(now + index * 0.09 + durationSeconds);
    });
  } catch {
    // Ignore audio context restrictions if browser blocks autoplay
  }
}

export function playStepFeedbackSound(): void {
  playTone([523.25, 659.25], 0.18);
}

export function playRewardSound(): void {
  playTone([523.25, 659.25, 783.99], 0.25);
}

/** Short, quiet tick for a correct tap that does not finish the step yet. */
export function playTapSound(): void {
  playTone([523.25], 0.12, 0.05);
}

/** Soft, low note for "try again". Deliberately not a buzzer. */
export function playTryAgainSound(): void {
  playTone([293.66], 0.2, 0.05);
}
