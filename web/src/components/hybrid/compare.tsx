"use client";

import Link from "next/link";
import { byId, DESTINATIONS, MONTHS } from "@/data/tuc/destinations";
import { brl, distanceKm, evaluate, type Match } from "@/lib/tuc/engine";
import { bestSeason, headline, weather } from "@/lib/tuc/facts";
import { MAX_COMPARE, useTrip } from "./state";
import { Button, field, focusRing, grade, Photo, TucSays } from "./ui";

/** H7: up to three side by side, with the best of each row marked. */
export function Compare() {
  const { prefs, update, compare, toggleCompare, saved, toggleSaved } = useTrip();
  const matches = compare.map((id) => evaluate(byId(id)!, prefs));
  const winner = [...matches].sort((a, b) => b.score - a.score)[0];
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
    <section className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-sm"><Link href="/viajometro" className="underline">Início</Link> › Comparar</p>
      <h1 className="font-titulo text-3xl font-semibold">Comparar destinos</h1>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <label className="text-sm">
          Mês de referência
          <select value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className={`${field} capitalize`}>
            {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
        </label>
        {matches.length < MAX_COMPARE && (
          <label className="text-sm">
            Adicionar destino
            <select value="" onChange={(e) => e.target.value && toggleCompare(e.target.value)} className={field}>
              <option value="">Escolha</option>
              {DESTINATIONS.filter((d) => !compare.includes(d.id)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
        )}
      </div>

      {matches.length < 2 ? (
        <div className="mt-8"><TucSays>Escolha pelo menos dois destinos e eu coloco lado a lado.</TucSays></div>
      ) : (
        <>
          <div className="relative mt-6 overflow-x-auto">
            <table className="w-full min-w-[32rem] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th className="w-32"><span className="sr-only">Critério</span></th>
                  {matches.map((m) => (
                    <th key={m.destination.id} className="p-2 align-bottom">
                      <Photo src={m.destination.gallery[0]} alt="" className="aspect-[4/3] rounded-2xl" sizes="20rem" />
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
                    <tr key={label} className="border-t border-[#0d2b25]/10">
                      <th scope="row" className="py-3 pr-2">{label}</th>
                      {matches.map((m) => (
                        <td key={m.destination.id} className="p-2 align-top">
                          {value(m)}
                          {rank && rank(m) === best && <span className="block font-semibold text-[#a8420f]">★ melhor</span>}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                <tr className="border-t border-[#0d2b25]/10">
                  <td />
                  {matches.map((m) => (
                    <td key={m.destination.id} className="space-y-2 p-2 align-top">
                      <Button variant="chip" pressed={saved.includes(m.destination.id)} onClick={() => toggleSaved(m.destination.id)}>
                        ♥ Quero ir<span className="sr-only"> {m.destination.name}</span>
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
          <div className="mt-6 rounded-2xl border border-[#0d2b25]/10 bg-white p-4">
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
