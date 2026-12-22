import { getDayLight, Picture } from '../../components';
import type { Reward } from '../../types';

interface RewardBannerProps {
  reward: Reward;
}

export function RewardBanner({ reward }: RewardBannerProps) {
  return (
    <div className="dq-reward">
      <span className="dq-medal" data-light={getDayLight(reward.rewardID)}>
        <Picture name="star" />
      </span>
      <strong>{reward.badge}</strong>
      <span className="dq-muted">{reward.title}</span>
      <span>{reward.points} points</span>
    </div>
  );
}
