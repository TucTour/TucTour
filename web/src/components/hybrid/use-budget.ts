"use client";

import { useEffect, useState } from "react";
import { getBudget, type BudgetQuery, type TransportOption } from "@/api/client";
import type { Mode } from "@/lib/tuc/trip";

// Answers by query, for the whole visit.
const cache = new Map<string, Record<Mode, TransportOption>>();
const MAX_CACHED = 100;

/** The trip's estimates by way of getting there, from the server. While a new answer is on its way, the previous. */
export function useBudget(query: BudgetQuery) {
  const key = JSON.stringify(query);
  const [shown, setShown] = useState<{ key: string; options: Record<Mode, TransportOption> } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [, setArrived] = useState(0);

  const ready = cache.get(key);
  if (ready && shown?.key !== key) setShown({ key, options: ready });

  useEffect(() => {
    if (cache.has(key)) return;
    let live = true;
    getBudget(JSON.parse(key) as BudgetQuery)
      .then(({ options }) => {
        if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value!);
        cache.set(key, Object.fromEntries(options.map((o) => [o.mode, o])) as Record<Mode, TransportOption>);
        if (live) setArrived((n) => n + 1);
      })
      .catch(() => live && setFailed(key));
    return () => {
      live = false;
    };
  }, [key, attempt]);

  return {
    options: ready ?? shown?.options ?? null,
    error: !ready && failed === key,
    retry: () => {
      setFailed(null);
      setAttempt((n) => n + 1);
    },
  };
}
