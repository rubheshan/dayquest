import { Card, StatusBadge } from '../../components';
import type { Report } from '../../types';

interface ReportPreviewProps {
  reports: Report[];
}

export function ReportPreview({ reports }: ReportPreviewProps) {
  return (
    <Card
      title="Student Progress Reports"
      subtitle="Teacher Reporting Module preview"
    >
      <div className="dq-stack">
        {reports.map((report) => (
          <div key={report.reportID} className="dq-report-row">
            <div>
              <strong>{report.studentName}</strong>
              <p>{report.summary}</p>
              <small>Report Date: {report.reportDate}</small>
            </div>
            <StatusBadge label={`${report.totalPoints} pts`} tone="info" />
          </div>
        ))}
      </div>
    </Card>
  );
}
