// Reading what a previous visit left in the browser. Anything unexpected falls back to the initial value.

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export const isStringList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
export const isMaybeString = (v: unknown): v is string | null => v === null || typeof v === "string";
export const isPicks = (v: unknown): v is Record<string, string[]> => isRecord(v) && Object.values(v).every(isStringList);
export const isDays = (v: unknown): v is Record<string, Record<string, number>> =>
  isRecord(v) && Object.values(v).every((days) => isRecord(days) && Object.values(days).every(Number.isInteger));

export function parseStored<T>(raw: string | null, initial: T, valid: (value: unknown) => value is T): T {
  if (raw === null) return initial;
  try {
    const value: unknown = JSON.parse(raw);
    return valid(value) ? value : initial;
  } catch {
    return initial;
  }
}
