import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Picture } from '../../components/Picture';
import type { Mission, Progress, Reward } from '../../types';
import { RewardBanner } from '../rewards/RewardBanner';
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
              const done = item.status === 'completed';
              return (
                <article className="book-row" key={item.missionID}>
                  <Picture name={mission?.picture ?? 'star'} />
                  <div>
                    <h2>{item.missionTitle}</h2>
                    <p>{done ? 'Done!' : 'In progress'} · {item.completedTasksCount}
                      {total ? ' of ' + total : ''} steps · {item.totalPoints} points</p>
                    {!!total && <progress aria-label={item.missionTitle}
                      value={item.completedTasksCount} max={total} />}
                  </div>
                  {!demo && mission && <Link to={'/missions/' + item.missionID}>
                    {done ? 'Play again' : 'Continue'}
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
  );
}
