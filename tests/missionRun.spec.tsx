// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { MISSIONS } from '../src/data';
import type { Mission } from '../src/types';

interface Saved { table: string; row: Record<string, unknown> }
const db = vi.hoisted(() => ({ saved: [] as Saved[], mode: 'ok' as 'ok' | 'hang' | 'fail' }));

vi.mock('../src/lib/supabase', () => {
  const answer = (data: unknown) => {
    if (db.mode === 'hang') return new Promise(() => undefined);
    return Promise.resolve(
      db.mode === 'fail' ? { data: null, error: { message: 'offline' } } : { data, error: null },
    );
  };
  return {
    supabase: {
      from: (table: string) => {
        const query = {
          select: () => query,
          eq: () => query,
          order: () => query,
          retry: () => query,
          abortSignal: () => query,
          maybeSingle: () => answer(null),
          upsert: (row: Record<string, unknown>) => {
            if (db.mode === 'ok') db.saved.push({ table, row });
            return { abortSignal: () => answer(null) };
          },
          then: (...args: Parameters<Promise<unknown>['then']>) => answer([]).then(...args),
        };
        return query;
      },
    },
  };
});

const { MissionRun } = await import('../src/features/missions/MissionRun');
const { getPendingSyncItems } = await import('../src/features/offline-sync');

const brushTeeth: Mission = { ...MISSIONS[0], isBuiltIn: false };
const tap = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }));

function show(mission: Mission, studentID: string | null = 's1') {
  return render(
    <MemoryRouter>
      <Routes>
        <Route path="*" element={<MissionRun mission={mission} studentID={studentID} />} />
      </Routes>
    </MemoryRouter>,
  );
}

function playBrushTeeth() {
  tap('Toothbrush');
  tap(/Next step/);
  tap('I did this step!');
  tap(/Next step/);
  tap('I did this step!');
  tap(/Next step/);
  tap('Put on toothpaste');
  tap('Brush your teeth');
  tap('Rinse with water');
}

beforeEach(() => {
  localStorage.clear();
  db.saved = [];
  db.mode = 'ok';
});
afterEach(cleanup);

test('a child plays a whole mission and it is saved', async () => {
  show(brushTeeth);
  playBrushTeeth();

  expect(screen.getByRole('heading', { name: 'Mission Complete!' })).toBeTruthy();
  expect(screen.getByText('45')).toBeTruthy();
  expect(screen.getByText('Bright Smile Star')).toBeTruthy();

  await waitFor(() => {
    expect(db.saved.filter((item) => item.table === 'activity_completions')).toHaveLength(4);
    expect(db.saved.filter((item) => item.table === 'progress').at(-1)?.row).toMatchObject({
      completed_tasks: 4,
      total_points: 45,
      status: 'completed',
    });
  });
  // One per step. The old code sent the final reward twice.
  expect(db.saved.filter((item) => item.table === 'student_rewards')).toHaveLength(4);
});

test('a wrong tap is gentle and costs nothing', () => {
  show(brushTeeth);
  tap('Shoe');
  expect(screen.getByRole('status').textContent).toBe('Not this one. Try again!');
  expect(screen.getByRole<HTMLButtonElement>('button', { name: /Shoe/ }).disabled).toBe(true);
  tap('Spoon');
  // Two wrong taps show a hint, so nobody gets stuck.
  tap(/Toothbrush.*Try this one/);
  expect(screen.getByRole('status').textContent).toContain('Great job!');
});

test('double taps on the last step give points once', async () => {
  show({ ...MISSIONS[2], isBuiltIn: false });
  tap('Foot');
  tap('Hand');
  tap(/Next step/);
  tap('Socks');
  tap('Shoes');
  tap(/Next step/);
  const done = screen.getByRole('button', { name: 'I did this step!' });
  done.click();
  done.click();
  await waitFor(() => expect(screen.getByText('30')).toBeTruthy());
});

test('leaving mid-mission resumes, and can start again', () => {
  const first = show(brushTeeth);
  tap('Toothbrush');
  first.unmount();

  show(brushTeeth);
  expect(screen.getByText(/carry on from step 2/)).toBeTruthy();
  tap('Start again');
  expect(screen.getByRole('list', { name: 'Step 1 of 4' })).toBeTruthy();
});

test('match: pairs can be made in any order', () => {
  show({ ...MISSIONS[2], isBuiltIn: false });
  tap('Gloves');
  tap('Foot');
  expect(screen.getByRole('status').textContent).toContain('Try again');
  tap('Hand');
  tap('Foot'); // Socks are picked automatically as the only one left.
  expect(screen.getByRole('status').textContent).toContain('Great job!');
});

test('offline steps wait in the queue', async () => {
  db.mode = 'fail';
  show(brushTeeth);
  playBrushTeeth();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(getPendingSyncItems()).toHaveLength(12); // 4 steps x (2 records + 1 reward)
});

test.each([
  ['teacher preview', brushTeeth, null],
  ['bundled mission', MISSIONS[0], 's1'],
])('%s saves nothing to the server or queue', async (_name, mission, studentID) => {
  show(mission, studentID);
  playBrushTeeth();
  expect(screen.getByText(/practice run/)).toBeTruthy();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(db.saved).toEqual([]);
  expect(getPendingSyncItems()).toEqual([]);
});

// Last, because its requests never finish.
test('the celebration never waits for a network that hangs', () => {
  db.mode = 'hang';
  show(brushTeeth);
  playBrushTeeth(); // Fully synchronous: any awaited request would fail this test.
  expect(screen.getByRole('heading', { name: 'Mission Complete!' })).toBeTruthy();
  // Already safe on the device: 4 steps x (2 records + 1 reward).
  expect(getPendingSyncItems()).toHaveLength(12);
});
