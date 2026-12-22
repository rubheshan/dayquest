import { Link } from 'react-router-dom';
import { Picture, StatusBadge } from '../../components';
import type { Mission } from '../../types';
import type { MissionStatus } from './missionStatus';

interface MissionCardProps {
  mission: Mission;
  status: MissionStatus;
}

const STATUS = {
  not_started: { action: 'Start', badge: null },
  in_progress: { action: 'Carry on', badge: { label: '… In progress', tone: 'warning' } },
  completed: { action: 'Play again', badge: { label: '✓ Done', tone: 'success' } },
} as const;

export function MissionCard({ mission, status }: MissionCardProps) {
  const { action, badge } = STATUS[status];
  const stepCount = mission.activities.length;

  return (
    <article className="dq-card dq-mission-card">
      <Picture name={mission.picture ?? '⭐'} />
      <div className="dq-card__header">
        <h2 className="dq-card__title">{mission.title}</h2>
        <p className="dq-card__subtitle">{mission.description}</p>
      </div>
      <div className="dq-row">
        <StatusBadge label={mission.learningLevel} tone="info" />
        <StatusBadge label={stepCount === 1 ? '1 step' : `${stepCount} steps`} />
        {badge && <StatusBadge label={badge.label} tone={badge.tone} />}
      </div>
      <Link
        to={`/missions/${mission.missionID}`}
        className="dq-btn dq-btn--primary dq-btn--big"
        aria-label={`${action}: ${mission.title}`}
      >
        {action}
      </Link>
    </article>
  );
}
