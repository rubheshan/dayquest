import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

interface Row {
  id: string;
  learning_level: string;
  teacher_id: string | null;
  profiles: { username: string; full_name: string };
}

// A small fake database, so the real one is never used.
const fake = vi.hoisted(() => ({
  rows: [] as Row[],
  loginError: null as { code: string } | null,
  signUpCalls: 0,
}));

vi.mock('../src/lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: async () => ({ error: fake.loginError }),
      signUp: async () => {
        fake.signUpCalls += 1;
        return { data: { session: {} }, error: null };
      },
    },
    from: () => {
      const filters: [string, unknown][] = [];
      let changes: Record<string, unknown> | null = null;
      const query = {
        select: () => query,
        update: (values: Record<string, unknown>) => {
          changes = values;
          return query;
        },
        eq: (column: string, value: unknown) => {
          filters.push([column, value]);
          return query;
        },
        is: (column: string, value: unknown) => {
          filters.push([column, value]);
          return query;
        },
        then: (resolve: (result: unknown) => void) => {
          const found = fake.rows.filter((row) =>
            filters.every(([column, value]) => row[column as keyof Row] === value),
          );
          if (changes) found.forEach((row) => Object.assign(row, changes));
          resolve({ data: found.map((row) => ({ ...row })), error: null });
        },
      };
      return query;
    },
  },
}));

const { AuthContext } = await import('../src/features/authentication/authContext');
const { RequireRole, login, signUp } = await import('../src/features/authentication');
const { ManageStudentsPage } = await import(
  '../src/features/user-management/ManageStudentsPage'
);
const { addToClass } = await import(
  '../src/features/user-management/studentAccountService'
);

function makeUser(role: 'student' | 'teacher') {
  return {
    authID: 'me',
    userID: 'me',
    username: role,
    fullName: role,
    role,
    teacherID: role === 'teacher' ? 'me' : null,
    studentID: role === 'student' ? 'me' : null,
  };
}

function openTeacherPage(role: 'student' | 'teacher' | null) {
  const user = role ? makeUser(role) : null;
  render(
    <AuthContext.Provider value={{ user, loading: false, error: null }}>
      <MemoryRouter initialEntries={['/teacher/students']}>
        <Routes>
          <Route
            path="/teacher/students"
            element={<RequireRole role="teacher"><ManageStudentsPage /></RequireRole>}
          />
          <Route path="/missions" element={<p>Missions page</p>} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => {
  fake.loginError = null;
  fake.signUpCalls = 0;
  fake.rows = [
    {
      id: 's3',
      learning_level: 'beginner',
      teacher_id: null,
      profiles: { username: 'student3', full_name: 'Student Three' },
    },
  ];
});

afterEach(cleanup);

test('security: a student is sent away from Manage Students', () => {
  openTeacherPage('student');
  expect(screen.getByText('Missions page')).toBeTruthy();
  expect(screen.queryByText('Manage Students')).toBeNull();
});

test('security: a signed-out visitor is sent to login', () => {
  openTeacherPage(null);
  expect(screen.getByText('Login page')).toBeTruthy();
});

test('a teacher can add a student and change their level', async () => {
  openTeacherPage('teacher');
  fireEvent.click(await screen.findByRole('button', { name: 'Add to my class' }));
  expect(await screen.findByText('Student Three was added to your class.')).toBeTruthy();

  fireEvent.change(screen.getByLabelText(/Learning level/), {
    target: { value: 'intermediate' },
  });
  expect(await screen.findByText('Student Three is now intermediate.')).toBeTruthy();
  expect(fake.rows[0].teacher_id).toBe('me');
  expect(fake.rows[0].learning_level).toBe('intermediate');
});

test('security: a student who already has a teacher cannot be taken', async () => {
  fake.rows[0].teacher_id = 'another-teacher';
  await expect(addToClass('s3', 'me')).rejects.toThrow('Could not add this student.');
  expect(fake.rows[0].teacher_id).toBe('another-teacher');
});

test('usability: a wrong password gives a simple message', async () => {
  fake.loginError = { code: 'invalid_credentials' };
  await expect(login('student3', 'wrong')).rejects.toThrow(
    'Wrong username or password. Please try again.',
  );
});

test('usability: a username with spaces is stopped before it is sent', async () => {
  await expect(signUp('my name', 'My Name', 'secret123')).rejects.toThrow('no spaces');
  expect(fake.signUpCalls).toBe(0);
});