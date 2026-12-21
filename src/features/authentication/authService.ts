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

export async function login(username: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email: toEmail(username),
    password,
  });
  if (error) throw new Error(error.message);
}

export async function signUp(
  username: string,
  fullName: string,
  password: string,
): Promise<SignUpResult> {
  const cleanUsername = username.trim().toLowerCase();
  const { data, error } = await supabase.auth.signUp({
    email: toEmail(cleanUsername),
    password,
    options: {
      data: {
        username: cleanUsername.split('@')[0],
        full_name: fullName.trim() || cleanUsername.split('@')[0],
      },
    },
  });
  if (error) throw new Error(error.message);
  return { needsConfirmation: !data.session };
}

export async function logout(): Promise<void> {
  removeStorage(CACHE_KEY);
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw new Error(error.message);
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
