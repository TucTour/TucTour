"use client";

import { TriangleAlert } from "lucide-react";
import { MONTHS } from "@/data/tuc/destinations";
import type { Match } from "@/lib/tuc/ranking";
import { useTrip } from "./state";
import { focusRing, grade } from "./ui";

/**
 * High season: why the month asked for is crowded, and a calmer month that scores higher.
 * Says nothing when the server did not call the month a peak: no data never reads as "quiet".
 */
export function PeakAlert({ match, dark = false }: { match: Match | undefined; dark?: boolean }) {
  const { prefs, update } = useTrip();
  const peak = match?.peak;
  if (!match || !peak) return null;
  const better = peak.betterMonth;
  return (
    <div role="note" className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${dark ? "border-sol/60 bg-white/10 text-white" : "border-urucum/40 bg-urucum/5 text-mata"}`}>
      <TriangleAlert aria-hidden className={`mt-0.5 size-5 shrink-0 ${dark ? "text-sol" : "text-urucum"}`} />
      <p>
        <strong><span className="capitalize">{MONTHS[prefs.month]}</span> é alta temporada</strong>: {peak.reason}. Costuma ter mais gente e preço maior.
        {better !== null && better !== undefined && peak.betterScore != null && (
          <>
            {" "}Em <span className="font-semibold">{MONTHS[better]}</span> a nota sobe de {grade(match.score)} para {grade(peak.betterScore)}.{" "}
            <button type="button" onClick={() => update({ month: better })} className={`cursor-pointer font-semibold underline ${focusRing}`}>
              Ver em {MONTHS[better]}
            </button>
          </>
        )}
      </p>
    </div>
  );
}
