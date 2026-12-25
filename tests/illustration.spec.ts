import { describe, expect, it } from 'vitest';
import { findIllustration } from '../src/features/guidance/illustration';

describe('findIllustration', () => {
  it('picks the first drawn thing in the instruction', () => {
    expect(findIllustration('Soap makes bubbles that clean our hands')).toBe('soap');
  });

  it('returns null when nothing has a drawing', () => {
    expect(findIllustration('Do it slowly')).toBeNull();
  });
});