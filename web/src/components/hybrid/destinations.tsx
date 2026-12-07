"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { byId, DESTINATIONS, MONTHS, ORIGINS, PROFILES, VIBES, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { brl, DEFAULT_PREFS, type Climate } from "@/lib/tuc/engine";
import { filterDestinations, headline, SORTS, weather } from "@/lib/tuc/facts";
import { track } from "@/lib/tuc/track";
import { DestinationCard } from "./destination-card";
import { useTrip } from "./state";
import { Discovery } from "./discovery";
import { Button, field, focusRing, grade, Photo, TucSays } from "./ui";
import { ArrowRight, Check, ChevronRight, X } from "lucide-react";
import { CountUp } from "./effects";

const REGIONS = [...new Set(DESTINATIONS.map((d) => d.region))];
const CLIMATES: [Climate, string][] = [["qualquer", "Tanto faz"], ["calor", "Calor"], ["ameno", "Ameno"], ["frio", "Friozinho"]];

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-mata/10 pt-4 first:border-0 first:pt-0">
    <h3 className="mb-3 text-xs font-bold tracking-[0.18em] text-urucum uppercase">{title}</h3>
    <div className="space-y-4">{children}</div>
  </section>
);

/** H2: first the discovery questions, then ranking and catalogue with the answers already applied. */
export function Destinations() {
  const { discovered } = useTrip();
  return discovered ? <Catalogue /> : <Discovery />;
}

function Catalogue() {
  const { prefs, update, region, setRegion, onlyFits, setOnlyFits, setDiscovered, compare, toggleCompare } = useTrip();
  const [sort, setSort] = useState<keyof typeof SORTS>("nota");
  const [view, setView] = useState<"grade" | "mapa">("grade");
  const [summary, setSummary] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const matches = filterDestinations(prefs, region, onlyFits, sort);
  const [first, ...rest] = matches;

  const topId = first?.destination.id;
  useEffect(() => {
    if (topId) track("recomendacao_exibida", { destino: topId });
  }, [topId]);

  const chips: [string, () => void][] = [
    ...prefs.vibes.map((v): [string, () => void] => [VIBES[v], () => update({ vibes: prefs.vibes.filter((x) => x !== v) })]),
    ...(prefs.climate !== "qualquer" ? [[CLIMATES.find(([id]) => id === prefs.climate)![1], () => update({ climate: "qualquer" })] as [string, () => void]] : []),
    ...(prefs.nearby ? [["Perto de casa", () => update({ nearby: false })] as [string, () => void]] : []),
    ...(region ? [[region, () => setRegion("")] as [string, () => void]] : []),
    ...(onlyFits ? [[`Até ${brl(prefs.budget)}`, () => setOnlyFits(false)] as [string, () => void]] : []),
  ];
  const clear = () => {
    update({ ...DEFAULT_PREFS, origin: prefs.origin });
    setRegion("");
    setOnlyFits(false);
  };
  const toggleVibe = (v: Vibe) => update({ vibes: prefs.vibes.includes(v) ? prefs.vibes.filter((x) => x !== v) : [...prefs.vibes, v] });
  const advancedActive = prefs.climate !== "qualquer" || prefs.nearby || !!region || onlyFits || prefs.days !== DEFAULT_PREFS.days;
  // The grid re-enters (a short fade) whenever the filters change what is listed.
  const signature = matches.map((m) => m.destination.id).join();

  return (
    <section className="mx-auto max-w-6xl gap-10 px-4 py-8 pb-28 lg:grid lg:grid-cols-[17rem_1fr]">
      <div className="mb-6 lg:mb-0">
        {/* On a phone the results come first; the filters open as a full sheet. */}
        <button type="button" aria-expanded={filtering} aria-controls="filtros" onClick={() => setFiltering(true)} className={`flex w-full cursor-pointer items-center justify-between rounded-full border border-mata/25 bg-white px-5 py-3 font-semibold lg:hidden ${focusRing}`}>
          <span>Filtros</span>
          <span className="rounded-full bg-mata-viva px-2.5 py-0.5 text-xs text-white">{chips.length} ativos · {matches.length} destinos</span>
        </button>
        <div
          id="filtros"
          className={`${filtering ? "fixed inset-0 z-40 overflow-y-auto bg-white p-5 pb-28" : "hidden"} text-sm lg:sticky lg:top-24 lg:block lg:overflow-visible lg:bg-transparent lg:p-0`}
        >
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <p className="font-titulo text-2xl font-semibold">Filtros</p>
            <button type="button" onClick={() => setFiltering(false)} className={`cursor-pointer rounded-full border border-mata/25 px-4 py-2 font-semibold ${focusRing}`}>Fechar</button>
          </div>
          <div className="space-y-5">
            <Group title="A viagem">
              <label className="block">
                Quando
                <select value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className={`${field} capitalize`}>
                  {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                </select>
              </label>
              <label className="block">
                Orçamento por pessoa: <strong>{brl(prefs.budget)}</strong>
                <input type="range" min={1000} max={9000} step={100} value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className="mt-2 w-full accent-urucum" />
              </label>
            </Group>
            <Group title="Quem vai">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Quem vai">
                {(Object.entries(PROFILES) as [Profile, string][]).map(([id, name]) => (
                  <Button key={id} variant="chip" pressed={prefs.profile === id} onClick={() => update({ profile: id })}>{name}</Button>
                ))}
              </div>
            </Group>
            <Group title="Experiência">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Estilo">
                {(Object.keys(VIBES) as Vibe[]).map((v) => (
                  <Button key={v} variant="chip" pressed={prefs.vibes.includes(v)} onClick={() => toggleVibe(v)}>{VIBES[v]}</Button>
                ))}
              </div>
            </Group>
            <details open={advancedActive} className="group border-t border-mata/10 pt-4">
              <summary className="cursor-pointer text-xs font-bold tracking-[0.18em] text-urucum uppercase">
                Mais critérios{advancedActive && <span aria-hidden className="ml-1.5 inline-block size-2 rounded-full bg-brasa align-middle" />}
              </summary>
              <div className="mt-4 space-y-4">
                <label className="block">
                  Duração: <strong>{prefs.days} dias</strong>
                  <input type="range" min={2} max={10} value={prefs.days} onChange={(e) => update({ days: Number(e.target.value) })} className="mt-2 w-full accent-urucum" />
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={onlyFits} onChange={(e) => setOnlyFits(e.target.checked)} className="size-4 accent-urucum" />
                  Só o que cabe no orçamento
                </label>
                <div role="group" aria-label="Clima" className="flex flex-wrap gap-2">
                  {CLIMATES.map(([id, name]) => (
                    <Button key={id} variant="chip" pressed={prefs.climate === id} onClick={() => update({ climate: id })}>{name}</Button>
                  ))}
                </div>
                <label className="block">
                  Região
                  <select value={region} onChange={(e) => setRegion(e.target.value)} className={field}>
                    <option value="">Todas</option>
                    {REGIONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </label>
                <label className="block">
                  Saindo de
                  <select value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })} className={field}>
                    {Object.entries(ORIGINS).map(([id, o]) => <option key={id} value={id}>{o.name}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={prefs.nearby} onChange={(e) => update({ nearby: e.target.checked })} className="size-4 accent-urucum" />
                  Priorizar o que fica perto
                </label>
              </div>
            </details>
          </div>
          <div className="fixed inset-x-0 bottom-0 border-t border-mata/10 bg-white p-4 lg:hidden">
            <Button variant="hot" className="w-full" onClick={() => setFiltering(false)}>Ver {matches.length} {matches.length === 1 ? "destino" : "destinos"}</Button>
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <p className="text-sm">
          <Link href="/viajometro" className="underline">Início</Link> <ChevronRight className="inline size-3.5" aria-hidden /> Destinos
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-titulo text-4xl font-semibold sm:text-5xl">Destinos para {MONTHS[prefs.month]}</h1>
            <p className="mt-1 text-sm" aria-live="polite">
              <strong key={matches.length} className="sobe-rapido inline-block tabular-nums">{matches.length}</strong> {matches.length === 1 ? "destino" : "destinos"} · {prefs.days} dias · até {brl(prefs.budget)} · {PROFILES[prefs.profile].toLowerCase()} · saindo de {ORIGINS[prefs.origin].name}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setDiscovered(false)} className={`cursor-pointer text-sm underline ${focusRing}`}>Refazer as perguntas</button>
            <Button variant="chip" pressed={view === "grade"} onClick={() => setView("grade")}>Grade</Button>
            <Button variant="chip" pressed={view === "mapa"} onClick={() => { setView("mapa"); track("uso_catalogo"); }}>Mapa</Button>
            <label className="flex items-center gap-2 text-sm font-semibold">
              Ordenar
              <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className={`${field} mt-0! w-auto! font-normal`}>
                <option value="nota">Maior nota</option>
                <option value="custo">Menor custo</option>
                <option value="nome">Nome</option>
              </select>
            </label>
          </div>
        </div>

        {chips.length > 0 && (
          <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Filtros ativos">
            {chips.map(([label, remove]) => (
              <li key={label} className="sobe-rapido"><Button variant="chip" onClick={remove}>{label} <X className="size-3.5" aria-hidden /><span className="sr-only"> (remover filtro)</span></Button></li>
            ))}
            <li><button type="button" onClick={clear} className={`cursor-pointer text-sm underline ${focusRing}`}>Limpar tudo</button></li>
          </ul>
        )}

        {!first ? (
          <div className="mt-8 rounded-xl border border-mata/10 p-10 text-center">
            <p className="font-titulo text-2xl font-semibold">Nenhum destino com esses filtros.</p>
            <p className="mt-2 text-sm">Tente um orçamento maior, outra época ou menos experiências ao mesmo tempo.</p>
            <Button variant="ghost" className="mt-5" onClick={clear}>Limpar filtros</Button>
          </div>
        ) : view === "mapa" ? (
          <>
            {/* ponytail: dots placed by latitude and longitude over Brazil's box; a map library if it must zoom. */}
            <div className="relative mt-6 aspect-square w-full max-w-xl rounded-xl bg-mata-viva/5" role="group" aria-label="Mapa ilustrativo dos destinos">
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
            <p className="mt-2 text-xs">Ilustrativo, sem escala.</p>
          </>
        ) : (
          <div key={signature} className="sobe-rapido">
            {summary && (
              <div className="mt-5 flex items-start justify-between gap-3">
                <TucSays>
                  Com esses filtros, {first.destination.name} vem primeiro: {headline(first)}.
                </TucSays>
                <Button variant="chip" onClick={() => setSummary(false)}>
                  <X className="size-4" aria-hidden /><span className="sr-only"> Fechar resumo</span>
                </Button>
              </div>
            )}
            <article className="relative isolate mt-5 flex min-h-[28rem] flex-col justify-end overflow-hidden rounded-xl text-white sm:min-h-[34rem]">
              <div className="absolute inset-0 -z-20"><Photo src={first.destination.gallery[0]} alt={first.destination.name} className="size-full" sizes="(min-width: 1024px) 52rem, 100vw" priority /></div>
              <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-mata-fundo via-mata-fundo/55 to-mata-fundo/25" />
              <div className="p-6 sm:p-10">
                <p className="text-xs font-bold tracking-[0.22em] text-sol uppercase">#1 em {MONTHS[prefs.month]}</p>
                <h2 className="font-titulo mt-2 text-5xl leading-none font-semibold sm:text-7xl">{first.destination.name}, {first.destination.uf}</h2>
                <p className="mt-3 max-w-lg">Por que está em 1º: {headline(first)}</p>
                <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">
                  <div><dt className="text-white/75">Nota</dt><dd className="font-titulo text-2xl font-semibold">{grade(first.score)}</dd></div>
                  <div><dt className="text-white/75">Custo estimado</dt><dd className="font-titulo text-2xl font-semibold"><CountUp value={first.cost} format={(n) => `~${brl(Math.round(n))}*`} /></dd></div>
                  <div><dt className="text-white/75">Clima</dt><dd className="font-titulo text-2xl font-semibold">{weather(first.destination, prefs.month)}</dd></div>
                  <div><dt className="text-white/75">Mínimo</dt><dd className="font-titulo text-2xl font-semibold">{first.destination.minDays} dias</dd></div>
                </dl>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/viajometro/destino/${first.destination.id}`} className={`group rounded-xl bg-urucum px-6 py-3 font-semibold text-white transition-colors hover:bg-[#8f3609] ${focusRing}`}>
                    Ver cidade <ArrowRight aria-hidden className="inline size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <button type="button" aria-pressed={compare.includes(first.destination.id)} onClick={() => toggleCompare(first.destination.id)} className={`cursor-pointer rounded-xl border border-white/60 px-5 py-3 font-semibold transition-colors hover:bg-white/15 ${focusRing}`}>
                    {compare.includes(first.destination.id) ? <><Check className="size-4" aria-hidden /> Comparando</> : "Comparar"}<span className="sr-only"> {first.destination.name}</span>
                  </button>
                </div>
              </div>
            </article>
            <ol className="mt-6 grid gap-5" start={2}>
              {rest.map((m, i) => (
                <li key={m.destination.id} className="flex"><DestinationCard match={m} position={i + 2} layout="row" /></li>
              ))}
            </ol>
          </div>
        )}
        <p className="mt-3 text-xs">* valores ilustrativos do protótipo</p>
      </div>

      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-mata/10 bg-white p-3 shadow-lg">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <ul className="flex flex-wrap items-center gap-2" aria-label="Destinos marcados para comparar">
              {compare.map((id) => (
                <li key={id}><Button variant="chip" onClick={() => toggleCompare(id)}>{byId(id)!.name} <X className="size-3.5" aria-hidden /></Button></li>
              ))}
            </ul>
            <Link href="/viajometro/comparar" className={`rounded-xl bg-mata-viva px-5 py-3 font-semibold text-white ${focusRing}`}>
              Comparar ({compare.length} de 3)
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
