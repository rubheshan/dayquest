import { Card, StatusBadge } from '../../components';
import type { Report } from '../../types';

interface ReportPreviewProps {
  reports: Report[];
}

export function ReportPreview({ reports }: ReportPreviewProps) {
  return (
    <Card
      title="Generated Reports"
      subtitle="Evaluations generated from student progress records"
    >
      {reports.length === 0 ? (
        <p className="dq-empty">
          No reports generated yet. Use "Generate Report" for a student above.
        </p>
      ) : (
        <div className="dq-stack">
          {reports.map((report) => (
            <div key={report.reportID} className="dq-report-row">
              <div>
                <strong>{report.studentName}</strong>
                <p>{report.summary}</p>
                <small className="dq-muted">
                  Report #{report.reportID} • Date: {report.reportDate}
                </small>
              </div>
              <StatusBadge label={`${report.totalPoints} pts now`} tone="info" />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
