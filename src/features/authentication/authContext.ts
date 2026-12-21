import { createContext, useContext } from 'react';
import type { SessionUser } from './authService';

export interface AuthState {
  user: SessionUser | null;
  loading: boolean;
  error: string | null;
}

export const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  error: null,
});

export const useAuth = () => useContext(AuthContext);
