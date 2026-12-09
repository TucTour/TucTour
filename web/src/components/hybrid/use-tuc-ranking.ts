"use client";

import { useEffect, useRef } from "react";
import { brl } from "@/lib/tuc/engine";
import type { Match } from "@/lib/tuc/ranking";
import { tucReact } from "@/lib/tuc/reactions";

/** Tuc comments when the first place changes, or stops fitting the budget. Never on the first answer. */
export function useTucRanking(first: Match | undefined, budget: number, ready: boolean) {
  const seen = useRef("");
  useEffect(() => {
    if (!ready || !first) return;
    const over = first.cost - budget;
    const now = `${first.destination.id}:${over > 0}`;
    if (seen.current && seen.current !== now) {
      const { name } = first.destination;
      tucReact(over > 0 ? { kind: "overBudget", name, over: brl(Math.round(over)) } : { kind: "ranking", name });
    }
    seen.current = now;
  }, [first, budget, ready]);
}
