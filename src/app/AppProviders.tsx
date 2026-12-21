import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../features/authentication';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Root application providers (Section 4.2: app package).
 * TODO: Add OfflineSyncProvider here.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AuthProvider>
      <BrowserRouter>{children}</BrowserRouter>
    </AuthProvider>
  );
}
