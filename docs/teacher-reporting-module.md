# Teacher Reporting module

Maps to the Assignment 1 report: classes `Teacher` and `Report` (Section 2.1), the Teacher Reporting Module (Section 2.2), and the use cases View Dashboard, Monitor Student Performance, View Learning Progress, and Generate Report (Section 6.3).

## What it does

| Use case | Who | Where |
|---|---|---|
| View Dashboard & Class Insights | Teacher | `features/teacher-dashboard/TeacherDashboardPage.tsx`, `ClassInsightsCard.tsx` |
| Monitor Student Performance (search, filter, sort) | Teacher | `features/teacher-dashboard/StudentPerformanceList.tsx` |
| View Learning Progress (missions, badges, activities) | Teacher | `features/teacher-dashboard/StudentProgressPanel.tsx` |
| Generate, Annotate, Print, Download & Delete Reports | Teacher | `features/teacher-dashboard/ReportPreview.tsx`, `teacherService.ts` |
| Export Class Summary (CSV) | Teacher | `features/teacher-dashboard/reportSummary.ts` |

Only students assigned to the signed-in teacher appear in the class monitoring list (unassigned students are linked to Manage Students). Reports store a snapshot of completed tasks, completed missions, earned badges, total points, and optional teacher observation notes inside `reports.data`.

## How it fits together

| Layer | File | Job |
|---|---|---|
| Screen & UI | `TeacherDashboardPage.tsx`, `ClassInsightsCard.tsx`, `StudentPerformanceList.tsx`, `StudentProgressPanel.tsx`, `ReportPreview.tsx`, `teacherDashboard.css` | Displays KPI stat tiles, mission completion bars, support highlights, searchable/sortable student rows, badges & progress panel, and printable/downloadable reports |
| Reporting Service | `teacherService.ts`, `reportSummary.ts` | Aggregates `Student`, `Progress`, `student_rewards`, and `Report` records, computes class insights, builds evaluation summaries, and formats printable text and safe CSV exports |
| Repository | `teacherReportingRepository.ts` | Defines `TeacherReportingRepository` interface and Supabase implementation for `students`, `progress`, `activity_completions`, `student_rewards`, and `reports` |

## Quality attributes and evidence

| Attribute | Design decision | Evidence | Show it in the demo |
|---|---|---|---|
| Maintainability (Modularity & Separation of Concerns) | Three-layer separation: UI components call only `teacherService.ts`, `createTeacherReportingService` depends only on the `TeacherReportingRepository` interface, and all Supabase queries stay inside `teacherReportingRepository.ts` | Test: "service works with an injected repository" in `tests/teacherReporting.spec.tsx` runs `viewDashboard`, `generateReport`, and `deleteReport` with an in-memory repository without touching Supabase | Open `teacherReportingRepository.ts`, `teacherService.ts`, and `TeacherDashboardPage.tsx`, and run `npx vitest run tests/teacherReporting.spec.tsx` |

Run all Teacher Reporting tests with:

```bash
node --test tests/reportSummary.test.ts && npx vitest run tests/teacherReporting.spec.tsx
```

## Difference from the report

The Assignment 1 report shows a separate application server hosting the `Teacher-reporting` and `Repositories` packages. In this prototype, Supabase provides the REST API and Postgres RLS enforcement (`is_teacher_of`, `student_rewards: teacher reads`, `reports: teacher create/read/delete`), while the repository and service layers are cleanly separated in TypeScript.
