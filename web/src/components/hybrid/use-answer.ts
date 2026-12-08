"use client";

import { useEffect, useState } from "react";

// Answers by request, for the whole visit. Keys carry the kind of request, so they never collide.
const cache = new Map<string, unknown>();
const MAX_CACHED = 200;

/** One server answer for `key`. While a new one is on its way, the previous. `load` must be a module-level function. */
export function useAnswer<T>(key: string, load: (key: string) => Promise<T>) {
  const [shown, setShown] = useState<{ key: string; value: T } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [, setArrived] = useState(0);

  const ready = cache.get(key) as T | undefined;
  // Adjusting state while rendering is the supported way to keep the last answer on screen.
  if (ready && shown?.key !== key) setShown({ key, value: ready });

  useEffect(() => {
    if (cache.has(key)) return;
    let live = true;
    load(key)
      .then((value) => {
        if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value!);
        cache.set(key, value);
        if (live) setArrived((n) => n + 1);
      })
      .catch(() => live && setFailed(key));
    return () => {
      live = false;
    };
  }, [key, load, attempt]);

  return {
    value: ready ?? shown?.value ?? null,
    error: !ready && failed === key,
    retry: () => {
      setFailed(null);
      setAttempt((n) => n + 1);
    },
  };
}
