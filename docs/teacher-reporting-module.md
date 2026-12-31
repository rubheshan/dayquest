# Teacher Reporting module

Maps to the Assignment 1 report: classes `Teacher` and `Report` (Section 2.1), the Teacher Reporting Module (Section 2.2), and the use cases View Dashboard, Monitor Student Performance, View Learning Progress, and Generate Report (Section 6.3).

## What it does

| Use case | Who | Where |
|---|---|---|
| View Dashboard & Class Insights | Teacher | `features/teacher-dashboard/TeacherDashboardPage.tsx`, `ClassInsightsCard.tsx` |
| Monitor Student Performance (class sticker chart & search) | Teacher | `features/teacher-dashboard/StudentPerformanceList.tsx`, `classChart.ts` |
| View Learning Progress (missions, badges, finished steps) | Teacher | `features/teacher-dashboard/StudentProgressPanel.tsx` |
| Generate, Annotate, Print, Download & Delete Reports | Teacher | `features/teacher-dashboard/ReportPreview.tsx`, `teacherService.ts` |
| Export Class Summary (CSV) | Teacher | `features/teacher-dashboard/reportSummary.ts` |

The dashboard is a classroom wall with a sticker chart: one row for each student and one column for each mission. A medal means finished, a number such as 2/4 shows the steps so far, and a dot means not started. Choosing a student opens their page beside the chart, where earned badges, mission steps, and optional teacher observation notes can be included in a saved report.

Only students assigned to the signed-in teacher appear in the chart (unassigned students are linked to Manage Students). Reports store a snapshot of completed tasks, completed missions, earned badges, total points, and teacher notes in `reports.data` so saved evaluations stay accurate over time.

## How it fits together

| Layer | File | Job |
|---|---|---|
| Screen & UI | `TeacherDashboardPage.tsx`, `StudentPerformanceList.tsx`, `StudentProgressPanel.tsx`, `ClassInsightsCard.tsx`, `ReportPreview.tsx`, `classChart.ts`, `dashboard.css`, `teacherDashboard.css` | Displays the class sticker chart, class insights, per-student progress & badges sheet, and printable/downloadable reports |
| Reporting Service | `teacherService.ts`, `reportSummary.ts` | Aggregates `Student`, `Progress`, `student_rewards`, and `Report` records in parallel, computes class insights, builds evaluation summaries, and formats printable text and safe CSV exports |
| Repository | `teacherReportingRepository.ts` | Defines `TeacherReportingRepository` interface and Supabase implementation for `students`, `progress`, `activity_completions`, `student_rewards`, and `reports` |

## Quality attributes and evidence

| Attribute | Design decision | Evidence | Show it in the demo |
|---|---|---|---|
| Maintainability (Modularity & Separation of Concerns) | Three-layer separation: UI components call only `teacherService.ts`, `createTeacherReportingService` depends only on the `TeacherReportingRepository` interface, and all Supabase queries stay inside `teacherReportingRepository.ts` | Test: "service works with an injected repository" in `tests/teacherReporting.spec.tsx` runs `viewDashboard`, `generateReport`, and `deleteReport` with an in-memory repository without touching Supabase | Open `teacherReportingRepository.ts`, `teacherService.ts`, and `TeacherDashboardPage.tsx`, and run `npx vitest run tests/teacherReporting.spec.tsx` |
| Performance | Parallel data fetching (`Promise.all`) for students, mission progress, activity completions, badges, and reports; `Map`-based O(1) aggregation in `teacherService.ts`; instant client-side search, level filtering, sorting, and class insights without extra database queries | Test: "teacher can filter and sort students on the class chart" in `tests/teacherReporting.spec.tsx` filters and reorders rows instantly without additional repository calls | Search, filter by learning level, and sort students on `/teacher` and observe instant updates |

Run all Teacher Reporting tests with:

```bash
node --test tests/reportSummary.test.ts && npx vitest run tests/teacherReporting.spec.tsx
```

## Difference from the report

The Assignment 1 report shows a separate application server hosting the `Teacher-reporting` and `Repositories` packages. In this prototype, Supabase provides the REST API and Postgres RLS enforcement (`is_teacher_of`, `student_rewards: teacher reads`, `reports: teacher create/read/delete`), while the repository and service layers are cleanly separated in TypeScript.
