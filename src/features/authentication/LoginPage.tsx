import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Button } from '../../components';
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

  return (
    <div className="dq-page">
      <section className="dq-hero-frame">
        <div className="dq-hero-split">
          <div className="dq-hero-copy">
            <div>
              <h1 className="dq-hero-title">
                Turn Daily Life
                <span className="dq-target-dot" aria-hidden="true" />
                <br />
                Into Learning
                <br />
                Adventure
              </h1>
              <p className="dq-muted" style={{ marginTop: 14, maxWidth: '46ch' }}>
                Interactive step-by-step missions, visual &amp; audio guides,
                and teacher progress reporting built for PPDK learners.
              </p>
            </div>

            <div className="dq-row" role="tablist" aria-label="Authentication mode">
              <Button
                variant={mode === 'login' ? 'primary' : 'outline'}
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setNotice(null);
                }}
              >
                Log in
              </Button>
              <Button
                variant={mode === 'signup' ? 'primary' : 'outline'}
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setNotice(null);
                }}
              >
                Sign Up (Student)
              </Button>
            </div>

            <form className="dq-stack" onSubmit={(e) => void handleSubmit(e)}>
              <label className="dq-field">
                Username or Email
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. student1 or teacher1"
                  autoComplete="username"
                  autoCapitalize="none"
                  required
                />
              </label>

              {mode === 'signup' && (
                <label className="dq-field">
                  Full Name
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Adam"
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
                  placeholder="Enter your password"
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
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

              <div className="dq-row">
                <Button type="submit" variant="primary" disabled={busy}>
                  {busy
                    ? mode === 'login'
                      ? 'Logging in...'
                      : 'Creating account...'
                    : mode === 'login'
                      ? 'Get Started'
                      : 'Create Student Account'}
                </Button>

                {profileError && (
                  <Button variant="outline" onClick={() => void logout()}>
                    Log out
                  </Button>
                )}
              </div>
            </form>
          </div>

          <div className="dq-hero-visual">
            <svg
              className="dq-hero-sparkle"
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M14 0L16.8 11.2L28 14L16.8 16.8L14 28L11.2 16.8L0 14L11.2 11.2L14 0Z" />
            </svg>

            <div className="dq-hero-shield">
              <svg
                width="54"
                height="54"
                viewBox="0 0 54 54"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="27"
                  cy="27"
                  r="24"
                  fill="#FCF8EE"
                  stroke="#161616"
                  strokeWidth="2"
                />
                <path
                  d="M27 14L30.5 22.5L39.5 23.2L32.7 29.1L34.8 38L27 33.2L19.2 38L21.3 29.1L14.5 23.2L23.5 22.5L27 14Z"
                  fill="#FCEBF6"
                  stroke="#161616"
                  strokeWidth="1.5"
                />
              </svg>
              <h2>Daily Life Missions</h2>
              <p>
                Step-by-step routines with calm visual guides, voice support,
                and instant star rewards.
              </p>
            </div>
          </div>
        </div>

        <div className="dq-bento-strip">
          <div className="dq-bento-cell dq-bento-cell--sand">
            <h2>Built for PPDK Learners</h2>
            <p className="dq-muted">
              A structured learning platform helping special needs children
              practice everyday skills at their own pace.
            </p>
          </div>

          <div className="dq-bento-cell">
            <span className="dq-bento-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3L3 8L12 13L21 8L12 3ZM3 13L12 18L21 13"
                  stroke="#161616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <strong>Guided Activities</strong>
            <p className="dq-muted">
              Clear visual cues and spoken instructions for every mission step.
            </p>
          </div>

          <div className="dq-bento-cell">
            <span className="dq-bento-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3L4 6.5V12C4 16.5 7.4 20.6 12 22C16.6 20.6 20 16.5 20 12V6.5L12 3Z"
                  stroke="#161616"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 12L11.2 14.2L15.5 10"
                  stroke="#161616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <strong>Teacher Reporting</strong>
            <p className="dq-muted">
              Monitor student progress and generate evaluation reports anytime.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
