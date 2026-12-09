import { useEffect, useState } from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import { getPendingSyncItems } from './syncQueue';

export function SyncStatusBar() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const pendingCount = getPendingSyncItems().length;

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <div className="dq-sync-bar" aria-live="polite">
      <StatusBadge
        label={isOnline ? 'Online' : 'Offline Mode'}
        tone={isOnline ? 'success' : 'warning'}
      />
      {pendingCount > 0 && (
        <StatusBadge label={`${pendingCount} pending sync`} tone="info" />
      )}
    </div>
  );
}
