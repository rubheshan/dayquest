import { MemoryRouter } from 'react-router-dom';
import { ProgressPage } from '../src/features/progress/ProgressPage';
import { viewMissions } from '../src/features/missions/missionService';
import { saveSession } from '../src/features/missions/missionSession';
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


vi.mock('../src/features/authentication', () => ({
  useAuth: () => ({ user: { studentID: 'a' } }),
}));
vi.mock('../src/features/missions/missionService', () => ({ viewMissions: vi.fn() }));

test('seven offline activities count even when two missions share a step name', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  for (let i = 1; i <= 7; i++) {
    await updateProgress('a', {
      missionID: i <= 4 ? 1 : 2, missionTitle: 'Routine', activityID: i,
      taskName: i === 4 || i === 7 ? 'Put the steps in order' : 'Step ' + i,
      completedCount: i <= 4 ? i : i - 4, totalSteps: i <= 4 ? 4 : 3, missionPoints: 10,
    });
  }
  const record = await getProgress('a');
  expect(record?.completedTasks).toHaveLength(7);
  expect(record?.completedActivityIDs).toEqual([1, 2, 3, 4, 5, 6, 7]);
});

test('opening progress first loads mission details and resumes a saved replay', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  const mission = MISSIONS[0];
  vi.mocked(viewMissions).mockResolvedValue([mission]);
  const total = mission.activities.length;
  await updateProgress('a', {
    missionID: mission.missionID, missionTitle: mission.title,
    activityID: mission.activities[total - 1].activityID, taskName: 'Last',
    completedCount: total, totalSteps: total, missionPoints: 50,
  });
  const page = <MemoryRouter><ProgressPage /></MemoryRouter>;
  const view = render(page);
  expect(await screen.findByText('Play again')).toBeTruthy();
  expect(viewMissions).toHaveBeenCalledWith('a');
  expect(screen.getByRole('progressbar').getAttribute('max')).toBe(String(total));
  view.unmount();
  saveSession('a', mission.missionID, {
    completedIDs: [mission.activities[0].activityID], stepIndex: 1, phase: 'working',
  });
  render(page);
  expect((await screen.findByText('Carry on')).getAttribute('href')).toBe('/missions/' + mission.missionID);
  expect(screen.getByRole('progressbar').getAttribute('value')).toBe('1');
  expect(screen.getByText('50 points')).toBeTruthy();
});
