import type { ReactNode } from 'react';
import { Icon, Picture } from '../../components';
import { getArt } from '../../components/art';
import { getDayLight } from '../../components/dayLight';
import type { Progress, StudentPerformance } from '../../types';
import {
  countFinished,
  countText,
  describeMission,
  type ChartMission,
} from './classChart';
import type { StudentBadgeRecord } from './teacherReportingRepository';

interface StudentProgressPanelProps {
  student: StudentPerformance;
  progress: Progress | null;
  missions: ChartMission[];
  badges?: StudentBadgeRecord[];
  loading: boolean;
  /** Report button, note input, and status messages. */
  children: ReactNode;
}

/** One child's page: what they have done, their earned badges, and the report for it. */
export function StudentProgressPanel({
  student,
  progress,
  missions,
  badges = [],
  loading,
  children,
}: StudentProgressPanelProps) {
  const records = progress?.missions ?? [];
  const steps = progress?.completedTasks ?? [];
  const starArt = getArt('star');

  return (
    <section
      className="sheet pupil"
      aria-labelledby="pupil-name"
      aria-busy={loading}
    >
      <header>
        <h2 id="pupil-name">{student.name}</h2>
        <p className="pupil-level">{student.learningLevel}</p>
      </header>

      {records.length === 0 ? (
        <p>{student.name} has not started a mission yet.</p>
      ) : (
        <p className="pupil-total">
          <strong>{progress?.totalPoints ?? 0}</strong> points,{' '}
          {countText(countFinished({ ...student, progress }), 'mission')}{' '}
          finished
        </p>
      )}

      {badges.length > 0 && (
        <div className="dq-tr-badges" aria-label="Earned badges">
          {badges.map((item, idx) => (
            <span
              key={`${item.badge}-${item.earnedAt}-${idx}`}
              className="dq-tr-badge-chip"
            >
              {starArt && <img src={starArt} alt="" />}
              <span>{item.badge}</span>
            </span>
          ))}
        </div>
      )}

      {children}

      {records.length > 0 && (
        <ul className="pupil-missions">
          {missions.map((mission) => {
            const record = records.find(
              (item) => item.missionID === mission.missionID,
            );
            if (!record) return null;
            return (
              <li
                key={mission.missionID}
                data-light={getDayLight(mission.missionID)}
              >
                <Picture name={mission.picture} />
                <span>
                  <strong>{mission.title}</strong>
                  {describeMission(record, mission.steps)},{' '}
                  {countText(record.totalPoints, 'point')}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {steps.length > 0 && (
        <details>
          <summary>
            <Icon name="arrow" />
            {countText(steps.length, 'finished step')}
          </summary>
          <ol>
            {steps.map((step, index) => (
              <li key={`${step}-${index}`}>{step}</li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
