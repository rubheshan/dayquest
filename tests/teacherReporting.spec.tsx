import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type {
  ActivityCompletionRecord,
  CreateReportInput,
  ReportRecord,
  StudentBadgeRecord,
  TeacherReportingRepository,
} from '../src/features/teacher-dashboard/teacherReportingRepository';
import type { MissionProgress, Student } from '../src/types';

// In-memory repository double used to test Teacher Reporting without a live DB.
const state = vi.hoisted(() => ({
  students: [] as Student[],
  missions: [] as MissionProgress[],
  completions: [] as ActivityCompletionRecord[],
  badges: [] as StudentBadgeRecord[],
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
    async getStudentBadges(studentID?: string) {
      return state.badges
        .filter((b) => !studentID || b.studentID === studentID)
        .map((b) => ({ ...b }));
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

vi.mock(
  '../src/features/teacher-dashboard/teacherReportingRepository',
  async (importOriginal) => {
    const actual = await importOriginal<
      typeof import('../src/features/teacher-dashboard/teacherReportingRepository')
    >();
    return {
      ...actual,
      supabaseTeacherReportingRepository: makeFakeRepository(),
    };
  },
);

// The chart's columns. The mission service has its own tests.
vi.mock('../src/features/missions/missionService', async () => {
  const { MISSIONS } = await import('../src/data');
  return {
    viewMissions: async () =>
      MISSIONS.map((mission, index) => ({
        ...mission,
        missionID: index + 1,
        isBuiltIn: false,
      })),
  };
});

const { AuthContext } = await import(
  '../src/features/authentication/authContext'
);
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
  state.badges = [
    {
      studentID: 's1',
      badge: 'Sparkle Smile',
      points: 15,
      earnedAt: '2026-12-20T10:00:00Z',
    },
  ];
  state.reports = [
    {
      reportID: 1,
      teacherID: 't1',
      studentID: 's1',
      reportDate: '2026-12-19',
      summary: 'Aiman (beginner) has completed 2 task(s) and earned 35 point(s).',
      data: {
        completedTasksCount: 2,
        completedMissionsCount: 1,
        earnedBadgesCount: 1,
        totalPoints: 35,
      },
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
  expect(dashboard.badgesByStudent['s1']).toHaveLength(1);
  expect(dashboard.students[0].progress?.totalPoints).toBe(35);

  const created = await service.generateReport(dashboard.students[0], 't1', {
    teacherNote: 'Great focus today',
    earnedBadgesCount: 1,
  });
  expect(created.reportID).toBe(100);
  expect(created.summary).toContain('Teacher note: Great focus today');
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

test('teacher sees class students, insights, and unassigned notice', async () => {
  openDashboard('teacher');

  expect(await screen.findByText('Class Insights')).toBeTruthy();
  expect(screen.getAllByText('Aiman').length).toBeGreaterThanOrEqual(1);
  expect(screen.getAllByText('Mei Ling').length).toBeGreaterThanOrEqual(1);
  expect(screen.queryByText('New Student')).toBeNull();
  expect(screen.getByText(/1 student is waiting for a class/)).toBeTruthy();
  expect(screen.getByText(/Mei Ling has not started yet/)).toBeTruthy();
  expect(screen.getByText(/1\/2 completed \(50%\)/)).toBeTruthy();
});

test('class chart shows how far each student is in every mission', async () => {
  state.missions.push({
    progressID: 2,
    studentID: 's1',
    missionID: 2,
    missionTitle: 'Wash Your Hands',
    completedTasksCount: 1,
    totalPoints: 10,
    status: 'in_progress',
    updatedAt: '2026-12-21T10:00:00Z',
  });
  openDashboard('teacher');

  const row = (await screen.findByRole('button', { name: /Aiman/ })).closest(
    'tr',
  )!;
  const cells = within(row)
    .getAllByRole('cell')
    .map((cell) => cell.textContent);
  expect(cells).toHaveLength(6);
  expect(cells[0]).toContain('Finished');
  expect(cells[1]).toContain('1 of 3 steps');
  expect(cells[2]).toContain('Not started');
});

test('teacher can filter and sort students on the class chart', async () => {
  openDashboard('teacher');

  await screen.findByText('Class Insights');

  fireEvent.change(screen.getByLabelText('Sort students'), {
    target: { value: 'support' },
  });
  let names = screen.getAllByRole('rowheader');
  expect(names[0].textContent).toContain('Mei Ling');

  fireEvent.change(screen.getByLabelText('Learning level'), {
    target: { value: 'intermediate' },
  });
  names = screen.getAllByRole('rowheader');
  expect(names).toHaveLength(1);
  expect(names[0].textContent).toContain('Mei Ling');

  fireEvent.change(screen.getByLabelText('Learning level'), {
    target: { value: 'all' },
  });
  fireEvent.change(screen.getByLabelText('Find a student'), {
    target: { value: 'Aiman' },
  });
  names = screen.getAllByRole('rowheader');
  expect(names).toHaveLength(1);
  expect(names[0].textContent).toContain('Aiman');
});

test('teacher can inspect missions, badges, and save a report with a teacher note', async () => {
  openDashboard('teacher');

  await screen.findByText('Class Insights');
  fireEvent.click(screen.getByRole('button', { name: /Mei Ling/ }));
  expect(
    await screen.findByText('Mei Ling has not started a mission yet.'),
  ).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: /Aiman/ }));
  const page = await screen.findByRole('region', { name: 'Aiman' });
  expect(within(page).getByText('Brush Your Teeth')).toBeTruthy();
  expect(within(page).getByText('Sparkle Smile')).toBeTruthy();
  expect(within(page).getByText('Pick up toothbrush')).toBeTruthy();

  const noteInput = within(page).getByLabelText(
    /Teacher observation note \(optional\)/,
  );
  fireEvent.change(noteInput, {
    target: { value: 'Independent on every step.' },
  });
  fireEvent.click(
    within(page).getByRole('button', { name: 'Generate Report' }),
  );

  expect(await screen.findByText('Report generated for Aiman.')).toBeTruthy();
  expect(
    screen.getByText(/Teacher note: Independent on every step\./),
  ).toBeTruthy();
});

test('teacher can generate and delete a report', async () => {
  openDashboard('teacher');

  await screen.findByText('Class Insights');
  fireEvent.click(screen.getByRole('button', { name: 'Generate Report' }));

  expect(await screen.findByText('Report generated for Aiman.')).toBeTruthy();
  expect(screen.getByText(/Report #100/)).toBeTruthy();

  const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
  fireEvent.click(deleteButtons[0]);

  expect(await screen.findByText('Report #100 deleted.')).toBeTruthy();
  expect(screen.queryByText(/Report #100,/)).toBeNull();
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

test('without a connection the chart still lines up with saved progress', async () => {
  const { getChartMissions } = await import(
    '../src/features/teacher-dashboard/classChart'
  );
  const { MISSIONS } = await import('../src/data');
  const service = createTeacherReportingService(makeFakeRepository());
  const { students } = await service.viewDashboard();

  const columns = getChartMissions(MISSIONS, students);
  expect(columns).toHaveLength(MISSIONS.length);
  expect(
    columns.find((mission) => mission.title === 'Brush Your Teeth')?.missionID,
  ).toBe(1);
});
