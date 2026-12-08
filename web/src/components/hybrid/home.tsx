"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { MONTHS, PROFILES, VIBES, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { allOrigins, byId, originOf } from "@/lib/tuc/catalog";
import { brl, BUDGETS, CLIMATES, DEFAULT_PREFS } from "@/lib/tuc/engine";
import { track } from "@/lib/tuc/track";
import { CompareBar } from "./compare-bar";
import { DestinationCard } from "./destination-card";
import { useClearFilters } from "./filters";
import { RankingStatus } from "./ranking-status";
import { useTrip } from "./state";
import { useNextHoliday } from "./use-holiday";
import { useRankings } from "./use-ranking";
import { Button, focusRing, Photo, Select } from "./ui";
import { ArrowRight, CalendarDays, MapPin, Sparkles, Users, Wallet, type LucideIcon } from "lucide-react";

/** The three photographs of the cover; each one opens its city. */
const COVER = [
  { id: "salvador", photo: "/tuc/salvador.jpg", frame: "row-span-2 rounded-tl-[3.5rem] lg:rounded-tl-[8rem]", sizes: "(min-width: 1024px) 22rem, 45vw" },
  { id: "porto-de-galinhas", photo: "/tuc/porto-de-galinhas-2.jpg", frame: "rounded-tr-3xl", sizes: "(min-width: 1024px) 16rem, 55vw" },
  { id: "rio-de-janeiro", photo: "/tuc/rio-de-janeiro.jpg", frame: "rounded-br-[3rem]", sizes: "(min-width: 1024px) 16rem, 55vw" },
];

/** One filter of the cover bar: the box is the label, the select inside it has none of its own. */
function Field({ name, icon: Icon, children }: { name: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <label className="block min-w-0 rounded-xl bg-louca px-3 py-1.5 transition-colors max-[359px]:px-2 max-[359px]:[&_select]:text-[13px] hover:bg-anil/12">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-anil">
        <Icon aria-hidden className="size-3.5 shrink-0 text-urucum" />
        {name}
      </span>
      {children}
    </label>
  );
}

/** H1: a complete page. Nothing here depends on talking to Tuc. */
export function Home() {
  const { prefs, update, region, onlyFits, setDiscovered } = useTrip();
  const clear = useClearFilters();
  const router = useRouter();
  const holiday = useNextHoliday();
  const vibeIds = Object.keys(VIBES) as Vibe[];
  // The top four, narrowed exactly like the full list, then the ranking for each style: one answer for the whole page.
  const { lists: home, loading, error, retry } = useRankings([{ prefs, region, onlyFits, matchVibes: true, limit: 4 }, ...vibeIds.map((id) => ({ prefs: { ...prefs, vibes: [id] } }))]);
  const trending = home?.[0] ?? [];
  // One tile per style, each showing a different city: the best match not already on a tile.
  const styleTiles = (() => {
    const used = new Set<string>();
    return vibeIds.map((id, i) => {
      const ranked = home?.[i + 1] ?? [];
      const pick = ranked.find((m) => !used.has(m.destination.id)) ?? ranked[0];
      if (pick) used.add(pick.destination.id);
      return { id, name: VIBES[id], photo: pick?.destination.gallery[0] };
    });
  })();
  // What the ranking below is answering to, so a result never looks out of place.
  const asked = [
    `até ${brl(prefs.budget)} por pessoa`,
    `${prefs.days} dias`,
    PROFILES[prefs.profile].toLowerCase(),
    `saindo de ${originOf(prefs.origin).name}`,
  ];
  const narrowed = [
    ...prefs.vibes.map((v) => VIBES[v]),
    ...(prefs.climate === "qualquer" ? [] : [CLIMATES.find(([id]) => id === prefs.climate)![1]]),
    ...(prefs.nearby ? ["Perto de casa"] : []),
    ...(region ? [region] : []),
    ...(onlyFits ? ["Só o que cabe"] : []),
  ];

  const see = (patch: Parameters<typeof update>[0] = {}) => {
    update(patch);
    setDiscovered(true); // the hero form already asked the essentials
    track("descoberta_iniciada");
    router.push("/viajometro/destinos");
  };

  return (
    <>
      <section className="azulejo-claro bg-anil text-white">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-5 lg:pt-8 lg:pb-8">
          <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-10">
            <div>
              <p className="sobe text-sm font-semibold text-sol">Viajômetro, ranking de {MONTHS[prefs.month]}</p>
              <h1 className="sobe font-titulo mt-1 text-3xl leading-[1.08] font-semibold text-balance sm:text-5xl lg:mt-3 lg:text-[3.25rem]" style={{ "--d": "120ms" } as CSSProperties}>
                Descubra quanto custa <em className="font-normal text-sol">viver</em> uma viagem.
              </h1>
              <p className="sobe mt-2 max-w-md text-sm text-white/90 sm:text-base lg:mt-4 lg:text-lg" style={{ "--d": "260ms" } as CSSProperties}>
                Ranking com clima, custo e época para o seu mês e o seu bolso. Sem cadastro.
              </p>
            </div>
            <ul className="grid h-40 grid-cols-[1fr_1.25fr] grid-rows-2 gap-1.5 max-lg:order-first sm:h-60 lg:h-[21rem] lg:gap-2">
              {COVER.map(({ id, photo, frame, sizes }) => {
                const city = byId(id);
                return (
                  <li key={id} className={`group relative overflow-hidden ${frame}`}>
                    <Photo src={photo} alt="" priority sizes={sizes} className="size-full transition-transform duration-700 group-hover:scale-105" />
                    {city && (
                      <Link href={`/viajometro/destino/${id}`} className={`absolute inset-0 flex items-end bg-gradient-to-t from-mata-fundo/70 via-transparent to-transparent p-2.5 text-sm font-semibold focus-visible:-outline-offset-4 lg:p-3 ${focusRing}`}>
                        {city.name}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <form
            className="sobe mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-white p-2 text-grafite shadow-xl sm:grid-cols-3 lg:mt-6 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]"
            style={{ "--d": "380ms" } as CSSProperties}
            onSubmit={(e) => {
              e.preventDefault();
              see();
            }}
          >
            <Field name="Quando?" icon={CalendarDays}>
              <Select bare value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className="capitalize">
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </Select>
            </Field>
            <Field name="Por pessoa" icon={Wallet}>
              <Select bare aria-label="Orçamento por pessoa" value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })}>
                {[...new Set([...BUDGETS, prefs.budget])].sort((a, b) => a - b).map((b) => (
                  <option key={b} value={b}>Até R$ {b.toLocaleString("pt-BR")}</option>
                ))}
              </Select>
            </Field>
            <Field name="Quem vai" icon={Users}>
              <Select bare value={prefs.profile} onChange={(e) => update({ profile: e.target.value as Profile })}>
                {Object.entries(PROFILES).map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </Select>
            </Field>
            <Field name="Estilo" icon={Sparkles}>
              <Select bare value={prefs.vibes.length > 1 ? "varios" : (prefs.vibes[0] ?? "")} onChange={(e) => update({ vibes: e.target.value ? [e.target.value as Vibe] : [] })}>
                <option value="">Qualquer um</option>
                {prefs.vibes.length > 1 && <option value="varios" disabled>{prefs.vibes.length} estilos</option>}
                {Object.entries(VIBES).map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </Select>
            </Field>
            <Field name="Saindo de" icon={MapPin}>
              <Select bare value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })}>
                {allOrigins().map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </Select>
            </Field>
            <Button type="submit" variant="hot" className="group !rounded-xl !px-4 !py-2">
              Ver destinos <ArrowRight aria-hidden className="inline size-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </form>
        </div>
      </section>
      <div aria-hidden className="azulejo-faixa" />

      <section id="calendario" aria-labelledby="alta-titulo" className="fundo-calcadao scroll-mt-28 bg-louca py-10 lg:py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="alta-titulo" className="font-titulo text-3xl font-semibold text-anil sm:text-4xl">Em alta para {MONTHS[prefs.month]}</h2>
          <div className="mt-4 grid grid-cols-6 gap-1 rounded-2xl bg-white p-1.5 lg:grid-cols-12" role="group" aria-label="Mês do ranking">
            {MONTHS.map((m, i) => (
              <button
                key={m}
                type="button"
                aria-pressed={i === prefs.month}
                onClick={() => update({ month: i })}
                className={`h-9 cursor-pointer rounded-lg text-sm font-semibold capitalize transition-colors ${i === prefs.month ? "bg-anil text-white" : "text-mata hover:bg-louca"} ${focusRing}`}
              >
                {m.slice(0, 3)}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm" aria-live="polite">
            Ranking para: {[...asked, ...narrowed].join(" · ")}
            {(narrowed.length > 0 || prefs.days !== DEFAULT_PREFS.days) && (
              <button type="button" onClick={clear} className={`ml-2 cursor-pointer font-semibold underline ${focusRing}`}>Limpar filtros</button>
            )}
          </p>
          {holiday && <p className="mt-1 text-sm text-mata/75">Próximo feriado: {holiday.name}, {holiday.label}.</p>}
          {error || !home ? (
            <RankingStatus error={error} retry={retry} />
          ) : trending.length === 0 ? (
            <p className="mt-6 rounded-xl bg-white p-8 text-center">Nenhum destino com esses filtros. Tente outro mês, um orçamento maior ou limpe os filtros.</p>
          ) : (
            <>
              {/* The previous answer stays while the new one is on its way, visibly marked as such.
                  On a phone the four are a swipeable row, so the next one peeks in. */}
              <ol aria-busy={loading} className={`relative -mx-4 mt-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 transition-opacity sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4 ${loading ? "opacity-50" : ""}`}>
                {trending.map((m, i) => (
                  <li key={m.destination.id} className="flex w-[78%] shrink-0 snap-start sm:w-auto"><DestinationCard match={m} position={i + 1} /></li>
                ))}
              </ol>
              <div className="mt-6 text-center">
                <Button variant="primary" onClick={() => see()}>
                  Ver ranking completo <ArrowRight aria-hidden className="size-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="estilos-titulo" className="fundo-marajoara bg-mata-viva py-10 lg:py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="estilos-titulo" className="font-titulo text-3xl font-semibold text-white sm:text-4xl">Explore por estilo</h2>
          {/* A mosaic: the first style takes a large tile and the last a wide one, so the grid closes with no holes. */}
          <ul className="mt-4 grid auto-rows-[8rem] grid-cols-2 gap-1.5 sm:auto-rows-[11rem] sm:grid-cols-4 sm:gap-2">
            {styleTiles.map(({ id, name, photo }, i) => (
              <li key={id} className={i === 0 ? "col-span-2 sm:row-span-2" : i === styleTiles.length - 1 ? "col-span-2" : ""}>
                <button type="button" onClick={() => see({ vibes: [id as Vibe] })} className={`group relative size-full cursor-pointer overflow-hidden rounded-xl ${focusRing}`}>
                  {photo ? <Photo src={photo} alt="" className="size-full transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 640px) 36rem, 100vw" /> : <span aria-hidden className="block size-full bg-white/10" />}
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-fundo/80 via-transparent to-transparent" />
                  <span className="font-titulo absolute inset-x-0 bottom-0 p-3 text-left text-lg leading-tight font-semibold text-white">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div aria-hidden className="azulejo-faixa" />

      {/* The negative margin closes the footer's gap, so this fold's pattern runs down to it. */}
      <section id="como-funciona" aria-labelledby="como-titulo" className="fundo-bulcao -mb-24 scroll-mt-28 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="como-titulo" className="font-titulo text-2xl font-semibold">
            Uma nota, <em className="font-normal text-urucum">um motivo</em> para cada posição.
          </h2>
          <p className="mt-2 max-w-2xl text-mata/75">A nota combina orçamento, época, clima, duração, distância, experiência e perfil. Abra “Por que” em qualquer destino para ver o peso de cada um.</p>
        </div>
      </section>
      <CompareBar />
    </>
  );
}
