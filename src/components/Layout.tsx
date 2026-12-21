import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { logout, useAuth } from '../features/authentication';
import { SyncStatusBar } from '../features/offline-sync';
import { StatusBadge } from './StatusBadge';

interface LayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/missions', label: 'Missions' },
  { to: '/rewards', label: 'Rewards' },
  { to: '/progress', label: 'Progress' },
  { to: '/teacher', label: 'Teacher Dashboard' },
];

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const items = NAV_ITEMS.filter((item) => {
    if (!user) return false;
    if (item.to === '/teacher') return user.role === 'teacher';
    return true;
  });

  return (
    <div className="dq-shell">
      <header className="dq-header">
        <div className="dq-header__left">
          <Link
            to={user?.role === 'teacher' ? '/teacher' : '/missions'}
            className="dq-brand-link"
          >
            <span className="dq-brand-mark" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <defs>
                  <linearGradient id="dqLogoGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FCEBF6" />
                    <stop offset="100%" stopColor="#E8BCE0" />
                  </linearGradient>
                </defs>
                <circle cx="8" cy="9" r="4.5" fill="url(#dqLogoGrad)" stroke="#161616" strokeWidth="1.5" />
                <path
                  d="M21 5L9 23"
                  stroke="#8C3B6E"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <circle cx="20" cy="19" r="4" fill="url(#dqLogoGrad)" stroke="#161616" strokeWidth="1.5" />
              </svg>
            </span>
            <div>
              <strong className="dq-brand-name">DayQuest</strong>
              <span className="dq-brand-tagline">
                Turn Daily Life into Learning Adventure
              </span>
            </div>
          </Link>

          <nav className="dq-nav" aria-label="Main navigation">
            {items.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`dq-nav__link ${isActive ? 'is-active' : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="dq-header__right">
          {user && (
            <StatusBadge
              label={`Hi, ${user.username}`}
              tone={user.role === 'teacher' ? 'info' : 'neutral'}
            />
          )}
          <SyncStatusBar />
          {user ? (
            <button
              type="button"
              className="dq-btn dq-btn--dark"
              onClick={() => void logout()}
            >
              Log out
            </button>
          ) : (
            <Link to="/login" className="dq-btn dq-btn--dark">
              Sign In
            </Link>
          )}
        </div>
      </header>

      <div className="dq-workspace">
        <aside className="dq-rail" aria-hidden="true" />
        <main className="dq-main">{children}</main>
      </div>
    </div>
  );
}
