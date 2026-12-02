"use client";

import { useState } from "react";
import { byId, MONTHS, ORIGINS, PROFILES, VIBES, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { alternatives, brl, distanceKm, evaluate, rank, type Climate, type Match, type Prefs } from "@/lib/tuc/engine";
import { Button, Dial, focusRing, go, Meter, Photo, TucSays } from "./ui";

type Update = (patch: Partial<Prefs>) => void;

const select = `mt-1 block w-full rounded-lg border border-[#011e69]/20 bg-white px-3 py-2 font-semibold ${focusRing}`;

function Controls({ prefs, update }: { prefs: Prefs; update: Update }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm">
          Orçamento por pessoa: <strong>{brl(prefs.budget)}</strong>
          <input type="range" min={1000} max={9000} step={200} value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className="mt-3 w-full accent-[#b84209]" />
        </label>
        <label className="text-sm">
          Duração: <strong>{prefs.days} dias</strong>
          <input type="range" min={2} max={10} value={prefs.days} onChange={(e) => update({ days: Number(e.target.value) })} className="mt-3 w-full accent-[#b84209]" />
        </label>
        <label className="text-sm">
          Época
          <select value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className={`${select} capitalize`}>
            {MONTHS.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Clima
          <select value={prefs.climate} onChange={(e) => update({ climate: e.target.value as Climate })} className={select}>
            <option value="qualquer">Tanto faz</option>
            <option value="calor">Calor</option>
            <option value="ameno">Ameno</option>
            <option value="frio">Friozinho</option>
          </select>
        </label>
        <label className="text-sm">
          Viajante
          <select value={prefs.profile} onChange={(e) => update({ profile: e.target.value as Profile })} className={select}>
            {Object.entries(PROFILES).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Saindo de
          <select value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })} className={select}>
            {Object.entries(ORIGINS).map(([id, o]) => (
              <option key={id} value={id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(VIBES) as Vibe[]).map((v) => (
          <Button
            key={v}
            variant="chip"
            pressed={prefs.vibes.includes(v)}
            onClick={() => update({ vibes: prefs.vibes.includes(v) ? prefs.vibes.filter((x) => x !== v) : [...prefs.vibes, v] })}
          >
            {VIBES[v]}
          </Button>
        ))}
        <Button variant="chip" pressed={prefs.nearby} onClick={() => update({ nearby: !prefs.nearby })}>
          Prefiro perto
        </Button>
        <Button variant="chip" pressed={prefs.novelty} onClick={() => update({ novelty: !prefs.novelty })}>
          Fugir do óbvio
        </Button>
      </div>
    </div>
  );
}

function Why({ match }: { match: Match }) {
  return (
    <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {match.criteria.map((c) => (
        <li key={c.key}>
          <p className="mb-1 text-sm">
            <strong>{c.label}</strong> · {c.note}
          </p>
          {c.weight > 0 && <Meter value={c.score} label={`${c.label} em ${match.destination.name}`} />}
        </li>
      ))}
    </ul>
  );
}

export function Viajometro({
  prefs,
  update,
  compare,
  toggleCompare,
}: {
  prefs: Prefs;
  update: Update;
  compare: string[];
  toggleCompare: (id: string) => void;
}) {
  const [tuning, setTuning] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const matches = rank(prefs);
  const [top, ...rest] = matches;
  const shown = all ? rest : rest.slice(0, 4);
  const tips = alternatives(top.destination, prefs);
  const surprise = rest.find((m) => m.destination.hidden);
  const overBudget = matches.filter((m) => m.cost > prefs.budget).length;

  const compareButton = (id: string, name: string) => (
    <Button variant="chip" pressed={compare.includes(id)} onClick={() => toggleCompare(id)}>
      {compare.includes(id) ? "✓ Comparando" : "Comparar"}
      <span className="sr-only"> {name}</span>
    </Button>
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-titulo text-3xl font-semibold sm:text-4xl">Viajômetro</h1>
          <p className="mt-1 text-[#011e69]/75">
            {MONTHS[prefs.month]} · {prefs.days} dias · {brl(prefs.budget)} · {PROFILES[prefs.profile].toLowerCase()} · de {ORIGINS[prefs.origin].name}
          </p>
        </div>
        <Button variant="ghost" onClick={() => setTuning(!tuning)} pressed={tuning}>
          {tuning ? "Fechar ajustes" : "Ajustar viagem"}
        </Button>
      </div>

      {tuning && (
        <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm">
          <Controls prefs={prefs} update={update} />
        </div>
      )}

      <div className="mt-8">
        <TucSays>
          {top.score >= 75
            ? `Se fosse eu, iria para ${top.destination.name}.`
            : `Nada é perfeito para esse recorte. O mais próximo é ${top.destination.name}.`}
          {overBudget > 0 && ` ${overBudget} destinos passam do seu orçamento e perderam pontos.`}
        </TucSays>
      </div>

      <article className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm lg:grid lg:grid-cols-2">
        <Photo src={top.destination.gallery[0]} alt={top.destination.name} className="aspect-[4/3] lg:aspect-auto lg:min-h-full" sizes="(min-width: 1024px) 50vw, 100vw" priority />
        <div className="p-6">
          <div className="flex items-center gap-4">
            <Dial value={top.score} />
            <div>
              <h2 className="font-titulo text-3xl font-semibold">{top.destination.name}</h2>
              <p className="text-[#011e69]/75">{top.destination.tagline}</p>
              <p className="mt-1 font-semibold">≈ {brl(top.cost)} por pessoa</p>
            </div>
          </div>
          <h3 className="mt-6 mb-3 text-sm font-semibold tracking-wide text-[#b84209] uppercase">Por que recomendo</h3>
          <Why match={top} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="hot" onClick={() => go(`destino/${top.destination.id}`)}>
              Abrir {top.destination.name}
            </Button>
            {compareButton(top.destination.id, top.destination.name)}
          </div>
        </div>
      </article>

      {tips.length > 0 && (
        <ul className="mt-5 space-y-3 border-l-4 border-[#f97316] pl-5">
          {tips.map((t) => (
            <li key={t.text} className="flex flex-wrap items-center gap-3">
              <span>{t.text}</span>
              <Button variant="chip" onClick={() => (t.patch ? update(t.patch) : go(`destino/${t.destinationId}`))}>
                {t.action}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <h2 className="font-titulo mt-12 text-2xl font-semibold">Também combinam</h2>
      <ol className="mt-4 divide-y divide-[#011e69]/10">
        {shown.map((m) => {
          const d = m.destination;
          const best = [...m.criteria].sort((a, b) => b.score * b.weight - a.score * a.weight)[0];
          // Distance only counts as a warning when the traveller asked to stay close.
          const worst = m.criteria.filter((c) => c.weight >= 1).sort((a, b) => a.score - b.score)[0];
          return (
            <li key={d.id} className="py-5">
              <div className="flex gap-4">
                <button type="button" onClick={() => go(`destino/${d.id}`)} className={`shrink-0 cursor-pointer ${focusRing}`} aria-label={`Abrir ${d.name}`}>
                  <Photo src={d.gallery[0]} alt="" className="size-24 rounded-2xl sm:h-28 sm:w-44" sizes="11rem" />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-titulo text-xl font-semibold">
                      {d.name}
                      {d.hidden && <span className="ml-2 text-xs font-semibold tracking-wide text-[#b84209] uppercase">pouco óbvio</span>}
                    </h3>
                    <span className="font-semibold tabular-nums">{m.score}%</span>
                  </div>
                  <Meter value={m.score} label={`Compatibilidade de ${d.name}`} />
                  <p className="mt-2 text-sm">
                    {best.note}. {worst.score < 66 && <span className="text-[#b84209]">Atenção: {worst.note}.</span>}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="text-sm font-semibold">≈ {brl(m.cost)}</span>
                    {compareButton(d.id, d.name)}
                    <button type="button" onClick={() => setOpen(open === d.id ? null : d.id)} aria-expanded={open === d.id} className={`cursor-pointer text-sm font-semibold underline ${focusRing}`}>
                      Por quê?
                    </button>
                    <button type="button" onClick={() => go(`destino/${d.id}`)} className={`cursor-pointer text-sm font-semibold underline ${focusRing}`}>
                      Abrir
                    </button>
                  </div>
                </div>
              </div>
              {open === d.id && (
                <div className="mt-4">
                  <Why match={m} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {!all && (
        <Button variant="ghost" onClick={() => setAll(true)}>
          Ver os outros {rest.length - shown.length}
        </Button>
      )}

      {surprise && (
        <div className="mt-10">
          <TucSays>
            Você já ouviu falar de {surprise.destination.name}? {surprise.destination.tagline}.{" "}
            <button type="button" onClick={() => go(`destino/${surprise.destination.id}`)} className={`cursor-pointer underline ${focusRing}`}>
              Dá uma olhada
            </button>
          </TucSays>
        </div>
      )}

      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#011e69]/10 bg-white p-3 shadow-lg">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              <strong>{compare.map((id) => byId(id)!.name).join(" × ")}</strong>
              {compare.length < 2 && " · escolha mais um"}
            </p>
            <Button disabled={compare.length < 2} onClick={() => go("comparar")}>
              Comparar lado a lado
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

export function Compare({
  prefs,
  compare,
  toggleCompare,
}: {
  prefs: Prefs;
  compare: string[];
  toggleCompare: (id: string) => void;
}) {
  const matches = compare.map((id) => evaluate(byId(id)!, prefs));

  if (matches.length < 2) {
    return (
      <section className="mx-auto grid min-h-[50vh] max-w-2xl place-content-center gap-6 px-4">
        <TucSays>Escolha pelo menos dois destinos no Viajômetro e eu coloco lado a lado.</TucSays>
        <Button onClick={() => go("viajometro")}>Ir para o Viajômetro</Button>
      </section>
    );
  }

  const winner = [...matches].sort((a, b) => b.score - a.score)[0];
  const cheapest = [...matches].sort((a, b) => a.cost - b.cost)[0];
  const rows: [string, (m: Match) => string][] = [
    ["Custo estimado", (m) => brl(m.cost)],
    [`Clima em ${MONTHS[prefs.month]}`, (m) => `${m.destination.temps[prefs.month]} °C · ${m.destination.rain[prefs.month]} mm de chuva`],
    ["Distância", (m) => `${distanceKm(m.destination, prefs.origin).toLocaleString("pt-BR")} km`],
    ["Dias mínimos", (m) => String(m.destination.minDays)],
    ["Melhores meses", (m) => m.destination.bestMonths.map((i) => MONTHS[i].slice(0, 3)).join(", ")],
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <button type="button" onClick={() => go("viajometro")} className={`cursor-pointer text-sm font-semibold underline ${focusRing}`}>
        ← Voltar ao Viajômetro
      </button>
      <div className="mt-6">
        <TucSays>
          {winner.destination.name} combina mais com você.
          {cheapest !== winner && ` ${cheapest.destination.name} sai ${brl(winner.cost - cheapest.cost)} mais em conta.`}
        </TucSays>
      </div>
      <div className="relative mt-6 overflow-x-auto">
        <table className="w-full min-w-[30rem] table-fixed border-collapse text-left text-sm">
          <thead>
            <tr>
              <th className="w-32">
                <span className="sr-only">Critério</span>
              </th>
              {matches.map((m) => (
                <th key={m.destination.id} className="p-2 align-bottom">
                  <Photo src={m.destination.gallery[0]} alt="" className="aspect-[4/3] rounded-2xl" sizes="20rem" />
                  <p className="font-titulo mt-2 text-lg">{m.destination.name}</p>
                  <p className="font-titulo text-3xl tabular-nums">{m.score}%</p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matches[0].criteria.map((c, i) => (
              <tr key={c.key} className="border-t border-[#011e69]/10">
                <th scope="row" className="py-3 pr-2">
                  {c.label}
                </th>
                {matches.map((m) => (
                  <td key={m.destination.id} className="p-2 align-top">
                    {m.criteria[i].weight > 0 && <Meter value={m.criteria[i].score} label={`${c.label} em ${m.destination.name}`} />}
                    <p className="mt-1">{m.criteria[i].note}</p>
                  </td>
                ))}
              </tr>
            ))}
            {rows.map(([label, value]) => (
              <tr key={label} className="border-t border-[#011e69]/10">
                <th scope="row" className="py-3 pr-2">
                  {label}
                </th>
                {matches.map((m) => (
                  <td key={m.destination.id} className="p-2">
                    {value(m)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-[#011e69]/10">
              <td />
              {matches.map((m) => (
                <td key={m.destination.id} className="space-y-2 p-2 align-top">
                  <Button variant={m === winner ? "hot" : "ghost"} className="w-full" onClick={() => go(`destino/${m.destination.id}`)}>
                    Abrir<span className="sr-only"> {m.destination.name}</span>
                  </Button>
                  <button type="button" onClick={() => toggleCompare(m.destination.id)} className={`cursor-pointer text-sm underline ${focusRing}`}>
                    Remover
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
