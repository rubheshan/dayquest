import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { DayScene, getDayLight, Icon, Picture } from '../../components';
import type { Mission } from '../../types';

interface MissionCompleteProps {
  mission: Mission;
  points: number;
  /** False for a teacher's preview or a bundled practice mission. */
  isSaved: boolean;
  onPlayAgain: () => void;
}

/** The same place the child started from, with the sun now fully up. */
export function MissionComplete({
  mission,
  points,
  isSaved,
  onPlayAgain,
}: MissionCompleteProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const light = getDayLight(mission.missionID);
  const badges = mission.activities.flatMap((activity) => activity.reward ?? []);

  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="dq-full dq-day dq-day--done" data-light={light}>
      <section className="dq-day__now">
        <div className="dq-day__confetti" aria-hidden="true" />
        <DayScene light={light} picture={mission.picture ?? 'star'} />
        <div className="dq-day__words">
          <p className="dq-day__label">{mission.title}</p>
          <h1 ref={headingRef} tabIndex={-1}>
            Mission Complete!
          </h1>
          <p className="dq-points">
            {points} <span>points</span>
          </p>
          {!isSaved && <p>This was a practice run, so points are not saved.</p>}
          <div className="dq-day__go">
            <Link to="/missions" className="dq-go">
              More missions <Icon name="arrow" />
            </Link>
            {isSaved && <Link className="dq-textlink" to="/rewards">My badges</Link>}
            <button type="button" className="dq-textlink" onClick={onPlayAgain}>
              Play again
            </button>
          </div>
        </div>
      </section>

      {badges.length > 0 && (
        <section className="dq-badges" aria-label="Badges you earned">
          <ul>
            {badges.map((reward) => (
              <li key={reward.rewardID}>
                <Picture name={`medal-${light}`} />
                {reward.badge}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
