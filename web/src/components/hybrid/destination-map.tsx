"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { BRAZIL_STATES } from "@/data/tuc/brazil-outline";
import { brl } from "@/lib/tuc/engine";
import { BRAZIL_BOX, fitBox, place } from "@/lib/tuc/map";
import type { Match } from "@/lib/tuc/ranking";
import { buttonClass } from "./button-style";
import { useTrip } from "./state";
import { focusRing, grade, Photo } from "./ui";

/**
 * The ranked destinations over the states of Brazil. A pin picks the destination shown beside the map.
 * ponytail: zoom is by region only; a map library if it must pan or show streets.
 */
export function DestinationMap({ matches }: { matches: Match[] }) {
  const { compare, toggleCompare } = useTrip();
  const [zoom, setZoom] = useState("");
  const [picked, setPicked] = useState("");

  const regions = [...new Set(matches.map((m) => m.destination.region))].sort();
  const region = regions.includes(zoom as (typeof regions)[number]) ? zoom : ""; // a filter may remove the zoomed one
  const inside = region ? matches.filter((m) => m.destination.region === region) : matches;
  const box = region ? fitBox(inside.map((m) => m.destination)) : BRAZIL_BOX;
  const selected = inside.find((m) => m.destination.id === picked) ?? inside[0];
  const d = selected.destination;

  return (
    <div className="mt-5">
      {regions.length > 1 && (
        <div role="group" aria-label="Aproximar uma região" className="mb-3 flex flex-wrap gap-2">
          {["", ...regions].map((r) => (
            <button key={r} type="button" aria-pressed={region === r} onClick={() => setZoom(r)} className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${region === r ? "bg-mata text-white" : "bg-white hover:bg-mata/5"} ${focusRing}`}>
              {r || "Brasil"}
            </button>
          ))}
        </div>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,44rem)_1fr]">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-sm" role="group" aria-label="Mapa dos destinos">
          <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className="absolute inset-0 size-full" aria-hidden>
            <path d={BRAZIL_STATES} className="fill-louca stroke-anil/40" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          </svg>
          {matches.map((m, rank) => {
            const { left, top } = place(m.destination, box);
            if (region && m.destination.region !== region) return null;
            const on = m.destination.id === d.id;
            // Over the whole country only the leaders and the picked one show the grade; zoomed in, all do.
            const labelled = on || rank < 3 || region !== "";
            return (
              <button
                key={m.destination.id}
                type="button"
                aria-pressed={on}
                aria-label={`${m.destination.name}, nota ${grade(m.score)}`}
                title={m.destination.name}
                onClick={() => setPicked(m.destination.id)}
                style={{ left: `${left}%`, top: `${top}%`, zIndex: on ? matches.length + 1 : matches.length - rank }}
                className={`group absolute grid size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full hover:!z-[100] ${focusRing}`}
              >
                {labelled ? (
                  <span className={`rounded-full border-2 border-white px-1.5 py-0.5 text-xs font-bold tabular-nums shadow-md transition-transform group-hover:scale-110 ${on ? "scale-125 bg-urucum text-white" : rank < 3 ? "bg-sol text-mata" : "bg-mata text-white"}`}>
                    {grade(m.score)}
                  </span>
                ) : (
                  <span className="size-3 rounded-full border-2 border-white bg-anil shadow transition-transform group-hover:scale-150" />
                )}
              </button>
            );
          })}
        </div>

        <article aria-live="polite" className="overflow-hidden rounded-2xl bg-white shadow-sm lg:sticky lg:top-28">
          <Photo key={d.id} src={d.gallery[0]} alt={d.name} className="aspect-video w-full" sizes="(min-width: 1024px) 28rem, 100vw" />
          <div className="p-5">
            <p className="text-sm font-semibold">{d.region} · {d.uf}</p>
            <div className="mt-1 flex items-start justify-between gap-3">
              <h2 className="font-titulo text-3xl leading-tight font-semibold">{d.name}</h2>
              <p className="rounded-full bg-sol px-3 py-1 font-titulo text-xl font-semibold tabular-nums" aria-label={`Nota ${grade(selected.score)}`}>{grade(selected.score)}</p>
            </div>
            <p className="mt-2 text-sm">{matches.indexOf(selected) + 1}º de {matches.length} · custo estimado ~{brl(Math.round(selected.cost))}</p>
            <p className="mt-2 text-sm">{selected.headline}.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={`/viajometro/destino/${d.id}`} className={`group ${buttonClass("hot")}`}>
                Ver cidade <ArrowRight aria-hidden className="inline size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <button type="button" aria-pressed={compare.includes(d.id)} onClick={() => toggleCompare(d.id)} className={buttonClass("ghost")}>
                {compare.includes(d.id) ? <><Check className="size-4" aria-hidden /> Comparando</> : "Comparar"}<span className="sr-only"> {d.name}</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
