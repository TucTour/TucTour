"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MONTHS, PROFILES } from "@/data/tuc/destinations";
import { originOf } from "@/lib/tuc/catalog";
import { brl } from "@/lib/tuc/engine";
import { weather } from "@/lib/tuc/facts";
import { track } from "@/lib/tuc/track";
import { DestinationCard } from "./destination-card";
import { useTrip } from "./state";
import { useTucRanking } from "./use-tuc-ranking";
import { CompareBar } from "./compare-bar";
import { PageCover, coverTitle } from "./cover";
import { Discovery } from "./discovery";
import { RankingStatus } from "./ranking-status";
import { useRanking } from "./use-ranking";
import { costGap, tiedWithLeader } from "@/lib/tuc/ranking";
import { Button, focusRing, grade, Photo } from "./ui";
import { FilterBar, useClearFilters, type Sort, type View } from "./filters";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { CountUp } from "./effects";
import { buttonClass } from "./button-style";
import { SharedPhoto } from "../motion/shared-photo";

/** The first page is the big card plus 11, which closes the grid in whole rows. */
const PAGE_SIZE = 12;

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
  const { matches: list, loading, error, retry } = useRanking({ prefs, region, onlyFits, matchVibes: true, sort });
  const matches = list ?? [];
  const first = matches[0];
  // Only a list ordered by grade has a leader to tie with.
  const tied = sort === "nota" && first ? tiedWithLeader(matches) : [];
  const gaps = new Map(tied.map((t) => [t.destination.id, costGap(first, t)]));

  useTucRanking(first, prefs.budget, !loading);

  const topId = first?.destination.id;
  useEffect(() => {
    if (topId) track("recomendacao_exibida", { destino: topId });
  }, [topId]);

  // Tells one list from another, to go back to its first page.
  const signature = matches.map((m) => m.destination.id).join();
  // ponytail: the page lives in memory like sort and view; move it to the URL if "back" must return to it.
  const [at, setAt] = useState({ signature: "", page: 1 });
  const page = at.signature === signature ? at.page : 1; // a new list starts over
  const pages = Math.ceil(matches.length / PAGE_SIZE);
  const offset = (page - 1) * PAGE_SIZE;
  const shown = matches.slice(offset, offset + PAGE_SIZE);
  const cards = page === 1 ? shown.slice(1) : shown;
  const pairSize = page === 1 ? 2 : 0; // the second and third get wider cards
  const listTop = useRef<HTMLDivElement>(null);
  const goTo = (next: number) => {
    setAt({ signature, page: next });
    listTop.current?.scrollIntoView();
  };

  return (
    <section className="-mb-24 bg-louca">
      <PageCover>
        <p className="text-sm text-white/85">
          <Link href="/viajometro" className="underline">Início</Link> <ChevronRight className="inline size-3.5" aria-hidden /> Destinos
        </p>
        <h1 className={coverTitle}>Destinos para {MONTHS[prefs.month]}</h1>
        <p className="mt-2 text-sm text-white/90" aria-live="polite">
          <strong key={matches.length} className="sobe-rapido inline-block text-sol tabular-nums">{matches.length}</strong> {matches.length === 1 ? "destino" : "destinos"} · {prefs.days} dias · até {brl(prefs.budget)} · {PROFILES[prefs.profile].toLowerCase()} · saindo de {originOf(prefs.origin).name}
          <span aria-hidden> · </span>
          <button type="button" onClick={() => setDiscovered(false)} className={`cursor-pointer underline ${focusRing}`}>Refazer as perguntas</button>
        </p>
      </PageCover>

      <div className="mx-auto max-w-6xl px-4 pt-6 pb-28">
      <FilterBar count={matches.length} sort={sort} setSort={setSort} view={view} setView={setView} />

      {!list ? (
        <RankingStatus error={error} retry={retry} />
      ) : !first ? (
        <div className="mt-8 rounded-xl bg-white p-10 text-center">
          <p className="font-titulo text-2xl font-semibold">Nenhum destino com esses filtros.</p>
          <p className="mt-2 text-sm">Tente um orçamento maior, outra época ou menos experiências ao mesmo tempo.</p>
          <Button variant="ghost" className="mt-5" onClick={clear}>Limpar filtros</Button>
        </div>
      ) : view === "mapa" ? (
        <>
          {/* ponytail: dots placed by latitude and longitude over Brazil's box; a map library if it must zoom. */}
          <div className="relative mt-6 aspect-square w-full max-w-xl rounded-xl bg-white" role="group" aria-label="Mapa dos destinos">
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
        // Only a page turn starts over; a filter keeps the cards and moves them.
        <div key={page} ref={listTop} className="sobe-rapido mt-5 scroll-mt-28">
          {page === 1 && (
          <m.div key={first.destination.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
          <article className="relative isolate flex min-h-[30rem] flex-col justify-between overflow-hidden rounded-2xl text-white sm:min-h-[36rem]">
            <SharedPhoto id={first.destination.id}>
              <div className="absolute inset-0 -z-10">
                <Photo src={first.destination.gallery[0]} alt={first.destination.name} className="size-full" sizes="(min-width: 1152px) 72rem, 100vw" priority />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-fundo via-mata-fundo/35 to-mata-fundo/30" />
              </div>
            </SharedPhoto>
            <div className="flex items-start justify-between gap-3 p-5 sm:p-8">
              <p className="rounded-full bg-sol px-3.5 py-1.5 text-sm font-bold text-mata">{tied.length ? "Empate no topo" : "Nº 1"} em {MONTHS[prefs.month]}</p>
              <button type="button" onClick={() => toggleSaved(first.destination.id)} aria-pressed={saved.includes(first.destination.id)} aria-label={`Quero ir: ${first.destination.name}`} className={`grid size-11 cursor-pointer place-items-center rounded-full bg-white text-urucum shadow-md transition-transform active:scale-90 ${focusRing}`}>
                <Heart className="size-5" fill={saved.includes(first.destination.id) ? "currentColor" : "none"} aria-hidden />
              </button>
            </div>
            <div className="grid items-end gap-6 p-5 pb-12 sm:p-8 sm:pb-14 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-sm font-semibold text-white/85">{first.destination.region} · {first.destination.uf}</p>
                <h2 className="font-titulo mt-2 text-5xl leading-[0.95] font-semibold sm:text-7xl lg:text-8xl">{first.destination.name}</h2>
                <dl className="mt-6 grid grid-cols-3 gap-x-4 gap-y-3 text-sm sm:flex sm:flex-wrap sm:gap-x-8">
                  <div><dt className="text-white/75">Custo estimado</dt><dd className="font-titulo text-xl font-semibold"><CountUp value={first.cost} format={(n) => `~${brl(Math.round(n))}`} /></dd></div>
                  <div><dt className="text-white/75">Clima</dt><dd className="font-titulo text-xl font-semibold">{weather(first.destination, prefs.month)}</dd></div>
                  <div><dt className="text-white/75">Duração</dt><dd className="font-titulo text-xl font-semibold">{prefs.days} dias <span className="font-sans text-sm font-normal text-white/75">(mín. {first.destination.minDays})</span></dd></div>
                </dl>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/viajometro/destino/${first.destination.id}`} prefetch className={`group ${buttonClass("hot")}`}>
                    Ver cidade <ArrowRight aria-hidden className="inline size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <button type="button" aria-pressed={compare.includes(first.destination.id)} onClick={() => toggleCompare(first.destination.id)} className={buttonClass("ghost-dark")}>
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
          {tied.length > 0 && (
            <p role="note" className="mx-4 mt-3 text-sm sm:mx-8">
              <strong>Empate técnico</strong> com{" "}
              {tied.slice(0, 2).map((t) => `${t.destination.name} (${gaps.get(t.destination.id)})`).join(" e ")}
              {tied.length > 2 && ` e mais ${tied.length - 2}`}: a nota quase não separa, escolha pelo que importa para você.
            </p>
          )}
          </m.div>
          )}

          {cards.length > 0 && (
            <ol className={`relative grid gap-6 sm:grid-cols-2 lg:grid-cols-6 ${page === 1 ? "mt-8" : ""}`} start={page === 1 ? 2 : offset + 1}>
              {/* Cards that stay slide to their new place; the others leave and arrive around them. */}
              <AnimatePresence mode="popLayout" initial={false}>
                {cards.map((match, i) => (
                  <m.li key={match.destination.id} layout="position" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className={`flex ${i < pairSize ? "lg:col-span-3" : "lg:col-span-2"}`}>
                    <DestinationCard match={match} position={offset + (page === 1 ? 2 : 1) + i} layout={i < pairSize ? "wide" : "stack"} tie={gaps.get(match.destination.id)} />
                  </m.li>
                ))}
              </AnimatePresence>
            </ol>
          )}
          {pages > 1 && (
            <nav aria-label="Paginação" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
              <Button variant="chip" className="!px-3" disabled={page === 1} onClick={() => goTo(page - 1)}>
                <ChevronLeft className="size-4" aria-hidden /><span className="sr-only">Página anterior</span>
              </Button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" onClick={() => goTo(n)} aria-label={`Página ${n}`} aria-current={n === page ? "page" : undefined} className={`size-10 cursor-pointer rounded-full text-sm font-semibold tabular-nums transition-colors hover:bg-louca aria-[current=page]:bg-sol ${focusRing}`}>
                  {n}
                </button>
              ))}
              <Button variant="chip" className="!px-3" disabled={page === pages} onClick={() => goTo(page + 1)}>
                <ChevronRight className="size-4" aria-hidden /><span className="sr-only">Próxima página</span>
              </Button>
            </nav>
          )}
        </div>
      )}

      </div>
      <CompareBar />
    </section>
  );
}
