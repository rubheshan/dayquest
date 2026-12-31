import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Button, DayScene } from '../../components';
import type { UserRole } from '../../types';
import { useAuth } from './authContext';
import { login, logout, signUp } from './authService';

export function LoginPage() {
  const { user, error: profileError } = useAuth();

  // Only changes what this page looks like. The real role comes from the database.
  const [view, setView] = useState<UserRole>('student');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // While busy, the account is still being checked against the chosen page.
  if (user && !busy) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/missions'} replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      if (mode === 'login') {
        await login(username, password, view);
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
  const isTeacher = view === 'teacher';
  const light = isTeacher ? 'afternoon' : 'morning';

  function switchMode() {
    setMode(isLogin ? 'signup' : 'login');
    setError(null);
    setNotice(null);
  }

  function switchView(next: UserRole) {
    setView(next);
    setMode('login');
    setPassword('');
    setError(null);
    setNotice(null);
  }

  return (
    <div
      className={`dq-full dq-enter ${isLogin ? '' : 'dq-enter--signup'}`.trim()}
      data-light={light}
    >
      <DayScene light={light} picture={isTeacher ? '📚' : '👋'} />

      <div className="dq-enter__words">
        <h1>{isTeacher ? 'Teacher login' : 'Turn daily life into a learning adventure'}</h1>

        <div className="dq-row" role="group" aria-label="Who is logging in?">
          <Button
            variant={isTeacher ? 'outline' : 'primary'}
            aria-pressed={!isTeacher}
            disabled={busy}
            onClick={() => switchView('student')}
          >
            I'm a student
          </Button>
          <Button
            variant={isTeacher ? 'primary' : 'outline'}
            aria-pressed={isTeacher}
            disabled={busy}
            onClick={() => switchView('teacher')}
          >
            I'm a teacher
          </Button>
        </div>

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

        {isTeacher ? (
          <p>Need a teacher account? Please ask your administrator.</p>
        ) : (
          <button type="button" className="dq-textlink" onClick={switchMode}>
            {isLogin ? 'New student? Make an account' : 'I already have an account'}
          </button>
        )}

        {profileError && (
          <button type="button" className="dq-textlink" onClick={() => void logout()}>
            Log out
          </button>
        )}
      </div>
    </div>
  );
}