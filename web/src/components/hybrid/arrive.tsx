"use client";

import { PageCover, coverTitle, kicker } from "./cover";
import type { ReactNode } from "react";
import { type Destination, type OriginId } from "@/data/tuc/destinations";
import { allOrigins, originOf } from "@/lib/tuc/catalog";
import { brl } from "@/lib/tuc/engine";
import type { Comfort } from "@/lib/tuc/facts";
import { mapsUrl, MODES, routeUrl, type Mode } from "@/lib/tuc/trip";
import { BudgetStatus } from "./budget-status";
import { CountUp } from "./effects";
import { useTrip } from "./state";
import { focusRing, Field, Select } from "./ui";
import { useBudget } from "./use-budget";
import { ArrowRight, Bus, Car, Check, MapPin, Plane, Users } from "lucide-react";

const LEVELS: Record<Comfort, string> = { economico: "Econômico", medio: "Médio", conforto: "Conforto" };
const ICONS: Record<Mode, ReactNode> = { aviao: <Plane className="size-6" aria-hidden />, onibus: <Bus className="size-6" aria-hidden />, carro: <Car className="size-6" aria-hidden /> };
const NOTES: Record<Mode, [string, string]> = {
  aviao: ["Ganha tempo em distâncias longas.", "O preço muda muito com a data e a antecedência."],
  onibus: ["Costuma ser a opção mais em conta.", "A viagem é longa e depende das linhas existentes."],
  carro: ["Liberdade para parar e para visitar os arredores; o custo se divide entre quem vai.", "Exige dirigir e pagar combustível e pedágios."],
};

/** Step 3: compare how to get there and watch the budget follow the choice. */
export function Arrive({ d, onNext }: { d: Destination; onNext: () => void }) {
  const { prefs, update, mode, setMode, people, setPeople, comfort, setComfort } = useTrip();
  const { options, error, retry } = useBudget({ destination: d.id, origin: prefs.origin, days: prefs.days, people, comfort, budget: prefs.budget });
  const budget = options?.[mode];

  return (
    <section aria-labelledby="chegar-titulo" className="bg-louca">
      <PageCover>
        <p className={kicker}>Etapa 3, como chegar</p>
        <h1 id="chegar-titulo" className={coverTitle}>Rumo a {d.name}</h1>
        <p className="mt-2 max-w-2xl text-white/90">Escolha de onde sai e como vai. O orçamento se ajusta na hora.</p>
        <div className="mt-4 grid max-w-xl grid-cols-2 gap-1.5 rounded-2xl bg-white p-2 shadow-xl">
          <Field name="Saindo de" icon={MapPin}>
            <Select bare value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })}>
              {allOrigins().map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </Select>
          </Field>
          <Field name="Pessoas" icon={Users}>
            <Select bare value={people} onChange={(e) => setPeople(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
          </Field>
        </div>
      </PageCover>

      <div className="mx-auto max-w-6xl px-4 pb-16">
      <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3" aria-label="Formas de chegar">
        {(Object.keys(MODES) as Mode[]).map((m) => {
          const option = options?.[m];
          const on = mode === m;
          return (
            <li key={m} className="flex">
              <article className={`flex w-full flex-col rounded-2xl border bg-white p-5 transition-shadow ${on ? "border-anil shadow-lg ring-1 ring-anil" : "border-mata/10"}`}>
                <div className="flex items-center justify-between text-mata">{ICONS[m]}<span className="rounded-full bg-mata/8 px-2.5 py-0.5 text-xs font-semibold">Estimativa</span></div>
                <h2 className="font-titulo mt-3 text-3xl font-semibold">{MODES[m]}</h2>
                <p className="font-titulo mt-2 text-4xl font-semibold tabular-nums">{option ? `~${brl(option.each)}` : "…"}<span className="font-sans text-sm font-normal text-mata/70"> por pessoa, ida e volta</span></p>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex justify-between gap-2"><dt className="text-mata/70">Para {people}</dt><dd className="font-semibold">{option ? `~${brl(option.each * people)}` : "…"}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-mata/70">{m === "aviao" ? "Distância em linha reta" : "Distância por estrada (estimada)"}</dt><dd className="font-semibold">{option ? `${option.distanceKm.toLocaleString("pt-BR")} km` : "…"}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-mata/70">Tempo de viagem</dt><dd className="text-mata/60">sem dado</dd></div>
                </dl>
                <ul className="mt-3 space-y-1 text-sm text-mata/80">
                  <li><span className="font-semibold text-folha">+</span> {NOTES[m][0]}</li>
                  <li><span className="font-semibold text-urucum">−</span> {NOTES[m][1]}</li>
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
                  <button type="button" aria-pressed={on} onClick={() => setMode(m)} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${on ? "bg-anil text-white" : "border border-mata/25 hover:bg-louca"} ${focusRing}`}>
                    {on && <Check className="size-4" aria-hidden />} {on ? "Escolhido" : `Ir de ${MODES[m].toLowerCase()}`}
                  </button>
                  <a href={routeUrl(d, prefs.origin, m)} target="_blank" rel="noopener noreferrer" className={`text-sm font-semibold underline ${focusRing}`}>
                    Pesquisar {MODES[m].toLowerCase()} até {d.name}<span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 max-w-3xl text-sm text-mata/70">
        Valores estimados pela distância em linha reta de {originOf(prefs.origin).name}: não são tarifa nem disponibilidade. A pesquisa abre a busca real, onde você vê preços e horários de verdade.{" "}
        <a href={mapsUrl(d)} target="_blank" rel="noopener noreferrer" className={`font-semibold underline ${focusRing}`}>Abrir {d.name} no Google Maps<span className="sr-only"> (abre em nova aba)</span></a>
      </p>

      <div className="mt-10 grid gap-6 rounded-2xl bg-mata-fundo p-6 text-white sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h2 className="font-titulo text-2xl font-semibold">Quanto isso muda o orçamento</h2>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Perfil de gasto">
            {(Object.keys(LEVELS) as Comfort[]).map((level) => (
              <button key={level} type="button" aria-pressed={comfort === level} onClick={() => setComfort(level)} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${comfort === level ? "border-sol bg-sol text-mata" : "border-white/40 hover:bg-white/10"} ${focusRing}`}>{LEVELS[level]}</button>
            ))}
          </div>
          <dl className="mt-4 space-y-1 text-sm">
            {budget?.lines.map((l) => (
              <div key={l.label} className="flex justify-between gap-4"><dt>{l.label}</dt><dd>{l.value === null ? "sem valor disponível" : `~${brl(l.value)}`}</dd></div>
            ))}
          </dl>
        </div>
        <div className="lg:text-right">
          {!budget && <BudgetStatus error={error} retry={retry} />}
          {budget && (
          <>
          <p className="text-sm text-white/75">Total estimado para {people} {people === 1 ? "pessoa" : "pessoas"}{budget.partial ? ", sem atividades" : ""}</p>
          <p className="font-titulo text-5xl font-semibold"><CountUp value={budget.total} format={(n) => `~${brl(Math.round(n))}`} /></p>
          <p className="mt-1 text-sm" aria-live="polite">
            {budget.fits ? `Cabe: sobram ~${brl(budget.difference)} por pessoa` : `Passa ~${brl(-budget.difference)} por pessoa`} do orçamento de {brl(prefs.budget)}.
          </p>
          </>
          )}
          <button type="button" onClick={onNext} className={`group mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-urucum px-6 py-3 font-semibold text-white transition-colors hover:bg-urucum-escuro ${focusRing}`}>
            Ver o resumo da viagem <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
      </div>
    </section>
  );
}
