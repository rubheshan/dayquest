import { describe, expect, it, vi } from 'vitest';
import { provideGuidance } from '../src/features/guidance/guidanceService';
import { speakInstruction } from '../src/lib/speech';

vi.mock('../src/lib/speech', () => ({
  speakInstruction: vi.fn(() => true),
  stopSpeech: vi.fn(),
}));

describe('provideGuidance', () => {
  it('speaks the audio instruction and returns both instructions', () => {
    const result = provideGuidance({ visualInstruction: 'A cup', audioInstruction: 'Find the cup.' });

    expect(speakInstruction).toHaveBeenCalledWith('Find the cup.');
    expect(result).toEqual({
      visualInstruction: 'A cup',
      audioInstruction: 'Find the cup.',
      audioRequested: true,
    });
  });

  it('speaks the visual instruction when the audio text is blank', () => {
    provideGuidance({ visualInstruction: 'A cup', audioInstruction: '  ' });

    expect(speakInstruction).toHaveBeenLastCalledWith('A cup');
  });
});