"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MONTHS, PROFILES } from "@/data/tuc/destinations";
import { byId, originOf } from "@/lib/tuc/catalog";
import { brl } from "@/lib/tuc/engine";
import { weather } from "@/lib/tuc/facts";
import { track } from "@/lib/tuc/track";
import { DestinationCard } from "./destination-card";
import { MAX_COMPARE, useTrip } from "./state";
import { Discovery } from "./discovery";
import { RankingStatus } from "./ranking-status";
import { useRanking } from "./use-ranking";
import { Button, focusRing, grade, Photo } from "./ui";
import { FilterBar, useClearFilters, type Sort, type View } from "./filters";
import { ArrowRight, Check, ChevronRight, Heart, X } from "lucide-react";
import { CountUp } from "./effects";

/** H2: first the discovery questions, then ranking and catalogue with the answers already applied. */
export function Destinations() {
  const { discovered } = useTrip();
  return discovered ? <Catalogue /> : <Discovery />;
}

function Catalogue() {
  const { prefs, region, onlyFits, setDiscovered, compare, toggleCompare, saved, toggleSaved } = useTrip();
  const [sort, setSort] = useState<Sort>("nota");
  const [view, setView] = useState<View>("grade");
  const clear = useClearFilters();
  const { matches: list, error, retry } = useRanking({ prefs, region, onlyFits, matchVibes: true, sort });
  const matches = list ?? [];
  const [first, ...rest] = matches;

  const topId = first?.destination.id;
  useEffect(() => {
    if (topId) track("recomendacao_exibida", { destino: topId });
  }, [topId]);

  // The grid re-enters (a short fade) whenever the filters change what is listed.
  const signature = matches.map((m) => m.destination.id).join();
  const pair = rest.slice(0, 2);
  const others = rest.slice(2);

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 pb-28">
      <p className="text-sm">
        <Link href="/viajometro" className="underline">Início</Link> <ChevronRight className="inline size-3.5" aria-hidden /> Destinos
      </p>
      <div className="mt-2 mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h1 className="font-titulo text-4xl font-semibold sm:text-5xl">Destinos para {MONTHS[prefs.month]}</h1>
        <p className="text-sm" aria-live="polite">
          <strong key={matches.length} className="sobe-rapido inline-block tabular-nums">{matches.length}</strong> {matches.length === 1 ? "destino" : "destinos"} · {prefs.days} dias · até {brl(prefs.budget)} · {PROFILES[prefs.profile].toLowerCase()} · saindo de {originOf(prefs.origin).name}
          <span aria-hidden> · </span>
          <button type="button" onClick={() => setDiscovered(false)} className={`cursor-pointer underline ${focusRing}`}>Refazer as perguntas</button>
        </p>
      </div>

      <FilterBar count={matches.length} sort={sort} setSort={setSort} view={view} setView={setView} />

      {!list ? (
        <RankingStatus error={error} retry={retry} />
      ) : !first ? (
        <div className="mt-8 rounded-xl border border-mata/10 p-10 text-center">
          <p className="font-titulo text-2xl font-semibold">Nenhum destino com esses filtros.</p>
          <p className="mt-2 text-sm">Tente um orçamento maior, outra época ou menos experiências ao mesmo tempo.</p>
          <Button variant="ghost" className="mt-5" onClick={clear}>Limpar filtros</Button>
        </div>
      ) : view === "mapa" ? (
        <>
          {/* ponytail: dots placed by latitude and longitude over Brazil's box; a map library if it must zoom. */}
          <div className="relative mt-6 aspect-square w-full max-w-xl rounded-xl bg-mata-viva/5" role="group" aria-label="Mapa dos destinos">
            {matches.map((m) => (
              <Link
                key={m.destination.id}
                href={`/viajometro/destino/${m.destination.id}`}
                style={{ left: `${((m.destination.lng + 74) / 40) * 100}%`, top: `${((6 - m.destination.lat) / 40) * 100}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-2 py-1 text-xs font-semibold shadow ${focusRing}`}
              >
                {m.destination.name} {grade(m.score)}
              </Link>
            ))}
          </div>
        </>
      ) : (
        <div key={signature} className="sobe-rapido mt-5">
          <article className="relative isolate flex min-h-[30rem] flex-col justify-between overflow-hidden rounded-2xl text-white sm:min-h-[36rem]">
            <div className="absolute inset-0 -z-20"><Photo src={first.destination.gallery[0]} alt={first.destination.name} className="size-full" sizes="(min-width: 1152px) 72rem, 100vw" priority /></div>
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-mata-fundo via-mata-fundo/35 to-mata-fundo/30" />
            <div className="flex items-start justify-between gap-3 p-5 sm:p-8">
              <p className="rounded-full bg-sol px-3.5 py-1.5 text-xs font-bold tracking-[0.18em] text-mata uppercase">Nº 1 em {MONTHS[prefs.month]}</p>
              <button type="button" onClick={() => toggleSaved(first.destination.id)} aria-pressed={saved.includes(first.destination.id)} aria-label={`Quero ir: ${first.destination.name}`} className={`grid size-11 cursor-pointer place-items-center rounded-full bg-white text-mata shadow-md transition-transform active:scale-90 ${focusRing}`}>
                <Heart className="size-5" fill={saved.includes(first.destination.id) ? "currentColor" : "none"} aria-hidden />
              </button>
            </div>
            <div className="grid items-end gap-6 p-5 pb-12 sm:p-8 sm:pb-14 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-sm font-semibold tracking-[0.14em] text-white/85 uppercase">{first.destination.region} · {first.destination.uf}</p>
                <h2 className="font-titulo mt-2 text-5xl leading-[0.95] font-semibold sm:text-7xl lg:text-8xl">{first.destination.name}</h2>
                <dl className="mt-6 grid grid-cols-3 gap-x-4 gap-y-3 text-sm sm:flex sm:flex-wrap sm:gap-x-8">
                  <div><dt className="text-white/75">Custo estimado</dt><dd className="font-titulo text-xl font-semibold"><CountUp value={first.cost} format={(n) => `~${brl(Math.round(n))}`} /></dd></div>
                  <div><dt className="text-white/75">Clima</dt><dd className="font-titulo text-xl font-semibold">{weather(first.destination, prefs.month)}</dd></div>
                  <div><dt className="text-white/75">Duração</dt><dd className="font-titulo text-xl font-semibold">{prefs.days} dias <span className="font-sans text-sm font-normal text-white/75">(mín. {first.destination.minDays})</span></dd></div>
                </dl>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/viajometro/destino/${first.destination.id}`} className={`group rounded-xl bg-urucum px-6 py-3 font-semibold text-white transition-colors hover:bg-urucum-escuro ${focusRing}`}>
                    Ver cidade <ArrowRight aria-hidden className="inline size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <button type="button" aria-pressed={compare.includes(first.destination.id)} onClick={() => toggleCompare(first.destination.id)} className={`cursor-pointer rounded-xl border border-white/60 px-5 py-3 font-semibold transition-colors hover:bg-white/15 ${focusRing}`}>
                    {compare.includes(first.destination.id) ? <><Check className="size-4" aria-hidden /> Comparando</> : "Comparar"}<span className="sr-only"> {first.destination.name}</span>
                  </button>
                </div>
              </div>
              <p className="grid size-28 shrink-0 place-items-center rounded-full border border-sol/70 bg-mata-fundo/30 text-center backdrop-blur-sm sm:size-32" aria-label={`Nota ${grade(first.score)}`}>
                <span className="font-titulo text-5xl leading-none font-semibold text-sol tabular-nums sm:text-6xl">{grade(first.score)}</span>
              </p>
            </div>
          </article>
          <p className="relative z-10 mx-4 -mt-7 flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm shadow-lg ring-1 ring-mata/10 sm:mx-8">
            <span><strong>Tuc:</strong> {first.headline}.</span>
          </p>

          {rest.length > 0 && (
            <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-6" start={2}>
              {pair.map((m, i) => (
                <li key={m.destination.id} className="flex lg:col-span-3"><DestinationCard match={m} position={i + 2} layout="wide" /></li>
              ))}
              {others.map((m, i) => (
                <li key={m.destination.id} className="flex lg:col-span-2"><DestinationCard match={m} position={i + 4} /></li>
              ))}
            </ol>
          )}
        </div>
      )}

      {compare.length > 0 && (
        <div data-bottom-bar className="fixed inset-x-0 bottom-0 z-20 border-t border-mata/10 bg-white p-3 shadow-lg">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <ul className="flex flex-wrap items-center gap-2" aria-label="Destinos marcados para comparar">
              {compare.map((id) => (
                <li key={id}><Button variant="chip" onClick={() => toggleCompare(id)}>{byId(id)!.name} <X className="size-3.5" aria-hidden /></Button></li>
              ))}
            </ul>
            <Link href="/viajometro/comparar" className={`rounded-xl bg-mata-viva px-5 py-3 font-semibold text-white ${focusRing}`}>
              Comparar ({compare.length} de {MAX_COMPARE})
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
