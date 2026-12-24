import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { RewardsDemo } from '../src/features/progress/RewardsDemo';
import { getProgress, updateProgress } from '../src/features/progress/progressService';
import { awardMissionReward, getEarnedRewards } from '../src/features/rewards/rewardService';
import { MISSIONS } from '../src/data/missions';

vi.mock('../src/lib/sound', () => ({ playRewardSound: vi.fn() }));

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

test('step feedback, accessible progress, reload, collection and reset', () => {
  const view = render(<RewardsDemo />);
  const mission = MISSIONS[0];
  fireEvent.click(screen.getByText(/^Finish step/));
  expect(screen.getByRole('status').textContent).toContain('points');
  expect(screen.getByRole('progressbar', { name: mission.title }).getAttribute('value')).toBe('1');
  view.unmount();
  render(<RewardsDemo />);
  for (const step of mission.activities.slice(1)) {
    fireEvent.click(screen.getByText('Finish step · ' + step.taskName));
  }
  expect(screen.getByText(/^Done!/)).toBeTruthy();
  fireEvent.click(screen.getByText('My badges'));
  for (const step of mission.activities) {
    if (step.reward) expect(screen.getByText(step.reward.badge)).toBeTruthy();
  }
  fireEvent.click(screen.getByText('Reset demo'));
  expect(screen.getByText('0 points')).toBeTruthy();
});

test('offline replay keeps best progress and a single badge for the right student', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  const step = { missionID: 1, missionTitle: 'Wash', activityID: 4, taskName: 'Dry',
    completedCount: 2, totalSteps: 2, missionPoints: 25 };
  const reward = { rewardID: 4, badge: 'Clean hands', points: 15 };
  await updateProgress('a', step);
  await updateProgress('a', { ...step, completedCount: 1, missionPoints: 10 });
  await awardMissionReward('a', 'Wash', reward);
  await awardMissionReward('a', 'Wash', reward);
  expect(await getProgress('a')).toMatchObject({
    totalPoints: 25, completedTasks: ['Dry'], missions: [{ status: 'completed' }],
  });
  expect(await getEarnedRewards('a')).toHaveLength(1);
  expect(await getProgress('b')).toBeNull();
  expect(await getEarnedRewards('b')).toEqual([]);
});
