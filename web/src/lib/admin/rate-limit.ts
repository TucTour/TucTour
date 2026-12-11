const WINDOW_MS = 15 * 60_000;
export const MAX_ATTEMPTS = 5;
const failures = new Map<string, number[]>();

/**
 * Counts an attempt and says whether it may go on.
 * ponytail: in memory, so each server instance counts alone (Supabase Auth has its own limit behind this);
 * move the count to Redis if that stops being enough.
 */
export function allowAttempt(key: string, now = Date.now()): boolean {
  const recent = (failures.get(key) ?? []).filter((at) => now - at < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) return false;
  failures.set(key, [...recent, now]);
  return true;
}

export const forgetAttempts = (key: string) => failures.delete(key);
