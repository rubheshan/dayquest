import { Button, Card, StatusBadge } from '../../components';
import type { StudentPerformance } from '../../types';
import { computeClassInsights } from './reportSummary';

interface ClassInsightsCardProps {
  students: StudentPerformance[];
  onSelectStudent: (student: StudentPerformance) => void;
}

export function ClassInsightsCard({
  students,
  onSelectStudent,
}: ClassInsightsCardProps) {
  const insights = computeClassInsights(students);

  return (
    <Card
      title="Class Insights"
      subtitle="Mission completion rates, top learners, and students who may need support"
    >
      {students.length === 0 ? (
        <p className="dq-empty">
          Add students to your class to see mission completion insights and
          support highlights.
        </p>
      ) : (
        <div className="dq-tr-insights-grid">
          <div className="dq-stack">
            <h3 className="dq-tr-subhead">Mission Completion</h3>
            {insights.missionInsights.length === 0 ? (
              <p className="dq-empty">
                No students have started a mission yet.
              </p>
            ) : (
              <div className="dq-stack">
                {insights.missionInsights.map((mission) => (
                  <div key={mission.missionID} className="dq-tr-bar-row">
                    <div className="dq-tr-bar-head">
                      <strong>{mission.missionTitle}</strong>
                      <span className="dq-muted">
                        {mission.completedCount}/{students.length} completed (
                        {mission.completionRate}%)
                      </span>
                    </div>
                    <div
                      className="dq-tr-bar"
                      role="progressbar"
                      aria-label={`${mission.missionTitle} class completion`}
                      aria-valuenow={mission.completionRate}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className={`dq-tr-bar__fill ${mission.completionRate === 100 ? 'dq-tr-bar__fill--done' : ''}`}
                        style={{ width: `${mission.completionRate}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dq-stack">
            <h3 className="dq-tr-subhead">Needs Support</h3>
            {insights.studentsNeedingSupport.length === 0 ? (
              <p className="dq-empty">
                Every student in your class has started completing tasks!
              </p>
            ) : (
              <ul className="dq-list">
                {insights.studentsNeedingSupport.map((student) => (
                  <li key={student.studentID} className="dq-list__item">
                    <div>
                      <strong>{student.name}</strong>
                      <div className="dq-row">
                        <StatusBadge label="No tasks yet" tone="warning" />
                        <span className="dq-muted">{student.learningLevel}</span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => onSelectStudent(student)}
                    >
                      Check in
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            {insights.topStudents.length > 0 && (
              <div className="dq-stack">
                <h3 className="dq-tr-subhead">Top Learners</h3>
                <div className="dq-row">
                  {insights.topStudents.map((student, idx) => (
                    <StatusBadge
                      key={student.studentID}
                      label={`#${idx + 1} ${student.name} (${student.progress?.totalPoints ?? 0} pts)`}
                      tone={idx === 0 ? 'success' : 'neutral'}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
