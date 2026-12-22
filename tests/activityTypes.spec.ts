import { describe, expect, test, vi } from 'vitest';
import { shuffleItems } from '../src/features/activities/activityItems';
import { getActivityType } from '../src/features/activities/activityRegistry';
import type { Activity } from '../src/types';

vi.mock('../src/lib/supabase', () => ({ supabase: {} }));

const item = (id: string) => ({ id, label: id, picture: '⭐' });

function activity(activityType: string | undefined, activityConfig?: unknown): Activity {
  return {
    activityID: 1,
    missionID: 1,
    stepOrder: 1,
    taskName: 'Task',
    instructions: 'Do it',
    guidance: { visualInstruction: '', audioInstruction: '' },
    activityType,
    activityConfig,
  };
}

describe('checking answers', () => {
  test('tap_choice accepts only the correct picture', () => {
    const { checkAnswer } = getActivityType(
      activity('tap_choice', { question: 'Q', choices: [item('a'), item('b')], correct: 'b' }),
    );
    expect(checkAnswer('a')).toBe('retry');
    expect(checkAnswer('b')).toBe('complete');
  });

  test('sequence checks every tap in order', () => {
    const { checkAnswer } = getActivityType(
      activity('sequence', { question: 'Q', items: [item('a'), item('b'), item('c')] }),
    );
    expect(checkAnswer(['b'])).toBe('retry');
    expect(checkAnswer(['a'])).toBe('continue');
    expect(checkAnswer(['a', 'c'])).toBe('retry');
    expect(checkAnswer(['a', 'b', 'c'])).toBe('complete');
    expect(checkAnswer([])).toBe('retry');
  });

  test('match needs every pair, and repeating one pair does not finish it', () => {
    const { checkAnswer } = getActivityType(
      activity('match', {
        question: 'Q',
        pairs: [
          { left: item('a'), right: item('1') },
          { left: item('b'), right: item('2') },
        ],
      }),
    );
    expect(checkAnswer([['a', '2']])).toBe('retry');
    expect(checkAnswer([['a', '1']])).toBe('continue');
    expect(checkAnswer([['a', '1'], ['a', '1']])).toBe('continue');
    expect(checkAnswer([['b', '2'], ['a', '1']])).toBe('complete');
  });
});

describe('bad database content falls back to self_check', () => {
  test.each([
    ['no type', undefined, undefined],
    ['unknown type', 'puzzle', {}],
    ['no settings', 'tap_choice', null],
    ['correct answer not in the choices', 'tap_choice', { question: 'Q', choices: [item('a'), item('b')], correct: 'z' }],
    ['duplicate ids', 'sequence', { question: 'Q', items: [item('a'), item('a')] }],
    ['only one item', 'sequence', { question: 'Q', items: [item('a')] }],
    ['broken pair', 'match', { question: 'Q', pairs: [{ left: item('a') }, { right: item('b') }] }],
  ])('%s', (_name, type, config) => {
    expect(getActivityType(activity(type, config)).type).toBe('self_check');
  });
});

test('shuffling is stable, complete and never shows the answer order', () => {
  for (let size = 2; size <= 6; size += 1) {
    const items = Array.from({ length: size }, (_, index) => index);
    for (let seed = 0; seed < 300; seed += 1) {
      const shuffled = shuffleItems(items, seed);
      expect(shuffled).toEqual(shuffleItems(items, seed));
      expect([...shuffled].sort()).toEqual(items);
      expect(shuffled).not.toEqual(items);
    }
  }
});
