import { Button, Card, StatusBadge } from '../../components';
import type { StudentPerformance } from '../../types';

interface StudentPerformanceListProps {
  students: StudentPerformance[];
  selectedStudentId: number | null;
  generatingStudentId: number | null;
  onSelectStudent: (student: StudentPerformance) => void;
  onGenerateReport: (student: StudentPerformance) => void;
}

export function StudentPerformanceList({
  students,
  selectedStudentId,
  generatingStudentId,
  onSelectStudent,
  onGenerateReport,
}: StudentPerformanceListProps) {
  return (
    <Card
      title="Monitor Student Performance"
      subtitle="Track students' task completion and overall points"
    >
      {students.length === 0 ? (
        <p className="dq-empty">No student performance records found yet.</p>
      ) : (
        <ul className="dq-list">
          {students.map((student) => {
            const completedCount = student.progress?.completedTasks.length ?? 0;
            const totalPoints = student.progress?.totalPoints ?? 0;
            const isSelected = selectedStudentId === student.studentID;
            const isGenerating = generatingStudentId === student.studentID;

            return (
              <li key={student.studentID} className="dq-list__item">
                <div>
                  <strong>{student.name}</strong>
                  <div className="dq-row">
                    <StatusBadge label={student.learningLevel} tone="neutral" />
                    <StatusBadge
                      label={`${completedCount} tasks`}
                      tone="info"
                    />
                    <StatusBadge
                      label={`${totalPoints} pts`}
                      tone="success"
                    />
                  </div>
                </div>

                <div className="dq-row">
                  <Button
                    variant={isSelected ? 'secondary' : 'outline'}
                    onClick={() => onSelectStudent(student)}
                  >
                    {isSelected ? 'Viewing Progress' : 'View Progress'}
                  </Button>
                  <Button
                    variant="primary"
                    disabled={isGenerating}
                    onClick={() => onGenerateReport(student)}
                  >
                    {isGenerating ? 'Generating...' : 'Generate Report'}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
