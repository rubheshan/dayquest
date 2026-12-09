import { readStorage, writeStorage } from '../../lib/storage';
import type { PendingSyncItem } from '../../types';

const QUEUE_KEY = 'pending_sync_queue';

export function getPendingSyncItems(): PendingSyncItem[] {
  return readStorage<PendingSyncItem[]>(QUEUE_KEY, []);
}

export function enqueueSyncItem(item: Omit<PendingSyncItem, 'id' | 'createdAt'>): void {
  const queue = getPendingSyncItems();
  const next: PendingSyncItem = {
    ...item,
    id: `${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  writeStorage(QUEUE_KEY, [...queue, next]);
}

export async function flushSyncQueue(): Promise<number> {
  // TODO: Send queued updates to Supabase/backend when online.
  return getPendingSyncItems().length;
}
