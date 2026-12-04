"use client";

import type { ReactNode } from "react";
import { MONTHS, PROFILES, type Destination, type Pick, type Profile } from "@/data/tuc/destinations";
import { alternatives, brl, evaluate, tripCost, type Prefs } from "@/lib/tuc/engine";
import { KnownQuestion } from "./known-question";
import { Button, Dial, focusRing, go, Meter, Photo, TucSays } from "./ui";

type Section = "atracoes" | "gastronomia" | "historia" | "clima";

const TITLES: Record<Section, string> = {
  atracoes: "O que ver",
  gastronomia: "À mesa",
  historia: "História e cultura",
  clima: "Clima e custo",
};

/** What each traveller sees first. */
const ORDER: Record<Profile, Section[]> = {
  casal: ["gastronomia", "atracoes", "historia", "clima"],
  familia: ["atracoes", "clima", "gastronomia", "historia"],
  amigos: ["atracoes", "gastronomia", "clima", "historia"],
  solo: ["historia", "atracoes", "gastronomia", "clima"],
};

const TAG: Record<Profile, string> = {
  casal: "Bom para casal",
  familia: "Bom com crianças",
  amigos: "Bom em grupo",
  solo: "Bom para ir só",
};

export function DestinationView({
  destination: d,
  prefs,
  update,
  saved,
  toggleSaved,
  compare,
  toggleCompare,
}: {
  destination: Destination;
  prefs: Prefs;
  update: (patch: Partial<Prefs>) => void;
  saved: boolean;
  toggleSaved: () => void;
  compare: string[];
  toggleCompare: (id: string) => void;
}) {
  const match = evaluate(d, prefs);
  const cost = tripCost(d, prefs);
  const tips = alternatives(d, prefs);

  const forMe = (item: Pick) => item.for?.includes(prefs.profile) ?? false;
  const sorted = <T extends Pick>(list: T[]) => [...list].sort((a, b) => Number(forMe(b)) - Number(forMe(a)));
  const tag = (item: Pick) =>
    forMe(item) && <span className="ml-2 text-xs font-semibold tracking-wide text-[#b84209] uppercase">{TAG[prefs.profile]}</span>;

  const content: Record<Section, ReactNode> = {
    atracoes: (
      <ul className="divide-y divide-[#011e69]/10">
        {sorted(d.attractions).map((a) => (
          <li key={a.name} className="py-3">
            <p className="font-semibold">
              {a.name}
              {tag(a)}
            </p>
            <p>{a.text}</p>
          </li>
        ))}
      </ul>
    ),
    gastronomia: (
      <div className="gap-6 sm:flex">
        <Photo src={d.gallery[1]} alt={`${d.name}, outro ângulo`} className="mb-4 aspect-[4/3] rounded-2xl sm:mb-0 sm:w-2/5" sizes="(min-width: 640px) 25rem, 100vw" />
        <ul className="flex-1 space-y-4">
          {sorted(d.food).map((f) => (
            <li key={f.name}>
              <p className="font-semibold">
                {f.name}
                {tag(f)}
              </p>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    ),
    historia: (
      <div className="space-y-4">
        <p className="font-titulo text-xl leading-relaxed">{d.story}</p>
        <p>{d.culture}</p>
        {d.gallery[2] && <Photo src={d.gallery[2]} alt={`Paisagem de ${d.name}`} className="aspect-[21/9] rounded-2xl" sizes="(min-width: 1024px) 45rem, 100vw" />}
      </div>
    ),
    clima: (
      <>
        <p className="mb-4">
          Em {MONTHS[prefs.month]}: média de <strong>{d.temps[prefs.month]} °C</strong> e {d.rain[prefs.month]} mm de chuva. Toque num mês para simular.
        </p>
        <div className="grid grid-cols-12 items-end gap-1" role="group" aria-label="Quanto o destino combina com você em cada mês">
          {MONTHS.map((m, i) => {
            const score = evaluate(d, { ...prefs, month: i }).score;
            return (
              <button key={m} type="button" onClick={() => update({ month: i })} aria-pressed={i === prefs.month} className={`cursor-pointer text-center ${focusRing}`}>
                <span className="sr-only">
                  {m}: {score}%, {d.temps[i]} graus
                </span>
                <span aria-hidden className="block text-[11px] tabular-nums">{d.temps[i]}°</span>
                <span aria-hidden className="mt-1 flex h-28 items-end">
                  <span className={`block w-full rounded-t-md ${i === prefs.month ? "bg-[#f97316]" : d.bestMonths.includes(i) ? "bg-[#011e69]" : "bg-[#011e69]/25"}`} style={{ height: `${score}%` }} />
                </span>
                <span aria-hidden className="mt-1 block text-[11px] uppercase">{m.slice(0, 1)}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-[#011e69]/70">Barras: Viajômetro mês a mês. Escuras são a melhor época.</p>
        <dl className="mt-6 max-w-sm space-y-1">
          <div className="flex justify-between">
            <dt>Transporte (ida e volta)</dt>
            <dd>{brl(cost.transport)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{prefs.days} dias de estadia</dt>
            <dd>{brl(cost.stay)}</dd>
          </div>
          <div className="flex justify-between border-t border-[#011e69]/20 pt-1 font-semibold">
            <dt>Por pessoa</dt>
            <dd>{brl(cost.total)}</dd>
          </div>
        </dl>
      </>
    ),
  };

  const order = ORDER[prefs.profile];

  return (
    <article>
      {/* Solid colour behind the photo keeps the white title readable if the image fails. */}
      <div className="relative isolate bg-[#011038]">
        <Photo src={d.gallery[0]} alt={d.name} className="h-[55vh] min-h-80" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-[#011038]/90 via-[#011038]/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-6 text-white">
          <button type="button" onClick={() => window.history.back()} className={`mb-3 cursor-pointer text-sm font-semibold underline ${focusRing}`}>
            ← Voltar
          </button>
          <p className="text-sm font-semibold tracking-wide uppercase">
            {d.region} · {d.uf}
          </p>
          <h1 className="font-titulo text-4xl font-semibold sm:text-6xl">{d.name}</h1>
          <p className="mt-1 text-lg text-white/90">{d.tagline}</p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold">Montado para:</span>
          {(Object.keys(PROFILES) as Profile[]).map((p) => (
            <Button key={p} variant="chip" pressed={prefs.profile === p} onClick={() => update({ profile: p })}>
              {PROFILES[p]}
            </Button>
          ))}
        </div>

        <div className="mt-6">
          <TucSays>{d.intro[prefs.profile]}</TucSays>
        </div>

        <div className="mt-8 gap-12 lg:grid lg:grid-cols-[1fr_18rem]">
          <div className="min-w-0">
            <nav aria-label="Seções do destino" className="flex flex-wrap gap-x-5 gap-y-2 border-y border-[#011e69]/10 py-3">
              {order.map((s) => (
                <button key={s} type="button" onClick={() => document.getElementById(s)?.scrollIntoView({ behavior: "smooth" })} className={`cursor-pointer text-sm font-semibold hover:text-[#b84209] ${focusRing}`}>
                  {TITLES[s]}
                </button>
              ))}
            </nav>
            {order.map((s) => (
              <section key={s} id={s} aria-labelledby={`${s}-title`} className="scroll-mt-32 pt-10">
                <h2 id={`${s}-title`} className="font-titulo mb-4 text-2xl font-semibold">
                  {TITLES[s]}
                </h2>
                {content[s]}
              </section>
            ))}
          </div>

          <div className="mt-10 lg:mt-0">
            <div className="space-y-4 rounded-3xl bg-white p-5 shadow-sm lg:sticky lg:top-24">
              <div className="flex items-center gap-3">
                <Dial value={match.score} />
                <p className="text-sm font-semibold">combina com a sua viagem de {MONTHS[prefs.month]}</p>
              </div>
              {match.criteria.map((c) => (
                <div key={c.key}>
                  <p className="mb-1 text-xs">{c.note}</p>
                  {c.weight > 0 && <Meter value={c.score} label={c.label} />}
                </div>
              ))}
              <p className="font-titulo text-2xl font-semibold">
                ≈ {brl(cost.total)}
                <span className="block font-sans text-xs font-normal">
                  por pessoa, {prefs.days} dias
                </span>
              </p>
              <Button variant="hot" className="w-full" pressed={saved} onClick={toggleSaved}>
                {saved ? "♥ Na sua lista de vontades" : "Quero ir"}
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  if (!compare.includes(d.id)) toggleCompare(d.id);
                  go("viajometro");
                }}
              >
                Comparar no Viajômetro
              </Button>
              <KnownQuestion destinationId={d.id} />
              {saved && <p className="text-sm">Guardei. Neste protótipo, a lista vale até você recarregar a página.</p>}
            </div>
          </div>
        </div>

        {tips.length > 0 && (
          <div className="mt-12 space-y-3 rounded-3xl bg-[#011e69] p-6 text-white">
            <TucSays tone="dark">Antes de fechar, deixa eu te mostrar um caminho melhor.</TucSays>
            {tips.map((t) => (
              <div key={t.text} className="flex flex-wrap items-center gap-3">
                <span>{t.text}</span>
                <Button variant="chip" onClick={() => (t.patch ? update(t.patch) : go(`destino/${t.destinationId}`))}>
                  {t.action}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
