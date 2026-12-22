import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { logout, useAuth } from '../features/authentication';
import { SyncStatusBar } from '../features/offline-sync';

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
        <Link to={user?.role === 'teacher' ? '/teacher' : '/missions'} className="dq-brand">
          {/* A sun with a hill in front of it. */}
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 2a18 18 0 0 1 17.6 21.8C31 27 27 19 19.5 20.5S9 28 2.5 24A18 18 0 0 1 20 2z" />
            <path d="M4.5 29.5C11 32 15 26.5 21 25.5s9 5 14.8 3.5a18 18 0 0 1-31.300.5z" />
          </svg>
          DayQuest
        </Link>

        <nav className="dq-nav" aria-label="Main navigation">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="dq-nav__link"
              aria-current={pathname === item.to ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="dq-header__account">
          <SyncStatusBar />
          {user && <span>{user.username}</span>}
          {user && (
            <button type="button" className="dq-textlink" onClick={() => void logout()}>
              Log out
            </button>
          )}
        </div>
      </header>

      <main className="dq-main">{children}</main>
    </div>
  );
}
