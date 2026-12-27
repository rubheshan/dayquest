import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getArt } from './art';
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
  { to: '/teacher/students', label: 'Manage Students' },
];

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [logoutFailed, setLogoutFailed] = useState(false);

  async function handleLogout() {
    setLogoutFailed(false);
    try {
      await logout();
    } catch {
      setLogoutFailed(true);
    }
  }
  const items = NAV_ITEMS.filter((item) => {
    if (!user) return false;
    if (item.to.startsWith('/teacher')) return user.role === 'teacher';
    return item.to === '/missions' || user.role === 'student';
  });

  return (
    <div className="dq-shell">
      <header className="dq-header">
        <Link to={user?.role === 'teacher' ? '/teacher' : '/missions'} className="dq-brand">
          <img src={getArt('logo')} alt="" />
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
            <button type="button" className="dq-textlink" onClick={() => void handleLogout()}>
              Log out
            </button>
          )}
        </div>
      </header>

      <main className="dq-main">
        {logoutFailed && user && (
          <p className="dq-error" role="alert">
            Could not log out. Please check the internet and try again.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
