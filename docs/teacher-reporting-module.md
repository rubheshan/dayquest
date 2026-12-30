# Teacher Reporting module

Maps to the Assignment 1 report: classes `Teacher` and `Report` (Section 2.1), the Teacher Reporting Module (Section 2.2), and the use cases View Dashboard, Monitor Student Performance, View Learning Progress, and Generate Report (Section 6.3).

## What it does

| Use case | Who | Where |
|---|---|---|
| View Dashboard | Teacher | `features/teacher-dashboard/TeacherDashboardPage.tsx` |
| Monitor Student Performance | Teacher | `features/teacher-dashboard/StudentPerformanceList.tsx` |
| View Learning Progress | Teacher | `features/teacher-dashboard/StudentProgressPanel.tsx` |
| Generate & Delete Report | Teacher | `features/teacher-dashboard/ReportPreview.tsx`, `teacherService.ts` |
| Export Class Summary (CSV) | Teacher | `features/teacher-dashboard/reportSummary.ts` |

The dashboard is a class chart: one row for each student and one column for each mission. A medal means finished, a number such as 2/4 shows the steps so far, and a dot means not started. Choosing a student opens their page beside the chart, where the report is made.

Only students assigned to the signed-in teacher appear in the chart (unassigned students are linked to Manage Students). Reports store a snapshot of completed tasks, completed missions, and total points in `reports.data` so saved evaluations stay accurate over time.

## How it fits together

| Layer | File | Job |
|---|---|---|
| Screen & UI | `TeacherDashboardPage.tsx`, `StudentPerformanceList.tsx`, `StudentProgressPanel.tsx`, `ReportPreview.tsx` | Displays the searchable class chart, one student's missions and steps, and saved reports |
| Chart rules | `classChart.ts` | Decides the chart's columns and the words for each student's progress. No screen or network code |
| Reporting Service | `teacherService.ts`, `reportSummary.ts` | Aggregates `Student`, `Progress`, and `Report` records, builds evaluation summaries, and formats safe CSV exports |
| Repository | `teacherReportingRepository.ts` | Defines `TeacherReportingRepository` interface and Supabase implementation for `students`, `progress`, `activity_completions`, and `reports` |

## Quality attributes and evidence

| Attribute | Design decision | Evidence | Show it in the demo |
|---|---|---|---|
| Maintainability (Modularity & Separation of Concerns) | Three-layer separation: UI components call only `teacherService.ts`, `createTeacherReportingService` depends only on the `TeacherReportingRepository` interface, and all Supabase queries stay inside `teacherReportingRepository.ts` | Test: "service works with an injected repository" in `tests/teacherReporting.spec.tsx` runs `viewDashboard`, `generateReport`, and `deleteReport` with an in-memory repository without touching Supabase | Open `teacherReportingRepository.ts`, `teacherService.ts`, and `TeacherDashboardPage.tsx`, and run `npx vitest run tests/teacherReporting.spec.tsx` |

Run all Teacher Reporting tests with:

```bash
node --test tests/reportSummary.test.ts && npx vitest run tests/teacherReporting.spec.tsx
```

## Difference from the report

The Assignment 1 report shows a separate application server hosting the `Teacher-reporting` and `Repositories` packages. In this prototype, Supabase provides the REST API and Postgres RLS enforcement (`is_teacher_of`, `reports: teacher create/read/delete`), while the repository and service layers are cleanly separated in TypeScript.
