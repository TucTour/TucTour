"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { getNextHoliday } from "@/api/client";
import { localDate } from "@/lib/tuc/local-date";

type Holiday = { name: string; label: string };

const never = () => () => {};

/**
 * The next holiday worth a trip, from the backend. `undefined` while loading, `null` when there is none to show
 * (the prerendered page, or the backend answers nothing usable): the caller then shows nothing.
 */
export function useNextHoliday(): Holiday | null | undefined {
  // The date only exists in the browser: the prerendered page has no "next holiday".
  const date = useSyncExternalStore(never, () => localDate(new Date()), () => null);
  const [result, setResult] = useState<{ date: string; holiday: Holiday | null } | null>(null);

  useEffect(() => {
    if (!date) return;
    let live = true;
    getNextHoliday(date)
      .then(({ name, date: day }) => {
        const label = new Date(`${day}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
        if (live) setResult({ date, holiday: { name, label } });
      })
      .catch(() => live && setResult({ date, holiday: null }));
    return () => { live = false; };
  }, [date]);

  if (!date) return null;
  return result?.date === date ? result.holiday : undefined;
}
