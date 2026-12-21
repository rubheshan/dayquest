import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '../../components';
import type { Reward } from '../../types';
import { useAuth } from '../authentication';
import { RewardBanner } from './RewardBanner';
import { getEarnedRewards } from './rewardService';

export function RewardsPage() {
  const { user } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(() => Boolean(user?.studentID));

  useEffect(() => {
    if (!user?.studentID) return;
    let active = true;

    getEarnedRewards(user.studentID)
      .then((data) => {
        if (active) setRewards(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.studentID]);

  if (!user?.studentID) {
    return (
      <div className="dq-page">
        <Card title="Rewards">
          <p className="dq-empty">
            Sign in with a Student account to view earned points and badges.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="dq-page">
      <div className="dq-page__header">
        <h1>Your Rewards</h1>
        <p>Points and badges earned from completing daily living missions.</p>
      </div>

      {loading ? (
        <Card title="Loading Rewards">
          <p className="dq-muted">Loading earned badges...</p>
        </Card>
      ) : rewards.length === 0 ? (
        <Card title="No Rewards Yet">
          <div className="dq-stack">
            <p className="dq-empty">
              Complete a mission to earn your first star badge!
            </p>
            <Link to="/missions">
              <Button variant="primary">Browse Missions</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="dq-grid">
          {rewards.map((reward) => (
            <Card key={reward.rewardID}>
              <RewardBanner reward={reward} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
