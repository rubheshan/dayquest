import { Icon } from '../../components';
import type { Report } from '../../types';
import { countText, formatDay } from './classChart';

interface ReportPreviewProps {
  reports: Report[];
  deletingReportId: number | null;
  onDeleteReport: (reportID: number) => void;
}

export function ReportPreview({ reports, deletingReportId, onDeleteReport }: ReportPreviewProps) {
  return (
    <section className="reports" aria-labelledby="reports-title">
      <h2 id="reports-title">Saved reports</h2>
      {reports.length === 0 ? (
        <p>No reports yet. Choose a student and generate one.</p>
      ) : (
        <ul>
          {reports.map((report) => {
            const isDeleting = deletingReportId === report.reportID;
            return (
              <li key={report.reportID}>
                <details>
                  <summary>
                    <Icon name="arrow" />
                    <strong>{report.studentName}</strong>
                    <span>{formatDay(report.reportDate)}</span>
                    <span>
                      {countText(report.completedTasksCount, 'step')},{' '}
                      {countText(report.totalPoints, 'point')}
                    </span>
                  </summary>
                  <p>{report.summary}</p>
                  <p className="reports-foot">
                    <span>Report #{report.reportID}</span>
                    <button
                      type="button"
                      className="dq-textlink"
                      disabled={isDeleting}
                      onClick={() => onDeleteReport(report.reportID)}
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                  </p>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
