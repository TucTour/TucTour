"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { parseStored } from "@/lib/tuc/stored";

const listeners = new Set<() => void>();
// What was written in this visit: the answer even when the browser refuses storage.
const memory = new Map<string, string>();

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

function read(key: string): string | null {
  const held = memory.get(key);
  if (held !== undefined) return held;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** State kept in this browser across visits. The first paint uses `initial`, like the server did. */
export function useStored<T>(name: string, initial: T, valid: (value: unknown) => value is T) {
  const key = `viajometro.${name}`;
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  // `initial` and `valid` are constants of the caller; only the stored text changes the value.
  const value = useMemo(() => parseStored(raw, initial, valid), [raw]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = useCallback(
    (next: T | ((previous: T) => T)) => {
      const previous = parseStored(read(key), initial, valid);
      const text = JSON.stringify(typeof next === "function" ? (next as (p: T) => T)(previous) : next);
      memory.set(key, text);
      try {
        localStorage.setItem(key, text);
      } catch {
        // storage full or blocked: this visit still works
      }
      listeners.forEach((notify) => notify());
    },
    [key], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return [value, set] as const;
}
