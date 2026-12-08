"use client";

import { PageCover, coverTitle, kicker } from "./cover";
import Image from "next/image";
import { useState } from "react";
import type { Destination } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { placesFor, placeMapUrl, type Category, type Place } from "@/lib/tuc/journey";
import { mapsUrl } from "@/lib/tuc/trip";
import { Itinerary } from "./itinerary";
import { useTrip } from "./state";
import { focusRing } from "./ui";
import { ArrowRight, Check, Clock, MapPin, Plus } from "lucide-react";

const TONES: Record<Category, string> = {
  "Pontos turísticos": "bg-mata text-white",
  "História e cultura": "bg-urucum text-white",
  Natureza: "bg-folha text-white",
  Gastronomia: "bg-sol text-mata",
  "Passeios e experiências": "bg-oceano text-white",
};

function PlaceCard({ place, d, on, toggle }: { place: Place; d: Destination; on: boolean; toggle: () => void }) {
  return (
    <article className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-shadow ${on ? "border-urucum shadow-lg ring-1 ring-urucum" : "border-mata/10 hover:shadow-md"}`}>
      <div className={`relative overflow-hidden ${place.photo ? "aspect-[4/3]" : "aspect-[16/8]"}`}>
        {place.photo ? (
          <Image src={place.photo.src} alt={place.photo.alt} fill sizes="(min-width: 1024px) 24rem, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className={`flex size-full items-end p-5 ${TONES[place.category]}`}>
            <p className="font-titulo text-2xl leading-[1.05] font-semibold sm:text-3xl">{place.name}</p>
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-mata">{place.category}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {place.photo && <h3 className="font-titulo text-2xl leading-tight font-semibold">{place.name}</h3>}
        <p className="text-sm text-mata/80">{place.text}</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mata/75">
          {place.duration && <li className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{place.duration} (estimativa)</li>}
          {place.price && <li>{place.price} (estimativa)</li>}
          {place.when && <li>{place.when}</li>}
        </ul>
        {place.tuc && (
          <details className="text-sm">
            <summary className={`cursor-pointer font-semibold ${focusRing}`}>Curiosidade do Tuc</summary>
            <p className="mt-1 text-mata/80">{place.tuc}</p>
          </details>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
          <button type="button" aria-pressed={on} onClick={toggle} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${on ? "bg-anil text-white" : "border border-mata/25 hover:bg-louca"} ${focusRing}`}>
            {on ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />} {on ? "No roteiro" : "Adicionar ao roteiro"}<span className="sr-only">: {place.name}</span>
          </button>
          <a href={placeMapUrl(place.name, d)} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 text-sm font-semibold underline ${focusRing}`}>
            <MapPin className="size-3.5" aria-hidden /> No mapa<span className="sr-only"> {place.name} (abre em nova aba)</span>
          </a>
        </div>
      </div>
    </article>
  );
}

/** Step 2: discover the places by category and turn the marked ones into days. */
export function Explore({ d, onNext }: { d: Destination; onNext: () => void }) {
  const { picks, togglePick, prefs } = useTrip();
  const world = worldById(d.id);
  const places = placesFor(d, world);
  const categories = [...new Set(places.map((p) => p.category))];
  const [category, setCategory] = useState<Category | "todas">("todas");
  const shown = places.filter((p) => category === "todas" || p.category === category);
  const marked = picks[d.id] ?? [];
  const pinned = places.filter((p) => p.pin);

  return (
    <section aria-labelledby="explorar-titulo" className="bg-louca">
      <PageCover>
        <p className={kicker}>Etapa 2, explorar</p>
        <h1 id="explorar-titulo" className={coverTitle}>O que você quer conhecer em {d.name}?</h1>
        <p className="mt-2 max-w-2xl text-white/90">Marque os lugares que combinam com você. Eles se distribuem pelos seus {prefs.days} dias e você muda tudo quando quiser.</p>
      </PageCover>

      <div className="mx-auto max-w-6xl px-4 pb-28">
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Categorias">
            {(["todas", ...categories] as const).map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${category === c ? "border-anil bg-anil text-white" : "border-mata/20 bg-white hover:border-anil"} ${focusRing}`}>
                {c === "todas" ? "Tudo" : c}
              </button>
            ))}
          </div>
          <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {shown.map((p) => (
              <li key={p.name} className="flex"><PlaceCard place={p} d={d} on={marked.includes(p.name)} toggle={() => togglePick(d.id, p.name)} /></li>
            ))}
          </ul>
        </div>

        <aside aria-label="Seu roteiro" className="space-y-6 lg:sticky lg:top-[calc(var(--shell-h,4rem)+4rem)] lg:self-start">
          {pinned.length > 0 ? (
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-mata/10 bg-white">
                <span className="absolute top-3 left-3 text-xs font-semibold text-mata/60">{world?.town}</span>
                {pinned.map((p) => {
                  const on = marked.includes(p.name);
                  return (
                    <button key={p.name} type="button" aria-pressed={on} onClick={() => togglePick(d.id, p.name)} style={{ left: `${p.pin![0]}%`, top: `${p.pin![1]}%` }} className={`absolute grid size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-xs font-bold shadow transition-transform hover:scale-110 ${on ? "bg-urucum text-white" : "bg-white text-mata ring-1 ring-mata/25"} ${focusRing}`}>
                      {places.indexOf(p) + 1}<span className="sr-only"> {p.name}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs text-mata/60">Mapa ilustrativo: as posições são aproximadas. Toque num ponto para marcar.</p>
            </div>
          ) : (
            <a href={mapsUrl(d)} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 rounded-xl border border-mata/15 bg-white p-4 text-sm font-semibold hover:border-anil ${focusRing}`}>
              <MapPin className="size-4 text-urucum" aria-hidden /> Abrir {d.name} no Google Maps<span className="sr-only"> (abre em nova aba)</span>
            </a>
          )}
          <div className="rounded-2xl border border-mata/10 p-5">
            <h2 className="font-titulo text-2xl font-semibold text-anil">Seu roteiro</h2>
            <p className="mb-4 text-sm text-mata/70">{marked.length} {marked.length === 1 ? "lugar marcado" : "lugares marcados"} · {prefs.days} dias</p>
            <Itinerary d={d} editable />
            <p className="mt-4 text-xs text-mata/60">Não temos horários nem distâncias entre os lugares: organize pelo que faz sentido para você.</p>
          </div>
          <button type="button" onClick={onNext} className={`group hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-urucum px-6 py-3 font-semibold text-white transition-colors hover:bg-urucum-escuro lg:inline-flex ${focusRing}`}>
            Continuar: como chegar <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </button>
        </aside>
      </div>

      <div data-bottom-bar className="fixed inset-x-0 bottom-0 z-20 border-t border-mata/10 bg-white p-3 pr-20 shadow-lg lg:hidden">
        <button type="button" onClick={onNext} className={`w-full cursor-pointer rounded-xl bg-urucum px-5 py-3 font-semibold text-white ${focusRing}`}>
          Continuar: como chegar ({marked.length})
        </button>
      </div>
      </div>
    </section>
  );
}
