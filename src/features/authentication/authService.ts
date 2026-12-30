import { supabase } from '../../lib/supabase';
import { readStorage, removeStorage, writeStorage } from '../../lib/storage';
import type { UserRole } from '../../types';

export interface SessionUser {
  authID: string;
  userID: string;
  username: string;
  fullName: string;
  role: UserRole;
  teacherID: string | null;
  studentID: string | null;
}

export interface SignUpResult {
  needsConfirmation: boolean;
}

const CACHE_KEY = 'session_user';

// Children type a short username; Supabase Auth needs an email address.
export const toEmail = (username: string) => {
  const name = username.trim().toLowerCase();
  return name.includes('@') ? name : `${name}@dayquest.example`;
};

/** Turns technical errors into words that children and teachers understand. */
function friendlyMessage(error: { code?: string; name?: string }): string {
  if (error.name === 'AuthRetryableFetchError') {
    return 'Cannot connect. Please check the internet and try again.';
  }
  switch (error.code) {
    case 'invalid_credentials':
      return 'Wrong username or password. Please try again.';
    case 'user_already_exists':
    case 'email_exists':
      return 'That username is taken. Please choose another one.';
    case 'weak_password':
      return 'Please choose a stronger password.';
    case 'over_request_rate_limit':
      return 'Too many tries. Please wait a moment and try again.';
    default:
      return 'Something went wrong. Please ask your teacher for help.';
  }
}

export async function login(
  username: string,
  password: string,
  expectedRole?: UserRole,
): Promise<void> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: toEmail(username),
    password,
  });
  if (error) throw new Error(friendlyMessage(error));
  if (!expectedRole) return;

  // The role is read from the database, so choosing a page never changes it.
  const user = await loadUser(data.user.id).catch(() => null);
  if (user && user.role !== expectedRole) {
    await logout();
    throw new Error(
      expectedRole === 'teacher'
        ? 'This is not a teacher account. Please use the student login.'
        : 'This is a teacher account. Please use the teacher login.',
    );
  }
}

export async function signUp(
  username: string,
  fullName: string,
  password: string,
): Promise<SignUpResult> {
  const cleanUsername = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
    throw new Error('Use 3 to 20 letters or numbers for your username, with no spaces.');
  }

  const { data, error } = await supabase.auth.signUp({
    email: toEmail(cleanUsername),
    password,
    options: {
      data: {
        username: cleanUsername,
        full_name: fullName.trim() || cleanUsername,
      },
    },
  });
  if (error) throw new Error(friendlyMessage(error));
  return { needsConfirmation: !data.session };
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw new Error(error.message);
  removeStorage(CACHE_KEY);
}

/** The role comes from public.profiles in the database, never from client input. */
export async function loadUser(authID: string): Promise<SessionUser | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, role')
    .eq('id', authID)
    .maybeSingle();

  if (error) {
    const cached = readStorage<SessionUser | null>(CACHE_KEY, null);
    if (cached?.authID === authID) return cached;
    throw new Error(error.message);
  }
  if (!data) return null;

  const role = data.role as UserRole;
  const user: SessionUser = {
    authID,
    userID: data.id as string,
    username: data.username as string,
    fullName: (data.full_name as string) || (data.username as string),
    role,
    teacherID: role === 'teacher' ? (data.id as string) : null,
    studentID: role === 'student' ? (data.id as string) : null,
  };
  writeStorage(CACHE_KEY, user);
  return user;
}
