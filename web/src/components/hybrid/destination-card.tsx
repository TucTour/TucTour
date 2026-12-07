"use client";

import Link from "next/link";
import { MONTHS } from "@/data/tuc/destinations";
import { brl, type Match } from "@/lib/tuc/engine";
import { headline } from "@/lib/tuc/facts";
import { useTrip } from "./state";
import { Button, focusRing, grade, Photo } from "./ui";
import { Check, Heart } from "lucide-react";

export function DestinationCard({ match, position, layout = "stack" }: { match: Match; position: number; layout?: "stack" | "row" | "wide" }) {
  const row = layout === "row";
  const { prefs, saved, toggleSaved, compare, toggleCompare } = useTrip();
  const d = match.destination;
  return (
    <article className={`group flex w-full overflow-hidden rounded-xl border border-mata/10 bg-white ${row ? "flex-col sm:flex-row" : "flex-col"}`}>
      <div className={`relative isolate overflow-hidden ${row ? "sm:w-[44%] sm:shrink-0" : ""}`}>
        <Photo src={d.gallery[0]} alt="" className={`transition-transform duration-700 group-hover:scale-105 ${row ? "aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-72" : layout === "wide" ? "aspect-[16/11]" : "aspect-[4/5]"}`} sizes={row ? "(min-width: 640px) 24rem, 100vw" : "(min-width: 640px) 20rem, 100vw"} />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-viva/90 via-transparent to-transparent" />
        <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-0.5 text-sm font-bold">#{position}</span>
        <button
          type="button"
          onClick={() => toggleSaved(d.id)}
          aria-pressed={saved.includes(d.id)}
          aria-label={`Quero ir: ${d.name}`}
          className={`absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full bg-white text-mata transition-transform active:scale-90 ${focusRing}`}
        >
          <Heart className="size-4" fill={saved.includes(d.id) ? "currentColor" : "none"} aria-hidden />
        </button>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
          <h3 className="font-titulo text-2xl leading-tight font-semibold">
            {d.name}, {d.uf}
          </h3>
          <span className="font-titulo text-3xl font-semibold text-sol tabular-nums" aria-label={`Nota ${grade(match.score)}`}>
            {grade(match.score)}
          </span>
        </div>
      </div>
      <div className={`flex flex-1 flex-col gap-2 ${row ? "p-5 sm:p-7" : "p-4"}`}>
        <p className={row ? "font-titulo text-2xl font-semibold" : "text-sm"}>
          ~{brl(match.cost)} <span className={row ? "font-sans text-sm font-normal text-mata/75" : ""}>· {prefs.days} dias</span>
        </p>
        <p className="text-sm text-mata/75">Tuc: {headline(match)}</p>
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">Por que nº {position}</summary>
          <ul className="mt-1 space-y-1">
            {match.criteria
              .filter((c) => c.weight > 0)
              .map((c) => (
                <li key={c.key}>
                  <strong>{c.label}:</strong> {c.note}
                </li>
              ))}
          </ul>
        </details>
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
          <Button variant="chip" pressed={compare.includes(d.id)} onClick={() => toggleCompare(d.id)}>
            {compare.includes(d.id) ? <><Check className="size-4" aria-hidden /> Comparando</> : "Comparar"}
            <span className="sr-only"> {d.name}</span>
          </Button>
          <Link href={`/viajometro/destino/${d.id}`} className={`text-sm font-semibold underline ${focusRing}`}>
            Ver cidade<span className="sr-only"> {d.name} em {MONTHS[prefs.month]}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
