"use client";

import Link from "next/link";
import { MONTHS } from "@/data/tuc/destinations";
import { allDestinations } from "@/lib/tuc/catalog";
import { brl, distanceKm } from "@/lib/tuc/engine";
import { bestSeason, weather } from "@/lib/tuc/facts";
import type { Match } from "@/lib/tuc/ranking";
import { PageCover, coverTitle } from "./cover";
import { RankingStatus } from "./ranking-status";
import { MAX_COMPARE, useTrip } from "./state";
import { useRankings } from "./use-ranking";
import { Button, Field, focusRing, grade, Photo, Select, TucSays } from "./ui";
import { CalendarDays, ChevronRight, Heart, Plus, Star } from "lucide-react";

/** H7: up to three side by side, with the best of each row marked. */
export function Compare() {
  const { prefs, update, compare, toggleCompare, saved, toggleSaved } = useTrip();
  // The chosen ones, and three others to start from; the server answers both at once.
  const { lists, error, retry } = useRankings([{ prefs, ids: compare }, { prefs, exclude: compare, limit: 3 }]);
  const chosen = new Map((lists?.[0] ?? []).map((m) => [m.destination.id, m]));
  const matches = compare.flatMap((id) => chosen.get(id) ?? []); // in the order they were marked
  const winner = [...matches].sort((a, b) => b.score - a.score)[0];
  const suggestions = lists?.[1] ?? [];
  const cheapest = [...matches].sort((a, b) => a.cost - b.cost)[0];

  // value shown, and the number that decides the star (higher wins); null: nothing to compare
  const rows: [string, (m: Match) => string, ((m: Match) => number) | null][] = [
    ["Nota do Viajômetro", (m) => grade(m.score), (m) => m.score],
    ["Melhor época", (m) => bestSeason(m.destination), null],
    [`Clima em ${MONTHS[prefs.month]}`, (m) => weather(m.destination, prefs.month), (m) => -m.destination.rain[prefs.month]],
    ["Custo estimado / pessoa", (m) => `~${brl(m.cost)}`, (m) => -m.cost],
    ["Dias mínimos", (m) => String(m.destination.minDays), null],
    ["Distância de você", (m) => `${distanceKm(m.destination, prefs.origin).toLocaleString("pt-BR")} km`, (m) => -distanceKm(m.destination, prefs.origin)],
    ["Combina com você", (m) => m.headline, null],
  ];

  return (
    // Until the ranking answers, the screen is held so the footer does not jump.
    <section className={`-mb-24 bg-louca ${lists || error ? "" : "min-h-svh"}`}>
      <PageCover>
        <p className="text-sm text-white/85"><Link href="/viajometro" className="underline">Início</Link> <ChevronRight className="inline size-3.5" aria-hidden /> Comparar</p>
        <h1 className={coverTitle}>
          Destinos <em className="font-normal text-sol">lado a lado.</em>
        </h1>
        <div className="mt-4 grid max-w-xl grid-cols-2 gap-1.5 rounded-2xl bg-white p-2 shadow-xl">
          <Field name="Mês de referência" icon={CalendarDays}>
            <Select bare value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className="capitalize">
              {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </Select>
          </Field>
          {compare.length < MAX_COMPARE && (
            <Field name="Adicionar destino" icon={Plus}>
              <Select bare value="" onChange={(e) => e.target.value && toggleCompare(e.target.value)}>
                <option value="">Escolha</option>
                {allDestinations().filter((d) => !compare.includes(d.id)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </Field>
          )}
        </div>
      </PageCover>

      <div className="mx-auto max-w-6xl px-4 pt-2 pb-16">
      {!lists ? (
        <RankingStatus error={error} retry={retry} />
      ) : matches.length < 2 ? (
        <div className="mt-6">
          <TucSays>Escolha pelo menos dois destinos e eu coloco lado a lado.</TucSays>
          <h2 className="font-titulo mt-8 text-2xl font-semibold text-anil">Para começar, em {MONTHS[prefs.month]}</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {suggestions.map((m) => (
              <li key={m.destination.id}>
                <button type="button" onClick={() => toggleCompare(m.destination.id)} className={`group relative block w-full cursor-pointer overflow-hidden rounded-lg text-left ${focusRing}`}>
                  <Photo src={m.destination.gallery[0]} alt="" className="aspect-[4/5] transition-transform duration-700 group-hover:scale-105" sizes="22rem" />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-fundo/90 via-transparent to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                    <span className="font-titulo text-2xl leading-tight font-semibold">{m.destination.name}, {m.destination.uf}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sol px-3 py-1.5 text-sm font-semibold text-mata">
                      <Plus className="size-4" aria-hidden />Comparar
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <div className="relative mt-6 overflow-x-auto rounded-2xl bg-white p-2">
            <table className="w-full min-w-[32rem] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th className="w-32"><span className="sr-only">Critério</span></th>
                  {matches.map((m) => (
                    <th key={m.destination.id} className="p-2 align-bottom">
                      <Photo src={m.destination.gallery[0]} alt="" className="aspect-[4/3] rounded-lg" sizes="20rem" />
                      <p className="font-titulo mt-2 text-lg">{m.destination.name}, {m.destination.uf}</p>
                      <button type="button" onClick={() => toggleCompare(m.destination.id)} className={`cursor-pointer font-normal underline ${focusRing}`}>
                        Remover<span className="sr-only"> {m.destination.name}</span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, value, rank]) => {
                  const best = rank && Math.max(...matches.map(rank));
                  return (
                    <tr key={label} className="border-t border-mata/10">
                      <th scope="row" className="py-4 pr-2 text-xs font-semibold text-anil">{label}</th>
                      {matches.map((m) => (
                        <td key={m.destination.id} className={`p-3 align-top ${rank && rank(m) === best ? "bg-sol/15" : ""}`}>
                          {value(m)}
                          {rank && rank(m) === best && <span className="block font-semibold text-urucum"><Star className="mr-1 inline size-3.5" fill="currentColor" aria-hidden />melhor</span>}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                <tr className="border-t border-mata/10">
                  <td />
                  {matches.map((m) => (
                    <td key={m.destination.id} className="space-y-2 p-2 align-top">
                      <Button variant="chip" pressed={saved.includes(m.destination.id)} onClick={() => toggleSaved(m.destination.id)}>
                        <Heart className="mr-1 inline size-4" aria-hidden />Quero ir<span className="sr-only"> {m.destination.name}</span>
                      </Button>
                      <Link href={`/viajometro/destino/${m.destination.id}`} className={`block font-semibold underline ${focusRing}`}>
                        Ver cidade<span className="sr-only"> {m.destination.name}</span>
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-8 border-l-4 border-brasa pl-5">
            <TucSays>
              Para {MONTHS[prefs.month]}, {winner.destination.name} tem a maior nota.
              {cheapest !== winner && ` Se o foco for gastar menos, ${cheapest.destination.name} sai ~${brl(winner.cost - cheapest.cost)} mais em conta.`}
            </TucSays>
          </div>
        </>
      )}
      </div>
    </section>
  );
}
