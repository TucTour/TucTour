"use client";

import Link from "next/link";
import { useState } from "react";
import { MONTHS, ORIGINS, type Destination, type OriginId, type Vibe } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { brl, distanceKm, evaluate } from "@/lib/tuc/engine";
import { bestSeason, COMFORT, costOf, similar, weather, type Comfort } from "@/lib/tuc/facts";
import { KnownQuestion } from "./known-question";
import { useTrip } from "./state";
import { Button, field, focusRing, grade, Photo, TucSays } from "./ui";

const LEVELS: Record<Comfort, string> = { economico: "Econômico", medio: "Médio", conforto: "Conforto" };

/** H5: the practical end of the city page. */
export function Plan({ destination: d }: { destination: Destination }) {
  const { prefs, update, saved, toggleSaved, compare, toggleCompare } = useTrip();
  const [comfort, setComfort] = useState<Comfort>("medio");
  const [people, setPeople] = useState(2);
  const world = worldById(d.id);
  const match = evaluate(d, prefs);
  const cost = costOf(d, prefs, comfort, people);
  const mainVibes = (Object.keys(d.vibes) as Vibe[]).filter((v) => d.vibes[v] === 3);
  const rows: [string, number][] = [
    ["Transporte (ida e volta)", cost.transport],
    [`Hospedagem e dia a dia (${prefs.days} dias)`, cost.stay],
  ];

  return (
    <section id="planejar" aria-labelledby="planejar-titulo" className="mx-auto max-w-6xl scroll-mt-28 space-y-10 px-4 py-10">
      <div>
        <h2 id="planejar-titulo" className="font-titulo text-3xl font-semibold">Planejar a viagem</h2>
        <p>Resumo prático: o que você precisa para decidir.</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Nota do Viajômetro", grade(match.score)],
            ["Melhor época", bestSeason(d)],
            ["Custo médio", `~${brl(match.cost)}*`],
            ["Duração mínima", `${d.minDays} dias`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-white p-4">
              <dt className="text-sm">{label}</dt>
              <dd className="font-titulo text-xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="font-titulo text-xl font-semibold">Quando ir</h3>
          <div className="mt-3 grid grid-cols-12 items-end gap-1" role="group" aria-label="Nota mês a mês">
            {MONTHS.map((m, i) => {
              const score = evaluate(d, { ...prefs, month: i }).score;
              return (
                <button key={m} type="button" onClick={() => update({ month: i })} aria-pressed={i === prefs.month} className={`cursor-pointer text-center ${focusRing}`}>
                  <span className="sr-only">{m}: nota {grade(score)}</span>
                  <span aria-hidden className="flex h-28 items-end">
                    <span className={`block w-full rounded-t-md ${i === prefs.month ? "bg-[#f97316]" : d.bestMonths.includes(i) ? "bg-[#011e69]" : "bg-[#011e69]/25"}`} style={{ height: `${score}%` }} />
                  </span>
                  <span aria-hidden className="mt-1 block text-[11px] uppercase">{m.slice(0, 1)}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm">
            {MONTHS[prefs.month]}: nota {grade(match.score)}, {weather(d, prefs.month)}. Toque em outro mês para recalcular.
          </p>
        </div>

        <div>
          <h3 className="font-titulo text-xl font-semibold">Quanto custa</h3>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Perfil de gasto">
            {(Object.keys(COMFORT) as Comfort[]).map((level) => (
              <Button key={level} variant="chip" pressed={comfort === level} onClick={() => setComfort(level)}>{LEVELS[level]}</Button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <label>
              Saindo de
              <select value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })} className={field}>
                {Object.entries(ORIGINS).map(([id, o]) => <option key={id} value={id}>{o.name}</option>)}
              </select>
            </label>
            <label>
              Pessoas
              <select value={people} onChange={(e) => setPeople(Number(e.target.value))} className={field}>
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <dl className="mt-3 space-y-1 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3"><dt>{label}</dt><dd>~{brl(value)}</dd></div>
            ))}
            <div className="flex justify-between gap-3 border-t border-[#011e69]/20 pt-1 font-semibold">
              <dt>Total para {people}</dt><dd>~{brl(cost.total)}*</dd>
            </div>
          </dl>
        </div>
      </div>

      <div>
        <h3 className="font-titulo text-xl font-semibold">O que fazer</h3>
        <ul className="mt-3 divide-y divide-[#011e69]/10">
          {world
            ? world.scenes.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold">{s.title}</p>
                    <p className="text-sm">{[s.duration, s.price, s.when].filter(Boolean).join(" · ")}</p>
                  </div>
                  <Link href={`/viajometro/destino/${d.id}/${s.id}`} className={`font-semibold underline ${focusRing}`}>
                    Ver cena<span className="sr-only"> {s.title}</span>
                  </Link>
                </li>
              ))
            : d.attractions.map((a) => (
                <li key={a.name} className="py-3"><p className="font-semibold">{a.name}</p><p className="text-sm">{a.text}</p></li>
              ))}
        </ul>
      </div>

      <div>
        <h3 className="font-titulo text-xl font-semibold">Como chegar</h3>
        <p>
          {distanceKm(d, prefs.origin).toLocaleString("pt-BR")} km em linha reta de {ORIGINS[prefs.origin].name}; transporte
          estimado em ~{brl(cost.transport / people)}* por pessoa, ida e volta.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="hot" pressed={saved.includes(d.id)} onClick={() => toggleSaved(d.id)}>♥ Quero ir</Button>
        <Button variant="ghost" pressed={compare.includes(d.id)} onClick={() => toggleCompare(d.id)}>Comparar com outro</Button>
        <Link href="/viajometro/destinos" onClick={() => update({ vibes: mainVibes })} className={`font-semibold underline ${focusRing}`}>Ver destinos parecidos</Link>
        <a href="#chegada" className={`font-semibold underline ${focusRing}`}>Rever a visita</a>
      </div>
      <KnownQuestion destinationId={d.id} />

      <div>
        <h3 className="font-titulo text-xl font-semibold">Também combinam</h3>
        <ul className="mt-3 grid gap-4 sm:grid-cols-3">
          {similar(d, prefs).map((m) => (
            <li key={m.destination.id} className="overflow-hidden rounded-2xl bg-white">
              <Photo src={m.destination.gallery[0]} alt="" className="aspect-[4/3]" sizes="20rem" />
              <div className="p-3">
                <p className="font-semibold">{m.destination.name}, {m.destination.uf}</p>
                <p className="text-sm">Nota {grade(m.score)} · ~{brl(m.cost)}*</p>
                <Link href={`/viajometro/destino/${m.destination.id}`} className={`text-sm font-semibold underline ${focusRing}`}>
                  Abrir<span className="sr-only"> {m.destination.name}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs">* valores e médias ilustrativos do protótipo</p>
      </div>
      <TucSays>{d.intro[prefs.profile]}</TucSays>
    </section>
  );
}
