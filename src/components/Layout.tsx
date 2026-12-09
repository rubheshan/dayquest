import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SyncStatusBar } from '../features/offline-sync';

interface LayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/missions', label: 'Missions' },
  { to: '/rewards', label: 'Rewards' },
  { to: '/progress', label: 'Progress' },
  { to: '/teacher', label: 'Teacher Dashboard' },
  { to: '/login', label: 'Login' },
];

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();

  return (
    <div className="dq-shell">
      <header className="dq-header">
        <div className="dq-header__brand">
          <Link to="/missions" className="dq-brand-link">
            <span className="dq-brand-mark" aria-hidden="true">
              DQ
            </span>
            <div>
              <strong className="dq-brand-name">DayQuest</strong>
              <span className="dq-brand-tagline">
                Turn Daily Life into Learning Adventure
              </span>
            </div>
          </Link>
        </div>

        <nav className="dq-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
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

        <SyncStatusBar />
      </header>

      <main className="dq-main">{children}</main>
    </div>
  );
}
