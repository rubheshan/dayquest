import type { ReactNode } from 'react';
import { Picture } from '../../components';
import { getDayLight } from '../../components/dayLight';
import type { StudentPerformance } from '../../types';
import {
  describeMission,
  formatDay,
  hasStarted,
  type ChartMission,
} from './classChart';

interface StudentPerformanceListProps {
  students: StudentPerformance[];
  missions: ChartMission[];
  selectedStudentId: string | null;
  onSelectStudent: (student: StudentPerformance) => void;
  /** Fills the empty corner above the names. */
  corner: ReactNode;
  /** Shown instead of rows when there are no students. */
  empty: string;
}

/** The sticker chart on the classroom wall: a child on each row, the day across the top. */
export function StudentPerformanceList({
  students,
  missions,
  selectedStudentId,
  onSelectStudent,
  corner,
  empty,
}: StudentPerformanceListProps) {
  return (
    <div className="chart-scroll">
      <table className="chart">
        <caption className="dq-sr">Missions finished by each student</caption>
        <thead>
          <tr>
            <td>{corner}</td>
            {missions.map((mission) => (
              <th
                key={mission.missionID}
                scope="col"
                data-light={getDayLight(mission.missionID)}
              >
                <span className="chart-mission">
                  <Picture name={mission.picture} />
                  {mission.title}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.length === 0 && (
            <tr>
              <td className="chart-none" colSpan={missions.length + 1}>
                {empty}
              </td>
            </tr>
          )}
          {students.map((student) => (
            <tr key={student.studentID}>
              <th scope="row">
                <button
                  type="button"
                  className="chart-name"
                  aria-pressed={student.studentID === selectedStudentId}
                  onClick={() => onSelectStudent(student)}
                >
                  <strong>{student.name}</strong>
                  {hasStarted(student) ? (
                    <span>
                      {student.progress?.updatedAt &&
                        `Last played ${formatDay(student.progress.updatedAt)}`}
                    </span>
                  ) : (
                    <span className="chart-new">Not started yet</span>
                  )}
                </button>
              </th>
              {missions.map((mission) => {
                const record = student.progress?.missions.find(
                  (item) => item.missionID === mission.missionID,
                );
                return (
                  <td
                    key={mission.missionID}
                    data-light={getDayLight(mission.missionID)}
                  >
                    <span className="dq-sr">
                      {describeMission(record, mission.steps)}
                    </span>
                    {record?.status === 'completed' ? (
                      <Picture
                        name={`medal-${getDayLight(mission.missionID)}`}
                      />
                    ) : record ? (
                      <span className="chart-part" aria-hidden="true">
                        {record.completedTasksCount}
                        {mission.steps ? `/${mission.steps}` : ''}
                      </span>
                    ) : (
                      <span className="chart-empty" aria-hidden="true" />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
