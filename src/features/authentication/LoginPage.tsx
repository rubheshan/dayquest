import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { DayScene } from '../../components';
import { useAuth } from './authContext';
import { login, logout, signUp } from './authService';

export function LoginPage() {
  const { user, error: profileError } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) {
    const defaultTarget = user.role === 'teacher' ? '/teacher' : '/missions';
    const target = from && from !== '/login' ? from : defaultTarget;
    return <Navigate to={target} replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      if (mode === 'login') {
        await login(username, password);
      } else {
        const result = await signUp(username, fullName, password);
        if (result.needsConfirmation) {
          setNotice(
            'Account created! Check your email to confirm before logging in.',
          );
          setMode('login');
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === 'login'
            ? 'Unable to log in.'
            : 'Unable to sign up.',
      );
    } finally {
      setBusy(false);
    }
  }

  const isLogin = mode === 'login';

  function switchMode() {
    setMode(isLogin ? 'signup' : 'login');
    setError(null);
    setNotice(null);
  }

  return (
    <div className="dq-full dq-enter" data-light="morning">
      <DayScene light="morning" picture="👋" />

      <div className="dq-enter__words">
        <h1>Turn daily life into a learning adventure</h1>

        <form onSubmit={(e) => void handleSubmit(e)}>
          <label className="dq-field">
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              required
            />
          </label>

          {!isLogin && (
            <label className="dq-field">
              Your name
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            </label>
          )}

          <label className="dq-field">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              minLength={6}
              required
            />
          </label>

          {notice && (
            <div className="dq-feedback" role="status">
              {notice}
            </div>
          )}

          {(error ?? profileError) && (
            <div className="dq-error" role="alert">
              {error ?? profileError}
            </div>
          )}

          <button type="submit" className="dq-go" disabled={busy}>
            {busy ? 'One moment…' : isLogin ? 'Log in' : 'Make my account'}
          </button>
        </form>

        <button type="button" className="dq-textlink" onClick={switchMode}>
          {isLogin ? 'New student? Make an account' : 'I already have an account'}
        </button>

        {profileError && (
          <button type="button" className="dq-textlink" onClick={() => void logout()}>
            Log out
          </button>
        )}
      </div>
    </div>
  );
}
