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
    role: 'student',
  logoutError: null as { message: string } | null,
}));

vi.mock('../src/lib/supabase', () => ({
  supabase: {
    auth: {
            signInWithPassword: async () => ({ data: { user: { id: 'me' } }, error: fake.loginError }),
            signOut: async () => ({ error: fake.logoutError }),
      signUp: async () => {
        fake.signUpCalls += 1;
        return { data: { session: {} }, error: null };
      },
    },

        rpc: async (name: string, args: { p_student: string; p_name?: string }) => {
      const row = fake.rows.find(
        (item) => item.id === args.p_student && item.teacher_id === 'me',
      );
      if (!row) return { error: { message: 'Not in your class' } };
      if (name === 'rename_student') row.profiles.full_name = args.p_name ?? '';
      if (name === 'remove_from_class') row.teacher_id = null;
      return { error: null };
    },

    from: () => {
      const filters: [string, unknown][] = [];
      let changes: Record<string, unknown> | null = null;
      const query = {
        select: () => query,
                maybeSingle: async () => ({
          data: { id: 'me', username: 'user', full_name: 'User', role: fake.role },
          error: null,
        }),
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

test('a teacher can edit a name and remove a student', async () => {
  fake.rows[0].teacher_id = 'me';
  openTeacherPage('teacher');

  fireEvent.click(await screen.findByRole('button', { name: 'Edit name' }));
  fireEvent.change(screen.getByLabelText('Student name'), {
    target: { value: 'New Name' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('The name was changed to New Name.')).toBeTruthy();
  expect(fake.rows[0].profiles.full_name).toBe('New Name');

  fireEvent.click(await screen.findByRole('button', { name: 'Remove' }));
  expect(await screen.findByText('New Name was removed from your class.')).toBeTruthy();
  expect(fake.rows[0].teacher_id).toBeNull();
});

test('a failed name change or removal gives a clear message', async () => {
  const { removeFromClass, renameStudent } = await import(
    '../src/features/user-management/studentAccountService'
  );
  fake.rows[0].teacher_id = 'another-teacher';
  await expect(renameStudent('s3', 'Hack')).rejects.toThrow('Could not change the name.');
  await expect(removeFromClass('s3')).rejects.toThrow('Could not remove this student.');
});

test('usability: a failed log out shows a message', async () => {
  const { Layout } = await import('../src/components');
  fake.logoutError = { message: 'offline' };
  render(
    <AuthContext.Provider value={{ user: makeUser('teacher'), loading: false, error: null }}>
      <MemoryRouter>
        <Layout><p>Page</p></Layout>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
  expect(await screen.findByText(/Could not log out/)).toBeTruthy();
});

test('security: the teacher login does not let a student in', async () => {
  fake.logoutError = null;
  fake.role = 'student';
  await expect(login('student3', 'secret123', 'teacher')).rejects.toThrow(
    'This is not a teacher account.',
  );
  await expect(login('student3', 'secret123', 'student')).resolves.toBeUndefined();
});

test('usability: the teacher login has no sign-up button', async () => {
  const { LoginPage } = await import('../src/features/authentication');
  render(
    <AuthContext.Provider value={{ user: null, loading: false, error: null }}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  expect(screen.getByText('New student? Make an account')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: "I'm a teacher" }));
  expect(screen.getByText('Teacher login')).toBeTruthy();
  expect(screen.queryByText('New student? Make an account')).toBeNull();
});