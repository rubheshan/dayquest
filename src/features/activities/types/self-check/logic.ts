import { isRecord, parseText } from '../../activityItems';

export interface SelfCheckConfig {
  picture: string | null;
}

/** Settings: { picture } or nothing. Never fails, so it is a safe fallback. */
export function parseSelfCheck(raw: unknown): SelfCheckConfig {
  return { picture: isRecord(raw) ? parseText(raw.picture) : null };
}
