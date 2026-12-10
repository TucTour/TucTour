"use client";

import Link from "next/link";
import { MONTHS } from "@/data/tuc/destinations";
import { originOf } from "@/lib/tuc/catalog";
import { brl, distanceKm } from "@/lib/tuc/engine";
import { weather } from "@/lib/tuc/facts";
import type { Match } from "@/lib/tuc/ranking";
import { useTrip } from "./state";
import { Button, focusRing, grade, Photo } from "./ui";
import { Check, Heart } from "lucide-react";
import { SharedPhoto } from "../motion/shared-photo";

export function DestinationCard({ match, position, layout = "stack", tie }: { match: Match; position: number; layout?: "stack" | "wide"; tie?: string }) {
  const { prefs, saved, toggleSaved, compare, toggleCompare } = useTrip();
  const d = match.destination;
  const spare = prefs.budget - match.cost;
  const city = `/viajometro/destino/${d.id}`;
  return (
    <article className="group flex w-full flex-col overflow-hidden rounded-xl border border-mata/10 bg-white">
      <div className="relative isolate overflow-hidden">
        <SharedPhoto id={d.id}>
          <div className="relative">
            <Photo src={d.gallery[0]} alt="" className={`transition-transform duration-700 group-hover:scale-105 ${layout === "wide" ? "aspect-[16/11]" : "aspect-[4/3] lg:aspect-[4/5]"}`} sizes="(min-width: 640px) 20rem, 100vw" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-viva/90 via-transparent to-transparent" />
          </div>
        </SharedPhoto>
        {/* `prefetch` fetches the city itself before the click, so the photo has somewhere to travel to. */}
        {/* The photo opens the city too; keyboard and screen readers use the "Ver cidade" link below. */}
        <Link href={city} prefetch tabIndex={-1} aria-hidden className="absolute inset-0" />
        <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-0.5 text-sm font-bold">#{position}</span>
        <button
          type="button"
          onClick={() => toggleSaved(d.id)}
          aria-pressed={saved.includes(d.id)}
          aria-label={`Quero ir: ${d.name}`}
          className={`absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full bg-white text-urucum transition-transform active:scale-90 ${focusRing}`}
        >
          <Heart className="size-4" fill={saved.includes(d.id) ? "currentColor" : "none"} aria-hidden />
        </button>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
          <h3 className="font-titulo text-2xl leading-tight font-semibold">
            {d.name}, {d.uf}
          </h3>
          <p className="shrink-0 text-right">
            <span className="block text-[11px] font-bold tracking-wider text-white/80 uppercase">Nota</span>
            <span className="font-titulo block text-3xl leading-none font-semibold text-sol tabular-nums">{grade(match.score)}</span>
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-titulo text-xl font-semibold tabular-nums">~{brl(match.cost)}</span>
          <span className="text-xs text-mata/70">no total · {prefs.days} dias</span>
        </p>
        <p className={`text-sm font-semibold ${spare >= 0 ? "text-folha" : "text-urucum"}`}>
          {spare >= 0 ? `Cabe: sobram ${brl(spare)}` : `Passa ${brl(-spare)} do orçamento`}
        </p>
        {tie && <p className="w-fit rounded-xl bg-louca px-2.5 py-0.5 text-xs font-bold">Empate técnico com o nº 1: {tie}</p>}
        <dl className="space-y-0.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-mata/70 capitalize">{MONTHS[prefs.month]}</dt>
            <dd className="text-right">{weather(d, prefs.month)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-mata/70">De {originOf(prefs.origin).name}</dt>
            <dd className="shrink-0 text-right">{distanceKm(d, prefs.origin).toLocaleString("pt-BR")} km</dd>
          </div>
        </dl>
        {d.bestMonths.includes(prefs.month) && <p className="w-fit rounded-full bg-sol/40 px-2.5 py-0.5 text-xs font-bold">Época ideal</p>}
        <details className="text-sm">
          <summary className={`cursor-pointer font-semibold ${focusRing}`}>Por que nº {position}</summary>
          <p className="mt-1">{match.headline}.</p>
          <ul className="mt-1 space-y-1 text-mata/80">
            {match.criteria
              .filter((c) => c.weight > 0)
              .map((c) => (
                <li key={c.key}>
                  <strong>{c.label} {grade(c.score)}:</strong> {c.note}
                </li>
              ))}
          </ul>
        </details>
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
          <Button variant="chip" pressed={compare.includes(d.id)} onClick={() => toggleCompare(d.id)}>
            {compare.includes(d.id) ? <><Check className="size-4" aria-hidden /> Comparando</> : "Comparar"}
            <span className="sr-only"> {d.name}</span>
          </Button>
          <Link href={city} prefetch className={`text-sm font-semibold underline ${focusRing}`}>
            Ver cidade<span className="sr-only"> {d.name} em {MONTHS[prefs.month]}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
