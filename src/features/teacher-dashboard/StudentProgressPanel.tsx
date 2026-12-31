import { useState, type FormEvent } from 'react';
import { Button, Card, StatusBadge } from '../../components';
import { getArt } from '../../components/art';
import type { Progress, StudentPerformance } from '../../types';
import type { StudentBadgeRecord } from './teacherReportingRepository';

interface StudentProgressPanelProps {
  student: StudentPerformance | null;
  progress: Progress | null;
  badges: StudentBadgeRecord[];
  loading: boolean;
  generating: boolean;
  onGenerateReportWithNote: (
    student: StudentPerformance,
    note: string,
  ) => Promise<void>;
}

export function StudentProgressPanel({
  student,
  progress,
  badges,
  loading,
  generating,
  onGenerateReportWithNote,
}: StudentProgressPanelProps) {
  const [teacherNote, setTeacherNote] = useState('');
  const starArt = getArt('star');

  async function handleSaveReport(event: FormEvent) {
    event.preventDefault();
    if (!student) return;
    await onGenerateReportWithNote(student, teacherNote);
    setTeacherNote('');
  }

  return (
    <Card
      title="View Learning Progress"
      subtitle={
        student
          ? `Detailed missions, badges, and completed activities for ${student.name}`
          : 'Select a student to inspect their learning progress'
      }
    >
      {!student ? (
        <p className="dq-empty">
          Choose "View Progress" on any student above to inspect missions,
          badges, completed tasks, and write a teacher note.
        </p>
      ) : loading ? (
        <p className="dq-muted">Loading learning progress...</p>
      ) : (
        <div className="dq-stack">
          <div className="dq-row">
            <StatusBadge
              label={`Total Points: ${progress?.totalPoints ?? 0}`}
              tone="success"
            />
            <StatusBadge
              label={`Completed Tasks: ${progress?.completedTasks.length ?? 0}`}
              tone="info"
            />
            <StatusBadge
              label={`Missions Tracked: ${progress?.missions.length ?? 0}`}
              tone="neutral"
            />
            <StatusBadge
              label={`Badges Earned: ${badges.length}`}
              tone="neutral"
            />
          </div>

          <div className="dq-stack">
            <h3 className="dq-tr-subhead">Earned Badges</h3>
            {badges.length === 0 ? (
              <p className="dq-empty">No badges earned yet.</p>
            ) : (
              <div className="dq-tr-badges">
                {badges.map((item, idx) => (
                  <span
                    key={`${item.badge}-${item.earnedAt}-${idx}`}
                    className="dq-tr-badge-chip"
                  >
                    {starArt && <img src={starArt} alt="" />}
                    <span>{item.badge}</span>
                    <span className="dq-muted">+{item.points} pts</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {!progress ? (
            <p className="dq-empty">
              No mission progress record found for {student.name} yet.
            </p>
          ) : (
            <>
              {progress.missions.length > 0 && (
                <div className="dq-stack">
                  <h3 className="dq-tr-subhead">Mission Progress</h3>
                  <ul className="dq-list">
                    {progress.missions.map((mission) => (
                      <li key={mission.missionID} className="dq-list__item">
                        <div>
                          <strong>{mission.missionTitle}</strong>
                          <p className="dq-muted">
                            {mission.completedTasksCount} task(s) •{' '}
                            {mission.totalPoints} pts • Updated{' '}
                            {mission.updatedAt.slice(0, 10)}
                          </p>
                        </div>
                        <StatusBadge
                          label={
                            mission.status === 'completed'
                              ? 'Completed'
                              : 'In progress'
                          }
                          tone={
                            mission.status === 'completed'
                              ? 'success'
                              : 'neutral'
                          }
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="dq-stack">
                <h3 className="dq-tr-subhead">Completed Activities</h3>
                {progress.completedTasks.length === 0 ? (
                  <p className="dq-empty">
                    No completed activities recorded yet.
                  </p>
                ) : (
                  <ul className="dq-list">
                    {progress.completedTasks.map((task, index) => (
                      <li key={`${task}-${index}`} className="dq-list__item">
                        <span>{task}</span>
                        <StatusBadge label="Completed" tone="success" />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          <form
            className="dq-tr-composer"
            onSubmit={(event) => void handleSaveReport(event)}
          >
            <label className="dq-field">
              Teacher observation note for {student.name} (optional)
              <textarea
                className="dq-tr-textarea"
                value={teacherNote}
                maxLength={240}
                placeholder="e.g. Completed morning routine independently; practice hand-washing steps next session."
                onChange={(event) => setTeacherNote(event.target.value)}
              />
            </label>
            <div className="dq-row">
              <Button type="submit" variant="primary" disabled={generating}>
                {generating
                  ? 'Saving report...'
                  : `Generate Report for ${student.name}`}
              </Button>
            </div>
          </form>
        </div>
      )}
    </Card>
  );
}
