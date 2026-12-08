"use client";

import { useEffect, useState } from "react";
import { postRanking } from "@/api/client";
import { bodyOf, toMatches, type Ask, type Match } from "@/lib/tuc/ranking";

// Answers by request, for the whole visit: going back to a screen, or to a filter, costs nothing.
const cache = new Map<string, Match[]>();
const MAX_CACHED = 200;
/** Waits for a slider to stop before asking. */
const DEBOUNCE_MS = 120;

interface Rankings {
  /** One list per ask, in order. Null until the first answer; while a new one is on its way, the previous. */
  lists: Match[][] | null;
  /** A new answer is on its way; `lists` may still hold the previous one. */
  loading: boolean;
  error: boolean;
  retry: () => void;
}

/** Ranks on the server. Several asks go out together and arrive together, so a screen never shows half. */
export function useRankings(asks: Ask[]): Rankings {
  const joined = asks.map((a) => JSON.stringify(bodyOf(a))).join("\n");
  const [shown, setShown] = useState<{ key: string; lists: Match[][] } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [, setArrived] = useState(0);

  const ready = joined.split("\n").every((k) => cache.has(k)) ? joined.split("\n").map((k) => cache.get(k)!) : null;
  // Keep what was on screen until the new answer is in (adjusting state while rendering is the supported way).
  if (ready && shown?.key !== joined) setShown({ key: joined, lists: ready });

  useEffect(() => {
    const missing = joined.split("\n").filter((k) => !cache.has(k));
    if (!missing.length) return;
    let live = true;
    const timer = setTimeout(() => {
      Promise.all(
        missing.map(async (k) => {
          const matches = toMatches(await postRanking(JSON.parse(k)));
          if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value!);
          cache.set(k, matches);
        }),
      )
        .then(() => live && setArrived((n) => n + 1))
        .catch(() => live && setFailed(joined));
    }, DEBOUNCE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [joined, attempt]);

  const error = !ready && failed === joined;
  return {
    lists: ready ?? shown?.lists ?? null,
    loading: !ready && !error,
    error,
    retry: () => {
      setFailed(null);
      setAttempt((n) => n + 1);
    },
  };
}

export function useRanking(ask: Ask) {
  const { lists, ...rest } = useRankings([ask]);
  return { matches: lists?.[0] ?? null, ...rest };
}
