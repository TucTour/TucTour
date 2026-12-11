"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { BRAZIL_STATES } from "@/data/tuc/brazil-outline";
import { brl } from "@/lib/tuc/engine";
import { BRAZIL_BOX, fitBox, pan, place, spread, zoomAt, type Box } from "@/lib/tuc/map";
import type { Match } from "@/lib/tuc/ranking";
import { buttonClass } from "./button-style";
import { useTrip } from "./state";
import { focusRing, grade, Photo } from "./ui";

/** Glazes of the tiles; neighbouring states rarely share one. */
const GLAZES = [14, 24, 19, 30];

/** How opaque each of the 4x4 tiles of the pattern is: the unevenness of hand-made glaze. */
const TILES = [0.05, 0.3, 0.12, 0.22, 0.26, 0, 0.34, 0.08, 0.15, 0.2, 0.03, 0.28, 0.32, 0.1, 0.18, 0];

const control = `grid size-10 cursor-pointer place-items-center rounded-full bg-white text-mata shadow-md hover:text-urucum ${focusRing}`;
/** Where a name moves (in degrees) to leave the coast, where the pins are, to itself. */
const NUDGE: Record<string, [number, number]> = { BA: [-2.4, 0.2], SC: [-2.4, -0.3], RJ: [-0.8, -0.6], SE: [-1, 0] };
const halo = "[text-shadow:0_0_3px_white,0_0_3px_white,0_0_3px_white]";

/**
 * The ranked destinations over the states of Brazil. A pin picks the destination shown beside the map;
 * the map moves by dragging and zooms by buttons, pinching or Ctrl + wheel.
 * ponytail: the map is an SVG of the states, with no streets; a map library if it must show more than that.
 */
export function DestinationMap({ matches }: { matches: Match[] }) {
  const { compare, toggleCompare } = useTrip();
  const [view, setView] = useState<Box>(BRAZIL_BOX);
  const [preset, setPreset] = useState<string | null>(""); // the region chip the view came from; null once it was moved by hand
  const [picked, setPicked] = useState("");
  const [size, setSize] = useState(600);
  const map = useRef<HTMLDivElement>(null);
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ x: number; y: number; moving: boolean } | null>(null);

  const regions = [...new Set(matches.map((m) => m.destination.region))].sort();
  const selected = matches.find((m) => m.destination.id === picked) ?? matches[0];
  const d = selected.destination;

  useEffect(() => {
    const el = map.current!;
    const watch = new ResizeObserver(([entry]) => setSize(entry.contentRect.width));
    watch.observe(el);
    // A wheel over the page scrolls it; only Ctrl (or Cmd, or a pinch on a trackpad) zooms.
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const at = el.getBoundingClientRect();
      setView((v) => zoomAt(v, Math.exp(-event.deltaY / 300), (event.clientX - at.left) / at.width, (event.clientY - at.top) / at.height));
      setPreset(null);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      watch.disconnect();
      el.removeEventListener("wheel", wheel);
    };
  }, []);

  const scale = size / view.w; // pixels per degree
  const zoom = BRAZIL_BOX.w / view.w;
  const zoomedIn = zoom >= 2;
  const movable = zoom > 1.02;
  const world = BRAZIL_BOX.w * scale;
  // Laid out over the whole country, so dragging moves the pins together and none of them jumps.
  const spots = useMemo(
    () =>
      matches.map((m) => {
        const { left, top } = place(m.destination, BRAZIL_BOX);
        return { x: (left / 100) * world, y: (top / 100) * world };
      }),
    [matches, world],
  );
  // Zoomed in, every pin shows its grade and needs the width of one.
  const pins = useMemo(() => spread(spots, zoomedIn ? 34 : 24, world, 3), [spots, zoomedIn, world]); // the best three stay put
  const [offX, offY] = [(view.x - BRAZIL_BOX.x) * scale, (view.y - BRAZIL_BOX.y) * scale];
  const tile = view.w / 16;

  const choose = (region: string) => {
    const inside = region ? matches.filter((m) => m.destination.region === region) : matches;
    setView(region ? fitBox(inside.map((m) => m.destination)) : BRAZIL_BOX);
    setPreset(region);
    if (region && inside[0]) setPicked(inside[0].destination.id);
  };
  const move = (dx: number, dy: number) => {
    setView((v) => pan(v, dx, dy));
    setPreset(null);
  };
  const zoomBy = (factor: number) => {
    setView((v) => zoomAt(v, factor, 0.5, 0.5));
    setPreset(null);
  };

  const down = (event: PointerEvent) => {
    touches.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    drag.current = touches.current.size === 1 ? { x: event.clientX, y: event.clientY, moving: false } : null;
  };
  const moved = (event: PointerEvent) => {
    const before = touches.current.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    touches.current.set(event.pointerId, now);
    const at = map.current!.getBoundingClientRect();
    const others = [...touches.current].filter(([id]) => id !== event.pointerId).map(([, p]) => p);
    if (others.length === 1) {
      // Two fingers: the distance between them is the zoom.
      const [other] = others;
      const factor = Math.hypot(now.x - other.x, now.y - other.y) / Math.hypot(before.x - other.x, before.y - other.y);
      setView((v) => zoomAt(v, factor, ((now.x + other.x) / 2 - at.left) / at.width, ((now.y + other.y) / 2 - at.top) / at.height));
      setPreset(null);
    } else if (drag.current && movable) {
      // A tap on a pin stays a tap: the map only follows once the finger has really travelled.
      if (!drag.current.moving && Math.hypot(now.x - drag.current.x, now.y - drag.current.y) > 6) {
        drag.current.moving = true;
        map.current!.setPointerCapture(event.pointerId);
      }
      if (drag.current.moving) move(-(now.x - before.x) / scale, -(now.y - before.y) / scale);
    }
  };
  const up = (event: PointerEvent) => {
    touches.current.delete(event.pointerId);
    if (!touches.current.size) drag.current = null;
  };
  const key = (event: KeyboardEvent) => {
    const step = view.w * 0.15;
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (arrows[event.key]) move(...arrows[event.key]);
    else if (event.key === "+" || event.key === "=") zoomBy(1.5);
    else if (event.key === "-") zoomBy(1 / 1.5);
    else return;
    event.preventDefault();
  };

  return (
    <div className="mt-5">
      {regions.length > 1 && (
        <div role="group" aria-label="Aproximar uma região" className="mb-3 flex flex-wrap gap-2">
          {["", ...regions].map((r) => (
            <button key={r} type="button" aria-pressed={preset === r} onClick={() => choose(r)} className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${preset === r ? "bg-mata text-white" : "bg-white hover:bg-mata/5"} ${focusRing}`}>
              {r || "Brasil"}
            </button>
          ))}
        </div>
      )}
      <p className="mb-3 text-sm text-mata/80">Arraste para mover. Aproxime com os botões, com dois dedos ou com Ctrl + rolagem; no teclado, setas, + e -.</p>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,44rem)_1fr]">
        <div
          ref={map}
          role="group"
          aria-label="Mapa dos destinos"
          tabIndex={0}
          onKeyDown={key}
          onPointerDown={down}
          onPointerMove={moved}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ touchAction: movable ? "none" : "pan-y" }}
          className={`relative aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-sm select-none ${focusRing} ${movable ? "cursor-grab active:cursor-grabbing" : ""}`}
        >
          <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} className="absolute inset-0 size-full" aria-hidden>
            <defs>
              <pattern id="azulejos" width={tile} height={tile} patternUnits="userSpaceOnUse">
                {TILES.map((shine, i) => (
                  <rect key={i} x={(i % 4) * (tile / 4)} y={Math.floor(i / 4) * (tile / 4)} width={tile / 4} height={tile / 4} fill="white" fillOpacity={shine} stroke="white" strokeWidth={tile / 40} />
                ))}
              </pattern>
            </defs>
            {BRAZIL_STATES.map(({ uf, outline }, i) => (
              <g key={uf}>
                <path d={outline} style={{ fill: uf === d.uf ? "color-mix(in srgb, var(--color-sol) 55%, white)" : `color-mix(in srgb, var(--color-anil) ${GLAZES[i % GLAZES.length]}%, white)` }} />
                <path d={outline} fill="url(#azulejos)" className="stroke-white" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </svg>
          {/* The names: initials over the whole country, the full name once there is room. */}
          {BRAZIL_STATES.map((s) => {
            const [nx, ny] = NUDGE[s.uf] ?? [0, 0];
            const [x, y] = [((s.x + nx - view.x) / view.w) * size, ((s.y + ny - view.y) / view.w) * size];
            if (x < -40 || y < -20 || x > size + 40 || y > size + 20) return null;
            return (
              <span key={s.uf} aria-hidden style={{ left: x, top: y }} className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-center font-bold whitespace-nowrap text-mata/75 ${halo} ${zoom >= 2.2 ? "text-xs" : "text-[10px]"}`}>
                {zoom >= 2.2 ? s.name : s.uf}
              </span>
            );
          })}
          {/* A pin that had to move keeps a thread to the place itself. */}
          <svg viewBox={`0 0 ${size} ${size}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden>
            {spots.map((spot, i) =>
              Math.hypot(pins[i].x - spot.x, pins[i].y - spot.y) > 6 ? (
                <g key={matches[i].destination.id} className="fill-mata stroke-mata/50">
                  <line x1={spot.x - offX} y1={spot.y - offY} x2={pins[i].x - offX} y2={pins[i].y - offY} strokeWidth={1} />
                  <circle cx={spot.x - offX} cy={spot.y - offY} r={2} />
                </g>
              ) : null,
            )}
          </svg>
          {matches.map((m, rank) => {
            const [x, y] = [pins[rank].x - offX, pins[rank].y - offY];
            if (x < -20 || y < -20 || x > size + 20 || y > size + 20) return null;
            const on = m.destination.id === d.id;
            // Over the whole country only the picked one shows its grade, and the leaders where there is room.
            const labelled = on || zoomedIn || (rank < 3 && size >= 500);
            return (
              <button
                key={m.destination.id}
                type="button"
                aria-pressed={on}
                aria-label={`${m.destination.name}, nota ${grade(m.score)}`}
                title={m.destination.name}
                onClick={() => setPicked(m.destination.id)}
                style={{ left: x, top: y, zIndex: on ? matches.length + 1 : matches.length - rank }}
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
          <div className="absolute right-3 bottom-3 z-[200] flex flex-col gap-2">
            <button type="button" aria-label="Aproximar" onClick={() => zoomBy(1.5)} className={control}>
              <Plus className="size-5" aria-hidden />
            </button>
            <button type="button" aria-label="Afastar" onClick={() => zoomBy(1 / 1.5)} className={control}>
              <Minus className="size-5" aria-hidden />
            </button>
          </div>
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
