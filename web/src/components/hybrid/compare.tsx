"use client";

import Link from "next/link";
import { byId, DESTINATIONS, MONTHS } from "@/data/tuc/destinations";
import { brl, distanceKm, evaluate, rank, type Match } from "@/lib/tuc/engine";
import { bestSeason, headline, weather } from "@/lib/tuc/facts";
import { MAX_COMPARE, useTrip } from "./state";
import { Button, field, focusRing, grade, Photo, TucSays } from "./ui";
import { ChevronRight, Heart, Plus, Star } from "lucide-react";

/** H7: up to three side by side, with the best of each row marked. */
export function Compare() {
  const { prefs, update, compare, toggleCompare, saved, toggleSaved } = useTrip();
  const matches = compare.map((id) => evaluate(byId(id)!, prefs));
  const winner = [...matches].sort((a, b) => b.score - a.score)[0];
  const suggestions = rank(prefs).filter((m) => !compare.includes(m.destination.id)).slice(0, 3);
  const cheapest = [...matches].sort((a, b) => a.cost - b.cost)[0];

  // value shown, and the number that decides the star (higher wins); null: nothing to compare
  const rows: [string, (m: Match) => string, ((m: Match) => number) | null][] = [
    ["Nota do Viajômetro", (m) => grade(m.score), (m) => m.score],
    ["Melhor época", (m) => bestSeason(m.destination), null],
    [`Clima em ${MONTHS[prefs.month]}`, (m) => weather(m.destination, prefs.month), (m) => -m.destination.rain[prefs.month]],
    ["Custo estimado / pessoa", (m) => `~${brl(m.cost)}*`, (m) => -m.cost],
    ["Dias mínimos", (m) => String(m.destination.minDays), null],
    ["Distância de você", (m) => `${distanceKm(m.destination, prefs.origin).toLocaleString("pt-BR")} km`, (m) => -distanceKm(m.destination, prefs.origin)],
    ["Combina com você", headline, null],
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm"><Link href="/viajometro" className="underline">Início</Link> <ChevronRight className="inline size-3.5" aria-hidden /> Comparar</p>
      <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-urucum uppercase">Comparar</p>
      <h1 className="font-titulo mt-2 max-w-3xl text-5xl leading-[1.02] font-semibold sm:text-6xl">
        Destinos <em className="font-normal text-urucum">lado a lado.</em>
      </h1>
      <div className="mt-6 flex flex-wrap items-end gap-4">
        <label className="text-sm font-semibold">
          Mês de referência
          <select value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className={`${field} capitalize`}>
            {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
        </label>
        {matches.length < MAX_COMPARE && (
          <label className="text-sm font-semibold">
            Adicionar destino
            <select value="" onChange={(e) => e.target.value && toggleCompare(e.target.value)} className={field}>
              <option value="">Escolha</option>
              {DESTINATIONS.filter((d) => !compare.includes(d.id)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
        )}
      </div>

      {matches.length < 2 ? (
        <div className="mt-10">
          <TucSays>Escolha pelo menos dois destinos e eu coloco lado a lado.</TucSays>
          <h2 className="font-titulo mt-10 text-2xl font-semibold">Para começar, em {MONTHS[prefs.month]}</h2>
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
          <div className="relative mt-6 overflow-x-auto">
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
                      <th scope="row" className="py-4 pr-2 text-xs font-semibold tracking-wide text-mata/70 uppercase">{label}</th>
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
          <p className="mt-2 text-xs">* valores ilustrativos do protótipo</p>
        </>
      )}
    </section>
  );
}
