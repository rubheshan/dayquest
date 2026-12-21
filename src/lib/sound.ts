/**
 * Sound feedback utility (Section 5.2: sound.ts).
 * Uses Web Audio API for instant (<100ms) gentle chimes without external assets.
 */
function playTone(frequencies: number[], durationSeconds: number): void {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    frequencies.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.09);
      gain.gain.setValueAtTime(0.08, now + index * 0.09);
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
