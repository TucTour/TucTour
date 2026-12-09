"use client";

import Image from "next/image";
import Link from "next/link";
import { MONTHS, type Destination, type Vibe } from "@/data/tuc/destinations";
import { byId, originOf } from "@/lib/tuc/catalog";
import { brl, BUDGET_RANGE, perPerson } from "@/lib/tuc/engine";
import { PeakAlert } from "./peak-alert";
import { weather } from "@/lib/tuc/facts";
import { track } from "@/lib/tuc/track";
import { MODES, routeUrl } from "@/lib/tuc/trip";
import { BudgetStatus } from "./budget-status";
import { Itinerary } from "./itinerary";
import { KnownQuestion } from "./known-question";
import { useTrip } from "./state";
import { useBudget } from "./use-budget";
import { useProducts } from "./use-products";
import { useRanking } from "./use-ranking";
import { Button, focusRing, grade, Photo } from "./ui";
import { Check } from "lucide-react";

/** Step 4: everything planned in one place, answering "does this trip fit?". */
export function Summary({ d, go }: { d: Destination; go: (step: number) => void }) {
  const { prefs, update, compare, toggleCompare, chosen, choose, picks, mode, people, comfort } = useTrip();
  // Secondary content: on a failure it is left out rather than shown broken.
  const similar = useRanking({ prefs, similarTo: d.id, limit: 3 }).matches ?? [];
  const ranked = useRanking({ prefs, ids: [d.id], withMonths: true }).matches?.[0];
  const { options, error, retry } = useBudget({ destination: d.id, origin: prefs.origin, days: prefs.days, people, comfort, budget: perPerson(prefs) });
  const budget = options?.[mode];
  const bring = useProducts(d.id, prefs.month);
  const marked = picks[d.id] ?? [];
  const here = chosen === d.id;
  const mainVibes = (Object.keys(d.vibes) as Vibe[]).filter((v) => d.vibes[v] === 3);
  const edit = (step: number, label: string) => <button type="button" onClick={() => go(step)} className={`cursor-pointer text-sm font-semibold underline ${focusRing}`}>{label}</button>;
  const cover = d.gallery[0];

  return (
    <section aria-labelledby="resumo-titulo" className="bg-louca">
      <div className="relative isolate overflow-hidden bg-mata-fundo text-white">
        <Image src={cover} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-45" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-mata-fundo via-mata-fundo/60 to-mata-fundo/40" />
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="text-sm font-semibold text-sol">Etapa 4, resumo da viagem</p>
          <h1 id="resumo-titulo" className="font-titulo mt-2 text-5xl leading-[1.02] font-semibold sm:text-7xl">{d.name}, {d.uf}</h1>
          <p className="mt-3 text-lg"><span className="capitalize">{MONTHS[prefs.month]}</span> · {prefs.days} dias · {people} {people === 1 ? "pessoa" : "pessoas"} · saindo de {originOf(prefs.origin).name}</p>
          <div className="mt-4 max-w-2xl"><PeakAlert match={ranked} dark /></div>
          <dl className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div><dt className="text-sm text-white/75">Quanto vai custar?</dt><dd className="font-titulo text-3xl font-semibold">{budget ? `~${brl(budget.total)}` : "…"}</dd><dd className="text-sm text-white/75">{budget?.partial ? "estimado, sem atividades" : "estimado"}</dd></div>
            <div><dt className="text-sm text-white/75">O que vou conhecer?</dt><dd className="font-titulo text-3xl font-semibold">{marked.length} {marked.length === 1 ? "lugar" : "lugares"}</dd><dd className="text-sm text-white/75">{marked.length ? "marcados por você" : "nenhum marcado ainda"}</dd></div>
            <div><dt className="text-sm text-white/75">Como vou chegar?</dt><dd className="font-titulo text-3xl font-semibold">{MODES[mode]}</dd><dd className="text-sm text-white/75">{budget ? `~${brl(budget.each)} por pessoa` : "…"}</dd></div>
            <div><dt className="text-sm text-white/75">Cabe no orçamento?</dt><dd className={`font-titulo text-3xl font-semibold ${budget && !budget.fits ? "text-[#ffb59a]" : "text-sol"}`}>{budget ? (budget.fits ? "Cabe" : "Passa") : "…"}</dd><dd className="text-sm text-white/75">{budget ? `${budget.fits ? `sobram ~${brl(budget.difference * people)}` : `faltam ~${brl(-budget.difference * people)}`} no total` : "…"}</dd></div>
          </dl>
        </div>
      </div>
      <div aria-hidden className="azulejo-faixa" />

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-12">
          <div>
            <div className="flex items-baseline justify-between gap-3"><h2 className="font-titulo text-3xl font-semibold text-anil">Seu roteiro</h2>{edit(1, "Editar roteiro")}</div>
            <div className="mt-4"><Itinerary d={d} /></div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-3"><h2 className="font-titulo text-3xl font-semibold text-anil">Como chegar</h2>{edit(2, "Mudar transporte")}</div>
            <p className="mt-3">{MODES[mode]} saindo de {originOf(prefs.origin).name}, para {people} {people === 1 ? "pessoa" : "pessoas"}: {budget ? `~${brl(budget.each)} por pessoa, ida e volta (estimativa)` : "valor estimado a caminho"}. Tempo de viagem: sem dado.</p>
            <a href={routeUrl(d, prefs.origin, mode)} target="_blank" rel="noopener noreferrer" className={`mt-2 inline-block text-sm font-semibold underline ${focusRing}`}>
              Pesquisar {MODES[mode].toLowerCase()} até {d.name}<span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>

          {/* Secondary content: on a failure it is left out rather than shown broken. */}
          {bring && (
          <div>
            <h2 className="font-titulo text-3xl font-semibold text-anil">Para levar</h2>
            <p className="mt-1 max-w-3xl text-sm text-mata/75">
              Sugestões pelo clima de {MONTHS[prefs.month]} ({weather(d, prefs.month)}) e pelo estilo do destino. Cada uma abre a busca no Mercado Livre
              {bring.affiliate ? "; podemos receber uma comissão, sem custo extra para você" : ""}. Não mudam a nota nem a ordem.
            </p>
            <ul className="mt-4 divide-y divide-mata/12 border-y border-mata/12">
              {bring.products.map((p) => (
                <li key={p.term} className="grid items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[14rem_1fr_auto]">
                  <p className="font-semibold first-letter:uppercase">{p.term}</p>
                  <p className="text-sm text-mata/75">{p.why}</p>
                  <a href={p.url} target="_blank" rel={bring.affiliate ? "sponsored noopener noreferrer" : "noopener noreferrer"} onClick={() => track("clique_afiliado", { destino: d.id })} className={`text-sm font-semibold text-urucum underline ${focusRing}`}>
                    Buscar no Mercado Livre<span className="sr-only">: {p.term} (abre em nova aba)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-[calc(var(--shell-h,4rem)+4rem)] lg:self-start" aria-label="Orçamento e decisão">
          <div className="rounded-2xl bg-white p-5">
            <h2 className="font-titulo text-2xl font-semibold text-anil">Orçamento</h2>
            {!budget && <div className="mt-3 text-sm"><BudgetStatus error={error} retry={retry} /></div>}
            {budget && (
            <dl className="mt-3 space-y-2 text-sm">
              {budget.lines.map((l) => (
                <div key={l.label} className="flex justify-between gap-4"><dt>{l.label}</dt><dd className={`shrink-0 ${l.value === null ? "text-mata/60" : "font-semibold"}`}>{l.value === null ? "sem valor disponível" : `~${brl(l.value)}`}</dd></div>
              ))}
              <div className="flex justify-between gap-4 border-t border-mata/15 pt-2 font-semibold"><dt>Total estimado{budget.partial ? " (sem atividades)" : ""}</dt><dd>~{brl(budget.total)}</dd></div>
              <div className="flex justify-between gap-4"><dt>Seu orçamento</dt><dd>{brl(prefs.budget)} no total</dd></div>
              <div className="flex justify-between gap-4"><dt>Estimativa por pessoa</dt><dd>~{brl(budget.perPerson)}</dd></div>
              <div className="flex justify-between gap-4 font-semibold"><dt>{budget.fits ? "Sobra" : "Falta"}</dt><dd className={budget.fits ? "text-folha" : "text-urucum"}>~{brl(Math.abs(budget.difference * people))} no total</dd></div>
            </dl>
            )}
            <p className="mt-3 text-xs text-mata/65">Transporte e hospedagem são estimativas pela distância e pelo custo médio do destino. Não somamos o que não temos: atividades ficam de fora até haver valores.</p>
            <label className="mt-4 block text-sm">
              Ajustar o orçamento da viagem: <strong>{brl(prefs.budget)}</strong>
              <input type="range" {...BUDGET_RANGE} value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className="mt-2 w-full accent-urucum" />
            </label>
          </div>

          <div className="border-l-4 border-brasa py-1 pl-5" aria-live="polite">
            {here ? (
              <>
                <p className="font-semibold"><Check className="mr-1.5 inline size-5" aria-hidden />{d.name} é o destino da sua viagem</p>
                <dl className="mt-2 space-y-1 text-sm">
                  <div><dt className="inline font-semibold">Saindo de: </dt><dd className="inline">{originOf(prefs.origin).name}, de {MODES[mode].toLowerCase()}, para {people} {people === 1 ? "pessoa" : "pessoas"}</dd></div>
                  <div><dt className="inline font-semibold">Atrações: </dt><dd className="inline">{marked.length ? marked.join(", ") : "nenhuma marcada ainda"}</dd></div>
                </dl>
                <Link href="/viajometro/destinos" className={`mt-3 inline-block text-sm font-semibold underline ${focusRing}`}>Trocar destino</Link>
              </>
            ) : (
              <>
                <p>{chosen ? `Sua viagem é para ${byId(chosen)?.name}.` : "Você ainda não escolheu o destino da viagem."}</p>
                <Button variant="hot" className="mt-2" onClick={() => choose(d.id)}>{chosen ? `Trocar para ${d.name}` : `Escolher ${d.name}`}</Button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="ghost" pressed={compare.includes(d.id)} onClick={() => toggleCompare(d.id)}>Comparar com outro</Button>
          </div>
          <Link href="/viajometro/destinos" onClick={() => update({ vibes: mainVibes })} className={`inline-block text-sm font-semibold underline ${focusRing}`}>Ver destinos parecidos</Link>
          <KnownQuestion destinationId={d.id} />
        </aside>
      </div>

      {similar.length > 0 && <div className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="font-titulo text-2xl font-semibold text-anil">Também combinam</h2>
        <ul className="mt-4 grid gap-5 sm:grid-cols-3">
          {similar.map((m) => (
            <li key={m.destination.id}>
              <Photo src={m.destination.gallery[0]} alt="" className="aspect-[4/3] rounded-lg" sizes="24rem" />
              <div className="pt-3">
                <p className="font-titulo text-xl font-semibold">{m.destination.name}, {m.destination.uf}</p>
                <p className="text-sm">Nota {grade(m.score)} · ~{brl(m.cost)}</p>
                <Link href={`/viajometro/destino/${m.destination.id}`} className={`text-sm font-semibold underline ${focusRing}`}>Abrir<span className="sr-only"> {m.destination.name}</span></Link>
              </div>
            </li>
          ))}
        </ul>
      </div>}
    </section>
  );
}
