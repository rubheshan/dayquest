import { useState } from 'react';
import { MISSIONS } from '../../data/missions';
import { readStorage, writeStorage } from '../../lib/storage';
import { getStepPoints } from '../missions/missionSession';
import { AchievementBook } from './AchievementBook';

const mission = MISSIONS[0];
const key = 'demo:reward-steps';

export function RewardsDemo() {
  const [count, setCount] = useState(() => readStorage<number>(key, 0));
  const [badges, setBadges] = useState(false);
  const steps = mission.activities.slice(0, count);
  const next = mission.activities[count];
  const last = steps.at(-1);
  const totalPoints = steps.reduce((sum, step) => sum + getStepPoints(step), 0);
  const rewards = steps.flatMap(step => step.reward
    ? [{ ...step.reward, title: step.taskName }] : []).reverse();

  function save(value: number) {
    writeStorage(key, value);
    setCount(value);
    setBadges(false);
  }

  return (
    <main className="book-demo">
      <header>
        <strong>DayQuest · Local demo · {mission.title}</strong>
        <p role="status">{last
          ? last.taskName + ' · +' + getStepPoints(last) + ' points' +
            (last.reward ? ' · Badge earned! ' + last.reward.badge : '')
          : 'Simulate a completed step to see your points and badges.'}</p>
      </header>
      <AchievementBook demo badges={badges} missions={[mission]} rewards={rewards}
        progress={{
          studentID: 'demo', completedTasks: steps.map(step => step.taskName),
          totalPoints, updatedAt: null,
          missions: count ? [{
            studentID: 'demo', missionID: mission.missionID, missionTitle: mission.title,
            progressID: 0, completedTasksCount: count, totalPoints, updatedAt: '',
            status: next ? 'in_progress' : 'completed',
          }] : [],
        }}
        actions={<>
          {next && <button onClick={() => save(count + 1)}>Finish step · {next.taskName}</button>}
          <button onClick={() => setBadges(!badges)}>{badges ? 'My progress' : 'My badges'}</button>
          {count > 0 && <button onClick={() => save(0)}>Reset demo</button>}
        </>}
      />
    </main>
  );
}
