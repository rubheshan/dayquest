import { useState } from 'react';
import { Button, Card, StatusBadge } from '../../components';
import type { Report } from '../../types';
import { formatReportText } from './reportSummary';

interface ReportPreviewProps {
  reports: Report[];
  deletingReportId: number | null;
  onDeleteReport?: (reportID: number) => void;
}

function downloadReportText(report: Report) {
  const text = formatReportText(report);
  const url = URL.createObjectURL(
    new Blob([text], { type: 'text/plain;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `dayquest-report-${report.reportID}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

export function ReportPreview({
  reports,
  deletingReportId,
  onDeleteReport,
}: ReportPreviewProps) {
  const [studentFilter, setStudentFilter] = useState('all');

  const studentNames = [...new Set(reports.map((r) => r.studentName))];
  const visibleReports =
    studentFilter === 'all'
      ? reports
      : reports.filter((report) => report.studentName === studentFilter);

  return (
    <Card
      title="Generated Reports"
      subtitle="Saved evaluations ready to review, download, or print for parents and PPDK records"
    >
      {reports.length > 0 && (
        <div className="dq-row dq-row--between">
          <label className="dq-field">
            Filter reports by student
            <select
              className="dq-tr-select"
              value={studentFilter}
              onChange={(event) => setStudentFilter(event.target.value)}
            >
              <option value="all">All students ({reports.length})</option>
              {studentNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <Button
            variant="outline"
            onClick={() => {
              if (typeof window !== 'undefined' && window.print) {
                window.print();
              }
            }}
          >
            Print Reports
          </Button>
        </div>
      )}

      {reports.length === 0 ? (
        <p className="dq-empty">
          No reports generated yet. Use "Generate Report" for a student above.
        </p>
      ) : visibleReports.length === 0 ? (
        <p className="dq-empty">No reports found for this student.</p>
      ) : (
        <div className="dq-stack">
          {visibleReports.map((report) => {
            const isDeleting = deletingReportId === report.reportID;

            return (
              <article key={report.reportID} className="dq-tr-report-card">
                <div className="dq-tr-report-head">
                  <div>
                    <strong>{report.studentName}</strong>
                    <p className="dq-muted">
                      Report #{report.reportID} • Date: {report.reportDate}
                    </p>
                  </div>

                  <div className="dq-row">
                    <StatusBadge
                      label={`${report.completedTasksCount} tasks`}
                      tone="neutral"
                    />
                    <StatusBadge
                      label={`${report.totalPoints} pts`}
                      tone="success"
                    />
                  </div>
                </div>

                <p>{report.summary}</p>

                <div className="dq-tr-report-actions">
                  <Button
                    variant="outline"
                    onClick={() => downloadReportText(report)}
                  >
                    Download (.txt)
                  </Button>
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
              </article>
            );
          })}
        </div>
      )}
    </Card>
  );
}
