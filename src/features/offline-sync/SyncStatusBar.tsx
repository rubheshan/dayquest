import { useEffect, useState } from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import {
  flushSyncQueue,
  getPendingSyncItems,
  SYNC_QUEUE_EVENT,
} from './syncQueue';

const RETRY_INTERVAL_MS = 30_000;
const SLOW_SAVE_MS = 2_000;

export function SyncStatusBar() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [pendingCount, setPendingCount] = useState<number>(
    () => getPendingSyncItems().length,
  );

  // Every step passes through the queue, so only a slow save is worth showing.
  const [isSlow, setIsSlow] = useState(false);
  const hasPending = pendingCount > 0;

  useEffect(() => {
    if (!hasPending) return;
    const timer = window.setTimeout(() => setIsSlow(true), SLOW_SAVE_MS);
    return () => {
      window.clearTimeout(timer);
      setIsSlow(false);
    };
  }, [hasPending]);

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

    const syncIfPending = () => {
      if (navigator.onLine && getPendingSyncItems().length > 0) {
        void flushSyncQueue().then(setPendingCount);
      }
    };

    syncIfPending();
    // Weak Wi-Fi can fail a save without ever firing the "online" event.
    const retryTimer = window.setInterval(syncIfPending, RETRY_INTERVAL_MS);

    return () => {
      window.clearInterval(retryTimer);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener(SYNC_QUEUE_EVENT, refreshCount);
    };
  }, []);

  // One short badge: a second one made the header wrap and moved the whole page
  // while a child was about to tap.
  let label = 'Online';
  let tone: 'neutral' | 'warning' | 'success' = 'neutral';
  if (!isOnline) {
    label = hasPending ? `Offline (${pendingCount})` : 'Offline';
    tone = 'warning';
  } else if (isSlow) {
    label = 'Saving…';
    tone = 'success';
  }

  return (
    <div
      className="dq-sync-bar"
      aria-live="polite"
      title={hasPending ? `${pendingCount} updates saved on this device, waiting to send` : undefined}
    >
      <StatusBadge label={label} tone={tone} />
    </div>
  );
}
