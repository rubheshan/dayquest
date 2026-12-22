import { getDayLight, Icon, Picture } from '../../components';
import type { Mission } from '../../types';
import type { MissionStatus } from './missionStatus';

interface DayStripProps {
  missions: Mission[];
  selectedID: number;
  statusOf: (mission: Mission) => MissionStatus;
  onSelect: (missionID: number) => void;
}

/** Every mission side by side as one landscape, from dawn to night. */
export function DayStrip({ missions, selectedID, statusOf, onSelect }: DayStripProps) {
  return (
    <ol className="dq-strip" aria-label="All missions">
      {missions.map((mission) => {
        const status = statusOf(mission);
        return (
          <li key={mission.missionID}>
            <button
              type="button"
              className="dq-hour"
              data-light={getDayLight(mission.missionID)}
              aria-pressed={mission.missionID === selectedID}
              onClick={() => onSelect(mission.missionID)}
            >
              <span className="dq-hour__sun" />
              <svg className="dq-hour__land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path className="dq-scene__far" d="M0 30C30 6 70 54 100 30v60H0z" />
                <path className="dq-scene__ground" d="M0 52c30-12 70 12 100 0v48H0z" />
              </svg>
              <Picture name={mission.picture ?? 'star'} />
              <span className="dq-hour__name">{mission.title}</span>
              {status === 'completed' && (
                <span className="dq-stamp">
                  <Icon name="check" />
                  <span className="dq-sr">Done</span>
                </span>
              )}
              {status === 'in_progress' && <span className="dq-hour__state">In progress</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
