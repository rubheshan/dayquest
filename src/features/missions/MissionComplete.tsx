import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Picture } from '../../components';
import type { Mission } from '../../types';
import { RewardBanner } from '../rewards';

interface MissionCompleteProps {
  mission: Mission;
  points: number;
  /** False for a teacher's preview or a bundled practice mission. */
  isSaved: boolean;
  onPlayAgain: () => void;
}

export function MissionComplete({
  mission,
  points,
  isSaved,
  onPlayAgain,
}: MissionCompleteProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const rewards = mission.activities.flatMap((activity) =>
    activity.reward ? [{ ...activity.reward, title: activity.taskName }] : [],
  );

  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="dq-page dq-page--narrow">
      <Card>
        <div className="dq-stack">
          <div className="dq-complete-hero">
            <Picture name={mission.picture ?? '⭐'} />
            <h1 ref={headingRef} tabIndex={-1}>
              Mission Complete!
            </h1>
            <p className="dq-muted">You finished every step of {mission.title}.</p>
            <p className="dq-metric">★ {points} points</p>
          </div>

          {rewards.map((reward) => (
            <RewardBanner key={reward.rewardID} reward={reward} />
          ))}

          {!isSaved && (
            <p className="dq-muted">This was a practice run, so points are not saved.</p>
          )}

          <div className="dq-row">
            <Link to="/missions" className="dq-btn dq-btn--primary dq-btn--big">
              More missions
            </Link>
            <Button variant="outline" className="dq-btn--big" onClick={onPlayAgain}>
              Play again
            </Button>
            {isSaved && (
              <Link to="/rewards" className="dq-btn dq-btn--outline dq-btn--big">
                My rewards
              </Link>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
