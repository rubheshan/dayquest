import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { UserRole } from '../../types';
import { useAuth } from './authContext';

export function RequireRole({
  role,
  children,
}: {
  role?: UserRole;
  children: ReactNode;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="dq-muted">Checking your account...</p>;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === 'teacher' ? '/teacher' : '/missions'}
        replace
      />
    );
  }

  return children;
}
