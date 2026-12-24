import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Picture } from '../../components/Picture';
import type { Mission, Progress, Reward } from '../../types';
import { RewardBanner } from '../rewards/RewardBanner';
import { hasSavedSession, loadSession } from '../missions/missionSession';
import { getMissionStatus } from '../missions/missionStatus';
import './book.css';

interface BookProps {
  progress: Progress | null;
  missions: Mission[];
  rewards: Reward[];
  badges: boolean;
  actions: ReactNode;
  demo?: boolean;
}

export function AchievementBook({ progress, missions, rewards, badges, actions, demo }: BookProps) {
  const records = progress?.missions ?? [];
  const tasks = progress?.completedTasks ?? [];
  const finished = records.filter(item => item.status === 'completed').length;
  return (
    <div className="book-world" data-light={badges ? 'dusk' : 'morning'}>
      <div className="book-land" aria-hidden="true">
        <div className="dq-scene__town" />
        <div className="dq-scene__land" />
      </div>
      <div className="dq-page book">
        <header className="book-top">
          <Picture name={badges ? 'medal-dawn' : 'star'} />
          <div>
            <h1>{badges ? 'My badges' : 'My progress'}</h1>
            <div className="book-totals">
              <strong>{progress?.totalPoints ?? 0} points</strong>
              <span>Steps done · {tasks.length}</span>
              <span>Missions done · {finished}</span>
              <span>Badges · {rewards.length}</span>
            </div>
          </div>
        </header>
        <div className="book-actions">{actions}</div>
        {badges ? (
          <section aria-label="Collected badges" className="dq-grid">
            {!rewards.length && <p>Finish a mission to collect your first badge!</p>}
            {rewards.map(reward => <RewardBanner key={reward.rewardID} reward={reward} />)}
          </section>
        ) : (
          <>
            <section className="dq-stack" aria-label="Mission progress">
              {!records.length && <p>Take your first step to start collecting points!</p>}
              {records.map(item => {
                const mission = missions.find(m => m.missionID === item.missionID);
                const total = mission?.activities.length;
                const saved = !demo && hasSavedSession(item.studentID, item.missionID);
                const done = getMissionStatus(item, saved) === 'completed';
                const replay = saved && item.status === 'completed';
                const count = replay && mission
                  ? loadSession(item.studentID, mission).completedIDs.length
                  : item.completedTasksCount;
                return (
                  <article className="book-row" key={item.missionID}>
                    <Picture name={mission?.picture ?? 'star'} />
                    <div>
                      <h2>{item.missionTitle}</h2>
                      <p>{done ? 'Done!' : replay ? 'Replaying' : 'In progress'} · {count}
                        {total ? ' of ' + total : ''} steps · {item.totalPoints} points</p>
                      {mission && mission.activities.length > 0 && (
                        <div className="book-steps">
                          <progress aria-label={item.missionTitle} value={count} max={total} />
                          {mission.activities.map((step, index) => (
                            <span key={step.activityID} aria-hidden="true" data-done={index < count} />
                          ))}
                        </div>
                      )}
                    </div>
                    {!demo && mission && <Link to={'/missions/' + item.missionID}>
                      {done ? 'Play again' : 'Carry on'}
                    </Link>}
                  </article>
                );
              })}
            </section>
            {!!tasks.length && <details>
              <summary>Steps I finished ({tasks.length})</summary>
              <ol>{tasks.map((name, index) => <li key={index}>{name}</li>)}</ol>
            </details>}
          </>
        )}
      </div>
    </div>
  );
}
