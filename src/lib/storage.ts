const STORAGE_PREFIX = 'dayquest:';

/**
 * Browser localStorage helper (Section 5.2: lib/storage)
 * Used for offline mission caching and pending progress sync queue.
 */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // TODO: Handle storage quota errors gracefully
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  } catch {
    // Ignore storage removal errors
  }
}
