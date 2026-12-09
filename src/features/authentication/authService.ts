import type { User, UserRole } from '../../types';

/**
 * User Management Module skeleton (Section 2.2 & 4.2).
 * TODO: Connect to Supabase Auth / User-management backend.
 */
export async function login(
  username: string,
  password: string,
  role: UserRole,
): Promise<User | null> {
  void username;
  void password;
  void role;
  return null;
}

export async function logout(): Promise<void> {
  // TODO: Sign out current session
}
