"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { byId, DESTINATIONS, MONTHS, ORIGINS, PROFILES, VIBES, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { brl, DEFAULT_PREFS } from "@/lib/tuc/engine";
import { filterDestinations, headline, SORTS, weather } from "@/lib/tuc/facts";
import { track } from "@/lib/tuc/track";
import { DestinationCard } from "./destination-card";
import { useTrip } from "./state";
import { Button, field, focusRing, grade, Photo, TucSays } from "./ui";

const REGIONS = [...new Set(DESTINATIONS.map((d) => d.region))];

/** H2: ranking and catalogue in one page, with the filters always in sight. */
export function Destinations() {
  const { prefs, update, compare, toggleCompare } = useTrip();
  const [region, setRegion] = useState("");
  const [onlyFits, setOnlyFits] = useState(false);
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
    ...(region ? [[region, () => setRegion("")] as [string, () => void]] : []),
    ...(onlyFits ? [[`Até ${brl(prefs.budget)}`, () => setOnlyFits(false)] as [string, () => void]] : []),
  ];
  const clear = () => {
    update({ ...DEFAULT_PREFS, origin: prefs.origin });
    setRegion("");
    setOnlyFits(false);
  };

  return (
    <section className="mx-auto max-w-6xl gap-8 px-4 py-8 pb-28 lg:grid lg:grid-cols-[15rem_1fr]">
      <div className="mb-6 lg:mb-0">
        {/* On a phone the results come first; the filters open on demand. */}
        <button type="button" aria-expanded={filtering} aria-controls="filtros" onClick={() => setFiltering(!filtering)} className={`w-full cursor-pointer rounded-xl border border-[#0d2b25]/25 bg-white py-3 font-semibold lg:hidden ${focusRing}`}>
          {filtering ? "Fechar filtros" : "Filtros"}
        </button>
        <div id="filtros" className={`mt-3 space-y-4 text-sm lg:block ${filtering ? "" : "hidden"}`}>
          <label className="block">
            Quando
            <select value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className={`${field} capitalize`}>
              {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
          </label>
          <label className="block">
            Orçamento por pessoa: <strong>{brl(prefs.budget)}</strong>
            <input type="range" min={1000} max={9000} step={100} value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className="mt-2 w-full accent-[#a8420f]" />
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={onlyFits} onChange={(e) => setOnlyFits(e.target.checked)} />
            Só o que cabe no orçamento
          </label>
          <fieldset>
            <legend className="font-semibold">Estilo</legend>
            {(Object.keys(VIBES) as Vibe[]).map((v) => (
              <label key={v} className="mt-1 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={prefs.vibes.includes(v)}
                  onChange={() => update({ vibes: prefs.vibes.includes(v) ? prefs.vibes.filter((x) => x !== v) : [...prefs.vibes, v] })}
                />
                {VIBES[v]}
              </label>
            ))}
          </fieldset>
          <label className="block">
            Duração: <strong>{prefs.days} dias</strong>
            <input type="range" min={2} max={10} value={prefs.days} onChange={(e) => update({ days: Number(e.target.value) })} className="mt-2 w-full accent-[#a8420f]" />
          </label>
          <label className="block">
            Região
            <select value={region} onChange={(e) => setRegion(e.target.value)} className={field}>
              <option value="">Todas</option>
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label className="block">
            Quem vai
            <select value={prefs.profile} onChange={(e) => update({ profile: e.target.value as Profile })} className={field}>
              {Object.entries(PROFILES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label className="block">
            Saindo de
            <select value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })} className={field}>
              {Object.entries(ORIGINS).map(([id, o]) => <option key={id} value={id}>{o.name}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="min-w-0">
        <p className="text-sm">
          <Link href="/viajometro" className="underline">Início</Link> › Destinos
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-titulo text-3xl font-semibold">Destinos para {MONTHS[prefs.month]}</h1>
            <p className="text-sm" aria-live="polite">
              {matches.length} {matches.length === 1 ? "destino" : "destinos"} · nota do Viajômetro
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <Button variant="chip" pressed={view === "grade"} onClick={() => setView("grade")}>Grade</Button>
            <Button variant="chip" pressed={view === "mapa"} onClick={() => { setView("mapa"); track("uso_catalogo"); }}>Mapa</Button>
            <label className="text-sm">
              Ordenar
              <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className={field}>
                <option value="nota">Maior nota</option>
                <option value="custo">Menor custo</option>
                <option value="nome">Nome</option>
              </select>
            </label>
          </div>
        </div>

        {chips.length > 0 && (
          <ul className="mt-3 flex flex-wrap items-center gap-2">
            {chips.map(([label, remove]) => (
              <li key={label}><Button variant="chip" onClick={remove}>{label} ✕</Button></li>
            ))}
            <li><button type="button" onClick={clear} className={`cursor-pointer text-sm underline ${focusRing}`}>Limpar tudo</button></li>
          </ul>
        )}

        {!first ? (
          <div className="mt-6 rounded-2xl border border-[#0d2b25]/10 bg-white p-8 text-center">
            <p>Nenhum destino com esses filtros.</p>
            <Button variant="ghost" className="mt-4" onClick={clear}>Limpar filtros</Button>
          </div>
        ) : view === "mapa" ? (
          <>
            {/* ponytail: dots placed by latitude and longitude over Brazil's box; a map library if it must zoom. */}
            <div className="relative mt-6 aspect-square w-full max-w-xl rounded-3xl bg-[#0d2b25]/5" role="group" aria-label="Mapa ilustrativo dos destinos">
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
          <>
            {summary && (
              <div className="mt-5 flex items-start justify-between gap-3 rounded-2xl border border-[#0d2b25]/10 bg-white p-4">
                <TucSays>
                  Com esses filtros, {first.destination.name} vem primeiro: {headline(first)}.
                </TucSays>
                <Button variant="chip" onClick={() => setSummary(false)}>
                  ✕<span className="sr-only"> Fechar resumo</span>
                </Button>
              </div>
            )}
            <article className="mt-5 overflow-hidden rounded-3xl border border-[#0d2b25]/10 bg-white shadow-sm sm:grid sm:grid-cols-2">
              <Photo src={first.destination.gallery[0]} alt={first.destination.name} className="aspect-[4/3] sm:aspect-auto sm:min-h-full" sizes="(min-width: 640px) 28rem, 100vw" priority />
              <div className="p-5">
                <p className="text-sm font-semibold tracking-wide text-[#a8420f] uppercase">#1 em {MONTHS[prefs.month]}</p>
                <h2 className="font-titulo text-2xl font-semibold">{first.destination.name}, {first.destination.uf}</h2>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div><dt>Nota</dt><dd className="font-semibold">{grade(first.score)}</dd></div>
                  <div><dt>Custo estimado</dt><dd className="font-semibold">~{brl(first.cost)}*</dd></div>
                  <div><dt>Clima</dt><dd className="font-semibold">{weather(first.destination, prefs.month)}</dd></div>
                  <div><dt>Mínimo</dt><dd className="font-semibold">{first.destination.minDays} dias</dd></div>
                </dl>
                <p className="mt-3 text-sm">Por que está em 1º: {headline(first)}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href={`/viajometro/destino/${first.destination.id}`} className={`rounded-xl bg-[#0d2b25] px-5 py-3 font-semibold text-white ${focusRing}`}>
                    Ver cidade
                  </Link>
                  <Button variant="ghost" pressed={compare.includes(first.destination.id)} onClick={() => toggleCompare(first.destination.id)}>
                    Comparar<span className="sr-only"> {first.destination.name}</span>
                  </Button>
                </div>
              </div>
            </article>
            <ol className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" start={2}>
              {rest.map((m, i) => (
                <li key={m.destination.id} className="flex"><DestinationCard match={m} position={i + 2} /></li>
              ))}
            </ol>
          </>
        )}
        <p className="mt-3 text-xs">* valores ilustrativos do protótipo</p>
      </div>

      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#0d2b25]/10 bg-white p-3 shadow-lg">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <ul className="flex flex-wrap items-center gap-2" aria-label="Destinos marcados para comparar">
              {compare.map((id) => (
                <li key={id}><Button variant="chip" onClick={() => toggleCompare(id)}>{byId(id)!.name} ✕</Button></li>
              ))}
            </ul>
            <Link href="/viajometro/comparar" className={`rounded-xl bg-[#0d2b25] px-5 py-3 font-semibold text-white ${focusRing}`}>
              Comparar ({compare.length} de 3)
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
