import { Button, Card, StatusBadge } from '../../components';
import type { Report } from '../../types';

interface ReportPreviewProps {
  reports: Report[];
  deletingReportId: number | null;
  onDeleteReport?: (reportID: number) => void;
}

export function ReportPreview({
  reports,
  deletingReportId,
  onDeleteReport,
}: ReportPreviewProps) {
  return (
    <Card
      title="Generated Reports"
      subtitle="Evaluations saved from student progress records"
    >
      {reports.length === 0 ? (
        <p className="dq-empty">
          No reports generated yet. Use "Generate Report" for a student above.
        </p>
      ) : (
        <div className="dq-stack">
          {reports.map((report) => {
            const isDeleting = deletingReportId === report.reportID;

            return (
              <div key={report.reportID} className="dq-report-row">
                <div>
                  <strong>{report.studentName}</strong>
                  <p>{report.summary}</p>
                  <small className="dq-muted">
                    Report #{report.reportID} • Date: {report.reportDate}
                  </small>
                </div>

                <div className="dq-row">
                  <StatusBadge
                    label={`${report.completedTasksCount} tasks`}
                    tone="neutral"
                  />
                  <StatusBadge label={`${report.totalPoints} pts`} tone="success" />
                  {onDeleteReport && (
                    <Button
                      variant="outline"
                      disabled={isDeleting}
                      onClick={() => onDeleteReport(report.reportID)}
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
