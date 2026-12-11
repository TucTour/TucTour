"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { BRAZIL_STATES } from "@/data/tuc/brazil-outline";
import { brl } from "@/lib/tuc/engine";
import { BRAZIL_BOX, fitBox, place, spread } from "@/lib/tuc/map";
import type { Match } from "@/lib/tuc/ranking";
import { buttonClass } from "./button-style";
import { useTrip } from "./state";
import { focusRing, grade, Photo } from "./ui";

/** Glazes of the tiles; neighbouring states rarely share one. */
const GLAZES = [14, 24, 19, 30];

/** How opaque each of the 4x4 tiles of the pattern is: the unevenness of hand-made glaze. */
const TILES = [0.05, 0.3, 0.12, 0.22, 0.26, 0, 0.34, 0.08, 0.15, 0.2, 0.03, 0.28, 0.32, 0.1, 0.18, 0];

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

  // The pins keep a touch target's distance, which depends on how wide the map is drawn.
  const map = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(600);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setSize(entry.contentRect.width));
    watch.observe(map.current!);
    return () => watch.disconnect();
  }, []);
  const spots = inside.map((m) => {
    const { left, top } = place(m.destination, box);
    return { x: (left / 100) * size, y: (top / 100) * size };
  });
  // Zoomed in, every pin shows its grade and needs the width of one.
  const pins = spread(spots, region ? 34 : 24, size, 3); // the best three stay put
  const tile = box.w / 16;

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
        <div ref={map} className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-sm" role="group" aria-label="Mapa dos destinos">
          <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className="absolute inset-0 size-full" aria-hidden>
            <defs>
              <pattern id="azulejos" width={tile} height={tile} patternUnits="userSpaceOnUse">
                {TILES.map((shine, i) => (
                  <rect key={i} x={(i % 4) * (tile / 4)} y={Math.floor(i / 4) * (tile / 4)} width={tile / 4} height={tile / 4} fill="white" fillOpacity={shine} stroke="white" strokeWidth={tile / 40} />
                ))}
              </pattern>
            </defs>
            {BRAZIL_STATES.map(([uf, outline], i) => (
              <g key={uf}>
                <path d={outline} style={{ fill: uf === d.uf ? "color-mix(in srgb, var(--color-sol) 55%, white)" : `color-mix(in srgb, var(--color-anil) ${GLAZES[i % GLAZES.length]}%, white)` }} />
                <path d={outline} fill="url(#azulejos)" className="stroke-white" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </svg>
          {/* A pin that had to move keeps a thread to the place itself. */}
          <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 size-full" aria-hidden>
            {spots.map((spot, i) =>
              Math.hypot(pins[i].x - spot.x, pins[i].y - spot.y) > 6 ? (
                <g key={inside[i].destination.id} className="stroke-mata/50 fill-mata">
                  <line x1={spot.x} y1={spot.y} x2={pins[i].x} y2={pins[i].y} strokeWidth={1} />
                  <circle cx={spot.x} cy={spot.y} r={2} />
                </g>
              ) : null,
            )}
          </svg>
          {inside.map((m, i) => {
            const rank = matches.indexOf(m);
            const on = m.destination.id === d.id;
            // Over the whole country only the picked one shows its grade, and the leaders where there is room.
            const labelled = on || region !== "" || (rank < 3 && size >= 500);
            return (
              <button
                key={m.destination.id}
                type="button"
                aria-pressed={on}
                aria-label={`${m.destination.name}, nota ${grade(m.score)}`}
                title={m.destination.name}
                onClick={() => setPicked(m.destination.id)}
                style={{ left: `${(pins[i].x / size) * 100}%`, top: `${(pins[i].y / size) * 100}%`, zIndex: on ? matches.length + 1 : matches.length - rank }}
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
