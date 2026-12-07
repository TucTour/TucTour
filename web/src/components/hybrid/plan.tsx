"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { byId, MONTHS, ORIGINS, type Destination, type OriginId, type Vibe } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { brl, distanceKm, evaluate } from "@/lib/tuc/engine";
import { track } from "@/lib/tuc/track";
import { hasAffiliateId, mapsUrl, mercadoLivreUrl, MODES, productsFor, routeUrl, transportEstimate, type Mode } from "@/lib/tuc/trip";
import { bestSeason, COMFORT, costOf, similar, weather, type Comfort } from "@/lib/tuc/facts";
import { JourneyStage, type StageId } from "./journey";
import { KnownQuestion } from "./known-question";
import { useTrip } from "./state";
import { Button, field, focusRing, grade, Photo, TucSays } from "./ui";
import { Check, Heart } from "lucide-react";
import { CountUp } from "./effects";

const LEVELS: Record<Comfort, string> = { economico: "Econômico", medio: "Médio", conforto: "Conforto" };

/** H5: the three steps (when, what to do, how to get there) and then the decision, all on the city page. */
export function Plan({ destination: d, active, fazerExtra }: { destination: Destination; active: StageId | null; fazerExtra?: ReactNode }) {
  const { prefs, update, saved, toggleSaved, compare, toggleCompare, chosen, choose, picks, togglePick, mode, setMode, people, setPeople } = useTrip();
  const [comfort, setComfort] = useState<Comfort>("medio");
  const world = worldById(d.id);
  const match = evaluate(d, prefs);
  const stay = costOf(d, prefs, comfort, people).stay;
  const transport = transportEstimate(d, prefs.origin, mode, people) * people;
  const total = transport + stay;
  const here = chosen === d.id;
  const marked = picks[d.id] ?? [];
  const attractions = world
    ? world.scenes.map((s) => ({ name: s.title, detail: [s.duration, s.price, s.when].filter(Boolean).join(" · "), scene: s.id }))
    : d.attractions.map((a) => ({ name: a.name, detail: a.text, scene: "" }));
  const mainVibes = (Object.keys(d.vibes) as Vibe[]).filter((v) => d.vibes[v] === 3);
  const rows: [string, number][] = [
    [`Transporte de ${MODES[mode].toLowerCase()} (ida e volta)`, transport],
    [`Hospedagem e dia a dia (${prefs.days} dias)`, stay],
  ];

  return (
    <div>
      <JourneyStage id="quando" index={1} tone="areia" active={active === "quando"} kicker="Etapa 1 · Quando ir" title={`A época certa para ${d.name}`} lede="Toque em um mês para ver a nota e o clima. As barras escuras são os melhores meses.">
        <div>
          <div className="mt-3 grid grid-cols-12 items-end gap-1" role="group" aria-label="Nota mês a mês">
            {MONTHS.map((m, i) => {
              const score = evaluate(d, { ...prefs, month: i }).score;
              return (
                <button key={m} type="button" onClick={() => update({ month: i })} aria-pressed={i === prefs.month} className={`cursor-pointer text-center ${focusRing}`}>
                  <span className="sr-only">{m}: nota {grade(score)}</span>
                  <span aria-hidden className="flex h-28 items-end">
                    <span className={`block w-full rounded-t-md ${i === prefs.month ? "bg-brasa" : d.bestMonths.includes(i) ? "bg-mata" : "bg-mata/25"}`} style={{ height: `${score}%` }} />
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
      </JourneyStage>

      <JourneyStage id="fazer" index={2} tone="mata" active={active === "fazer"} backdrop={{ src: world?.arrival.media.src ?? d.gallery[0], alt: "" }} kicker="Etapa 2 · O que fazer" title={`Dentro de ${d.name}`} lede={world?.arrival.line ?? d.tagline}>
        {fazerExtra}
      <div>
        <h3 className="font-titulo text-2xl font-semibold">Marque o que quer fazer</h3>
        <p className="text-sm">Exemplos ilustrativos, escritos à mão, sem fonte oficial.</p>
        {attractions.length ? (
          <ul className="mt-3 divide-y divide-white/15">
            {attractions.map((a) => (
              <li key={a.name} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={marked.includes(a.name)} onChange={() => togglePick(d.id, a.name)} className="mt-1 size-5 shrink-0" />
                  <span>
                    <span className="block font-semibold">{a.name}</span>
                    <span className="block text-sm">{a.detail}</span>
                  </span>
                </label>
                {a.scene && (
                  <Link href={`/viajometro/destino/${d.id}/${a.scene}`} className={`font-semibold underline ${focusRing}`}>
                    Ver cena<span className="sr-only"> {a.name}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-xl border border-mata/10 bg-white p-4 text-mata">Ainda não temos atrações cadastradas para {d.name}.</p>
        )}
      </div>

      </JourneyStage>

      <JourneyStage id="chegar" index={3} tone="argila" active={active === "chegar"} kicker="Etapa 3 · Como chegar" title={`Rumo a ${d.name}`} lede="Escolha de onde sai e como vai. O custo se ajusta na hora.">
      <div>
        <h3 className="font-titulo text-2xl font-semibold">Saindo de onde?</h3>
        <div className="mt-3 grid max-w-xl grid-cols-2 gap-3 text-sm">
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
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Forma de chegar">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <Button key={m} variant="chip" pressed={mode === m} onClick={() => setMode(m)}>
              {MODES[m]} · ~{brl(transportEstimate(d, prefs.origin, m, people))}*
            </Button>
          ))}
        </div>
        <p className="mt-2 text-sm">
          {distanceKm(d, prefs.origin).toLocaleString("pt-BR")} km em linha reta de {ORIGINS[prefs.origin].name}. Valores por pessoa, ida e volta, estimados
          pela distância: não são tarifa nem disponibilidade.
        </p>
        <p className="mt-2 flex flex-wrap gap-4 text-sm font-semibold">
          <a href={routeUrl(d, prefs.origin, mode)} target="_blank" rel="noopener noreferrer" className={`underline ${focusRing}`}>
            Pesquisar {MODES[mode].toLowerCase()} até {d.name}<span className="sr-only"> (abre em nova aba)</span>
          </a>
          <a href={mapsUrl(d)} target="_blank" rel="noopener noreferrer" className={`underline ${focusRing}`}>
            Abrir {d.name} no Google Maps<span className="sr-only"> (abre em nova aba)</span>
          </a>
        </p>
      </div>

      <div>
          <h3 className="font-titulo text-xl font-semibold">Quanto custa</h3>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Perfil de gasto">
            {(Object.keys(COMFORT) as Comfort[]).map((level) => (
              <Button key={level} variant="chip" pressed={comfort === level} onClick={() => setComfort(level)}>{LEVELS[level]}</Button>
            ))}
          </div>
          <dl className="mt-3 space-y-1 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3"><dt>{label}</dt><dd>~{brl(value)}</dd></div>
            ))}
            <div className="flex justify-between gap-3 border-t border-mata/20 pt-1 font-semibold">
              <dt>Total para {people} ({MODES[mode].toLowerCase()})</dt><dd><CountUp value={total} format={(n) => `~${brl(Math.round(n))}*`} /></dd>
            </div>
          </dl>
      </div>
      </JourneyStage>

      <section id="planejar" aria-labelledby="planejar-titulo" className="mx-auto max-w-6xl scroll-mt-28 space-y-10 px-4 py-16">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-urucum uppercase">Decisão</p>
        <h2 id="planejar-titulo" className="font-titulo mt-2 text-4xl leading-[1.05] font-semibold sm:text-5xl">Planejar a viagem</h2>
        <p className="mt-2 text-mata/75">Resumo prático: o que você precisa para decidir.</p>
        <dl className="mt-8 grid grid-cols-2 gap-y-6 border-y border-mata/12 py-6 sm:grid-cols-4 sm:divide-x sm:divide-mata/12">
          {[
            ["Nota do Viajômetro", grade(match.score)],
            ["Melhor época", bestSeason(d)],
            ["Custo médio", `~${brl(match.cost)}*`],
            ["Duração mínima", `${d.minDays} dias`],
          ].map(([label, value]) => (
            <div key={label} className="sm:px-6 sm:first:pl-0">
              <dt className="text-xs font-semibold tracking-wide text-mata/70 uppercase">{label}</dt>
              <dd className="font-titulo mt-1 text-2xl font-semibold sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 border-l-4 border-brasa py-1 pl-5" aria-live="polite">
          {here ? (
            <>
              <p className="font-semibold"><Check className="mr-1.5 inline size-5" aria-hidden />{d.name} é o destino da sua viagem</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div><dt className="inline font-semibold">Saindo de: </dt><dd className="inline">{ORIGINS[prefs.origin].name}, de {MODES[mode].toLowerCase()}, para {people} {people === 1 ? "pessoa" : "pessoas"}</dd></div>
                <div><dt className="inline font-semibold">Atrações: </dt><dd className="inline">{marked.length ? marked.join(", ") : "nenhuma marcada ainda"}</dd></div>
                <div><dt className="inline font-semibold">Estimativa: </dt><dd className="inline">~{brl(total)}* no total</dd></div>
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
      </div>

      <div>
        <h3 className="font-titulo text-2xl font-semibold">Para levar</h3>
        <p className="mt-1 max-w-3xl text-sm text-mata/75">
          Sugestões pelo clima de {MONTHS[prefs.month]} e pelo estilo do destino. Cada uma abre a busca no Mercado Livre
          {hasAffiliateId ? "; podemos receber uma comissão, sem custo extra para você" : ""}. Não mudam a nota nem a ordem.
        </p>
        <ul className="mt-4 divide-y divide-mata/12 border-y border-mata/12">
          {productsFor(d, prefs.month).map((p) => (
            <li key={p.term} className="grid items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[14rem_1fr_auto]">
              <p className="font-semibold first-letter:uppercase">{p.term}</p>
              <p className="text-sm text-mata/75">{p.why}</p>
              <a
                href={mercadoLivreUrl(p.term)}
                target="_blank"
                rel={hasAffiliateId ? "sponsored noopener noreferrer" : "noopener noreferrer"}
                onClick={() => track("clique_afiliado", { destino: d.id })}
                className={`inline-flex items-center gap-1 text-sm font-semibold text-urucum underline ${focusRing}`}
              >
                Buscar no Mercado Livre<span className="sr-only">: {p.term} (abre em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="hot" pressed={saved.includes(d.id)} onClick={() => toggleSaved(d.id)}><Heart className="mr-1.5 inline size-4" fill={saved.includes(d.id) ? "currentColor" : "none"} aria-hidden />Quero ir</Button>
        <Button variant="ghost" pressed={compare.includes(d.id)} onClick={() => toggleCompare(d.id)}>Comparar com outro</Button>
        <Link href="/viajometro/destinos" onClick={() => update({ vibes: mainVibes })} className={`font-semibold underline ${focusRing}`}>Ver destinos parecidos</Link>
        <a href="#chegada" className={`font-semibold underline ${focusRing}`}>Rever a visita</a>
      </div>
      <KnownQuestion destinationId={d.id} />

      <div>
        <h3 className="font-titulo text-2xl font-semibold">Também combinam</h3>
        <ul className="mt-4 grid gap-5 sm:grid-cols-3">
          {similar(d, prefs).map((m) => (
            <li key={m.destination.id}>
              <Photo src={m.destination.gallery[0]} alt="" className="aspect-[4/3] rounded-lg" sizes="24rem" />
              <div className="pt-3">
                <p className="font-titulo text-xl font-semibold">{m.destination.name}, {m.destination.uf}</p>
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
    </div>
  );
}
