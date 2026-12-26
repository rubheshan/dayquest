import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type {
  ActivityCompletionRecord,
  CreateReportInput,
  ReportRecord,
  TeacherReportingRepository,
} from '../src/features/teacher-dashboard/teacherReportingRepository';
import type { MissionProgress, Student } from '../src/types';

// In-memory repository double used to test Teacher Reporting without a live DB.
const state = vi.hoisted(() => ({
  students: [] as Student[],
  missions: [] as MissionProgress[],
  completions: [] as ActivityCompletionRecord[],
  reports: [] as ReportRecord[],
  nextReportId: 100,
  failDashboard: false,
}));

function makeFakeRepository(): TeacherReportingRepository {
  return {
    async getStudents() {
      if (state.failDashboard) throw new Error('Database unavailable');
      return state.students.map((s) => ({ ...s }));
    },
    async getAllMissionProgress() {
      return state.missions.map((m) => ({ ...m }));
    },
    async getActivityCompletions(studentID?: string) {
      return state.completions
        .filter((c) => !studentID || c.studentID === studentID)
        .map((c) => ({ ...c }));
    },
    async getMissionProgressByStudentId(studentID: string) {
      return state.missions
        .filter((m) => m.studentID === studentID)
        .map((m) => ({ ...m }));
    },
    async getReports() {
      return state.reports.map((r) => ({ ...r }));
    },
    async createReport(input: CreateReportInput) {
      const created: ReportRecord = {
        reportID: state.nextReportId++,
        teacherID: input.teacherID,
        studentID: input.studentID,
        reportDate: input.reportDate,
        summary: input.summary,
        data: { ...input.data },
      };
      state.reports = [created, ...state.reports];
      return created;
    },
    async deleteReport(reportID: number) {
      state.reports = state.reports.filter((r) => r.reportID !== reportID);
    },
  };
}

vi.mock('../src/features/teacher-dashboard/teacherReportingRepository', async (importOriginal) => {
  const actual = await importOriginal<
    typeof import('../src/features/teacher-dashboard/teacherReportingRepository')
  >();
  return {
    ...actual,
    supabaseTeacherReportingRepository: makeFakeRepository(),
  };
});

const { AuthContext } = await import('../src/features/authentication/authContext');
const { RequireRole } = await import('../src/features/authentication');
const { TeacherDashboardPage, createTeacherReportingService } = await import(
  '../src/features/teacher-dashboard'
);

function makeUser(role: 'student' | 'teacher') {
  return {
    authID: 't1',
    userID: 't1',
    username: role === 'teacher' ? 'teacher1' : 'student1',
    fullName: role === 'teacher' ? 'Teacher One' : 'Student One',
    role,
    teacherID: role === 'teacher' ? 't1' : null,
    studentID: role === 'student' ? 's1' : null,
  };
}

function openDashboard(role: 'student' | 'teacher' | null) {
  const user = role ? makeUser(role) : null;
  render(
    <AuthContext.Provider value={{ user, loading: false, error: null }}>
      <MemoryRouter initialEntries={['/teacher']}>
        <Routes>
          <Route
            path="/teacher"
            element={
              <RequireRole role="teacher">
                <TeacherDashboardPage />
              </RequireRole>
            }
          />
          <Route path="/teacher/students" element={<p>Manage Students page</p>} />
          <Route path="/missions" element={<p>Missions page</p>} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => {
  state.failDashboard = false;
  state.nextReportId = 100;
  state.students = [
    {
      userID: 's1',
      studentID: 's1',
      username: 'aiman',
      fullName: 'Aiman',
      role: 'student',
      name: 'Aiman',
      learningLevel: 'beginner',
      teacherID: 't1',
    },
    {
      userID: 's2',
      studentID: 's2',
      username: 'meiling',
      fullName: 'Mei Ling',
      role: 'student',
      name: 'Mei Ling',
      learningLevel: 'intermediate',
      teacherID: 't1',
    },
    {
      userID: 's3',
      studentID: 's3',
      username: 'unassigned1',
      fullName: 'New Student',
      role: 'student',
      name: 'New Student',
      learningLevel: 'beginner',
      teacherID: null,
    },
  ];
  state.missions = [
    {
      progressID: 1,
      studentID: 's1',
      missionID: 1,
      missionTitle: 'Brush Your Teeth',
      completedTasksCount: 3,
      totalPoints: 35,
      status: 'completed',
      updatedAt: '2026-12-20T10:00:00Z',
    },
  ];
  state.completions = [
    {
      studentID: 's1',
      taskName: 'Pick up toothbrush',
      completedAt: '2026-12-20T09:55:00Z',
    },
    {
      studentID: 's1',
      taskName: 'Brush gently in circles',
      completedAt: '2026-12-20T09:58:00Z',
    },
  ];
  state.reports = [
    {
      reportID: 1,
      teacherID: 't1',
      studentID: 's1',
      reportDate: '2026-12-19',
      summary: 'Aiman (beginner) has completed 2 task(s) and earned 35 point(s).',
      data: { completedTasksCount: 2, completedMissionsCount: 1, totalPoints: 35 },
    },
  ];
});

afterEach(() => {
  cleanup();
});

test('service works with an injected repository (Maintainability / Modularity)', async () => {
  const service = createTeacherReportingService(makeFakeRepository());
  const dashboard = await service.viewDashboard();

  expect(dashboard.students).toHaveLength(3);
  expect(dashboard.reports).toHaveLength(1);
  expect(dashboard.students[0].progress?.totalPoints).toBe(35);

  const created = await service.generateReport(dashboard.students[0], 't1');
  expect(created.reportID).toBe(100);
  expect(created.completedTasksCount).toBe(2);
  expect(created.totalPoints).toBe(35);

  await service.deleteReport(created.reportID);
  const afterDelete = await service.viewDashboard();
  expect(afterDelete.reports).toHaveLength(1);
});

test('service rejects generating a report for an unassigned student', async () => {
  const service = createTeacherReportingService(makeFakeRepository());
  const dashboard = await service.viewDashboard();
  const unassigned = dashboard.students.find((s) => s.studentID === 's3')!;

  await expect(service.generateReport(unassigned, 't1')).rejects.toThrow(
    /Add this student to your class/,
  );
});

test('teacher sees class students, metrics, and unassigned notice', async () => {
  openDashboard('teacher');

  expect(await screen.findByText('Mei Ling')).toBeTruthy();
  expect(screen.getAllByText('Aiman').length).toBeGreaterThanOrEqual(1);
  expect(screen.queryByText('New Student')).toBeNull();
  expect(screen.getByText(/1 unassigned student\(s\)/)).toBeTruthy();
});

test('teacher can filter students by name', async () => {
  openDashboard('teacher');

  await screen.findByText('Mei Ling');
  fireEvent.change(screen.getByLabelText('Find a student'), {
    target: { value: 'Mei' },
  });

  expect(screen.getByText('Mei Ling')).toBeTruthy();
  const listItems = screen.getAllByRole('listitem');
  expect(listItems).toHaveLength(1);
  expect(listItems[0].textContent).toContain('Mei Ling');
});

test('teacher can view a student learning progress including missions and tasks', async () => {
  openDashboard('teacher');

  await screen.findByText('Mei Ling');
  const viewButtons = screen.getAllByRole('button', { name: 'View Progress' });
  fireEvent.click(viewButtons[0]);

  expect(await screen.findByText('Brush Your Teeth')).toBeTruthy();
  expect(screen.getByText('Pick up toothbrush')).toBeTruthy();
  expect(screen.getByText('Brush gently in circles')).toBeTruthy();
});

test('teacher can generate and delete a report', async () => {
  openDashboard('teacher');

  await screen.findByText('Mei Ling');
  const generateButtons = screen.getAllByRole('button', {
    name: 'Generate Report',
  });
  fireEvent.click(generateButtons[0]);

  expect(await screen.findByText('Report generated for Aiman.')).toBeTruthy();
  expect(screen.getByText(/Report #100/)).toBeTruthy();

  const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
  fireEvent.click(deleteButtons[0]);

  expect(await screen.findByText('Report #100 deleted.')).toBeTruthy();
  expect(screen.queryByText(/Report #100 •/)).toBeNull();
});

test('dashboard shows an error alert if loading fails', async () => {
  state.failDashboard = true;
  openDashboard('teacher');

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('Database unavailable');
});

test('a student is sent away from the Teacher Dashboard', () => {
  openDashboard('student');
  expect(screen.getByText('Missions page')).toBeTruthy();
});
