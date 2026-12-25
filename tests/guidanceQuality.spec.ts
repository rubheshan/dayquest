import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPEECH_RATE, speakInstruction } from '../src/lib/speech';

class FakeUtterance {
  rate = 1;
  voice: unknown = null;
  constructor(public text: string) {}
}

function fakeSpeech(voices: { localService: boolean; lang: string }[]) {
  const speak = vi.fn();
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  vi.stubGlobal('window', {
    speechSynthesis: { speak, cancel: vi.fn(), getVoices: () => voices },
  });
  return speak;
}

afterEach(() => vi.unstubAllGlobals());

describe('guidance speech quality', () => {
  it('speaks slower than normal', () => {
    const speak = fakeSpeech([]);
    speakInstruction('Find the soap.');
    expect(speak.mock.calls[0][0].rate).toBe(SPEECH_RATE);
    expect(SPEECH_RATE).toBeLessThan(1);
  });

  it('prefers a voice stored on the device', () => {
    const online = { localService: false, lang: 'en-US' };
    const local = { localService: true, lang: 'en-GB' };
    const speak = fakeSpeech([online, local]);
    speakInstruction('Find the soap.');
    expect(speak.mock.calls[0][0].voice).toBe(local);
  });

  it('reports failure instead of crashing when the device cannot speak', () => {
    vi.stubGlobal('window', {});
    expect(speakInstruction('Find the soap.')).toBe(false);
  });
});