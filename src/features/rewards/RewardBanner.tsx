import { getDayLight } from '../../components/dayLight';
import { Picture } from '../../components/Picture';
import type { Reward } from '../../types';

interface RewardBannerProps {
  reward: Reward;
}

export function RewardBanner({ reward }: RewardBannerProps) {
  return (
    <div className="dq-reward">
      <Picture name={`medal-${getDayLight(reward.rewardID)}`} />
      <strong>{reward.badge}</strong>
      <span className="dq-muted">{reward.title}</span>
      <span>{reward.points} points</span>
    </div>
  );
}
