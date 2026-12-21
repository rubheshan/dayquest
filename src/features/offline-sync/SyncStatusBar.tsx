import { useEffect, useState } from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import {
  flushSyncQueue,
  getPendingSyncItems,
  SYNC_QUEUE_EVENT,
} from './syncQueue';

export function SyncStatusBar() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [pendingCount, setPendingCount] = useState<number>(
    () => getPendingSyncItems().length,
  );

  useEffect(() => {
    const refreshCount = () => setPendingCount(getPendingSyncItems().length);

    const onOnline = () => {
      setIsOnline(true);
      void flushSyncQueue().then(setPendingCount);
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener(SYNC_QUEUE_EVENT, refreshCount);

    if (navigator.onLine && getPendingSyncItems().length > 0) {
      void flushSyncQueue().then(setPendingCount);
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener(SYNC_QUEUE_EVENT, refreshCount);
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
