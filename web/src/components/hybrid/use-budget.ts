"use client";

import { getBudget, type BudgetQuery, type TransportOption } from "@/api/client";
import type { Mode } from "@/lib/tuc/trip";
import { useAnswer } from "./use-answer";

const load = async (key: string) => {
  const { options } = await getBudget(JSON.parse(key.slice(key.indexOf(":") + 1)) as BudgetQuery);
  return Object.fromEntries(options.map((o) => [o.mode, o])) as Record<Mode, TransportOption>;
};

/** The trip's estimates by way of getting there, from the server. */
export function useBudget(query: BudgetQuery) {
  const { value, ...rest } = useAnswer(`budget:${JSON.stringify(query)}`, load);
  return { options: value, ...rest };
}
