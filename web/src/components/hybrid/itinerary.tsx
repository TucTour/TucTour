"use client";

import Link from "next/link";
import type { Destination } from "@/data/tuc/destinations";
import { buildItinerary, placesFor } from "@/lib/tuc/journey";
import { worldById } from "@/data/immersive/worlds";
import { useTrip } from "./state";
import { field, focusRing } from "./ui";
import { X } from "lucide-react";

/** The marked places spread over the days. `editable` adds the day selector and the remove button. */
export function Itinerary({ d, editable }: { d: Destination; editable?: boolean }) {
  const { prefs, picks, assigned, setDay, resetDays, togglePick } = useTrip();
  const marked = picks[d.id] ?? [];
  const places = placesFor(d, worldById(d.id));
  const plan = buildItinerary(marked, prefs.days, assigned[d.id]);
  const moved = Object.keys(assigned[d.id] ?? {}).some((n) => marked.includes(n));

  if (!marked.length) return <p className="text-sm text-mata/75">Marque lugares para ver seus {prefs.days} dias tomando forma aqui.</p>;
  return (
    <div className="space-y-4">
      <ol className="space-y-4">
        {plan.map((day, i) => (
          <li key={i}>
            <p className="font-titulo text-lg font-semibold"><span className="text-urucum">Dia {i + 1}</span> <span className="font-sans text-sm font-normal text-mata/70">· {day.length} {day.length === 1 ? "lugar" : "lugares"}</span></p>
            {day.length === 0 ? (
              <p className="mt-1 text-sm text-mata/60">Dia livre.</p>
            ) : (
              <ol className="mt-1 divide-y divide-mata/10 border-y border-mata/10">
                {day.map((name, j) => {
                  const p = places.find((x) => x.name === name);
                  return (
                    <li key={name} className="flex items-center gap-3 py-2 text-sm">
                      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-mata/8 text-xs font-bold tabular-nums">{j + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{name}</span>
                        {p?.duration && <span className="block text-xs text-mata/70">{p.duration} (estimativa)</span>}
                      </span>
                      {editable ? (
                        <>
                          <label className="shrink-0">
                            <span className="sr-only">Dia de {name}</span>
                            <select value={i + 1} onChange={(e) => setDay(d.id, name, Number(e.target.value))} className={`${field} mt-0! w-auto! py-1! text-sm`}>
                              {plan.map((_, n) => <option key={n} value={n + 1}>Dia {n + 1}</option>)}
                            </select>
                          </label>
                          <button type="button" onClick={() => togglePick(d.id, name)} aria-label={`Remover ${name}`} className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-mata/20 hover:bg-mata/5 ${focusRing}`}><X className="size-4" aria-hidden /></button>
                        </>
                      ) : p?.scene ? (
                        <Link href={`/viajometro/destino/${d.id}/${p.scene}`} className={`shrink-0 text-xs font-semibold underline ${focusRing}`}>Ver cena<span className="sr-only"> {name}</span></Link>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            )}
          </li>
        ))}
      </ol>
      {editable && moved && <button type="button" onClick={() => resetDays(d.id)} className={`cursor-pointer text-sm font-semibold underline ${focusRing}`}>Reorganizar automaticamente</button>}
    </div>
  );
}
