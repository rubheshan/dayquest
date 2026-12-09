import { StatusBadge } from '../../components';
import type { Reward } from '../../types';

interface RewardBannerProps {
  reward: Reward;
}

export function RewardBanner({ reward }: RewardBannerProps) {
  return (
    <div className="dq-reward-banner">
      <div>
        <strong>{reward.badge}</strong>
        <p>{reward.title}</p>
      </div>
      <StatusBadge label={`+${reward.points} pts`} tone="success" />
    </div>
  );
}
