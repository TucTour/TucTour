"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { MONTHS, PROFILES, VIBES, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { allOrigins, originOf } from "@/lib/tuc/catalog";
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
import { ArrowRight, CalendarDays, MapPin, Sparkles, Users, Wallet } from "lucide-react";

const label = "text-xs font-bold tracking-wide text-mata-viva/75 uppercase";
// Two fields per row on a phone: without the decorative icon, "Até R$ 3.000" stays whole down to 360px.
const select = "min-h-12 max-sm:pr-7 max-sm:pl-3 max-sm:text-sm";
const noIconOnPhone = "max-sm:[&>svg:first-child]:hidden";

/** H1: a complete page. Nothing here depends on talking to Tuc. */
export function Home() {
  const { prefs, update, region, onlyFits, setDiscovered } = useTrip();
  const clear = useClearFilters();
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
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
      <section className="relative isolate bg-mata-viva text-white">
        {/* A fotografia: faixa curva no celular, grande arco assimétrico no desktop. */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[18svh] lg:inset-y-0 lg:left-auto lg:h-full lg:w-[64%]">
          <div className="relative size-full overflow-hidden rounded-b-[3.5rem] lg:rounded-b-none lg:rounded-bl-[18rem] lg:[mask-image:linear-gradient(to_right,transparent,black_28%)]">
            <Image src="/tuc/x/foz-poster.jpg" alt="" fill priority sizes="(min-width: 1024px) 64vw, 100vw" className="object-cover" />
            <video
              ref={video}
              className="absolute inset-0 size-full object-cover motion-reduce:hidden"
              src="/tuc/x/foz.mp4"
              poster="/tuc/x/foz-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-viva/70 via-transparent to-mata-viva/20 lg:bg-gradient-to-r lg:from-mata-viva/60 lg:via-transparent lg:to-transparent" />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pt-[calc(18svh+1rem)] lg:pt-14">
          <p className="sobe text-xs font-bold tracking-[0.22em] text-sol uppercase">Viajômetro · ranking de {MONTHS[prefs.month]}</p>
          <h1 className="sobe font-titulo mt-3 max-w-2xl text-4xl leading-[1.04] font-semibold text-balance sm:text-5xl lg:mt-4 lg:text-6xl" style={{ "--d": "120ms" } as CSSProperties}>
            Descubra quanto custa <em className="font-normal text-sol">viver</em> uma viagem.
          </h1>
          <p className="sobe mt-3 max-w-md text-base text-white/90 lg:mt-4 lg:text-lg" style={{ "--d": "260ms" } as CSSProperties}>
            Ranking com clima, custo e época para o seu mês e o seu bolso. Sem cadastro.
          </p>
        </div>

        <div className="relative z-10 mx-auto mt-6 -mb-14 max-w-6xl px-4 lg:mt-8">
          <form
            className="sobe grid grid-cols-2 gap-3 rounded-xl bg-white p-5 text-grafite shadow-2xl ring-1 ring-black/5 lg:grid-cols-3 lg:items-end"
            style={{ "--d": "500ms" } as CSSProperties}
            onSubmit={(e) => {
              e.preventDefault();
              see();
            }}
          >
            <label className={label}>
              Quando?
              <Select wrapperClassName={noIconOnPhone} icon={CalendarDays} value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className={`${select} capitalize`}>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </Select>
            </label>
            <label className={label}>
              Orçamento por pessoa
              <Select wrapperClassName={noIconOnPhone} icon={Wallet} value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className={select}>
                {[...new Set([...BUDGETS, prefs.budget])].sort((a, b) => a - b).map((b) => (
                  <option key={b} value={b}>Até R$ {b.toLocaleString("pt-BR")}</option>
                ))}
              </Select>
            </label>
            <label className={label}>
              Quem vai
              <Select wrapperClassName={noIconOnPhone} icon={Users} value={prefs.profile} onChange={(e) => update({ profile: e.target.value as Profile })} className={select}>
                {Object.entries(PROFILES).map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </Select>
            </label>
            <label className={label}>
              Estilo
              <Select wrapperClassName={noIconOnPhone} icon={Sparkles} value={prefs.vibes.length > 1 ? "varios" : (prefs.vibes[0] ?? "")} onChange={(e) => update({ vibes: e.target.value ? [e.target.value as Vibe] : [] })} className={select}>
                <option value="">Qualquer um</option>
                {prefs.vibes.length > 1 && <option value="varios" disabled>{prefs.vibes.length} estilos</option>}
                {Object.entries(VIBES).map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </Select>
            </label>
            <label className={`${label} col-span-2 lg:col-span-1`}>
              Saindo de
              <Select wrapperClassName={noIconOnPhone} icon={MapPin} value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })} className={select}>
                {allOrigins().map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </Select>
            </label>
            <Button type="submit" variant="hot" className="group col-span-2 min-h-12 lg:col-span-1">
              Ver destinos <ArrowRight aria-hidden className="inline size-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-4 pt-24 pb-24">
        <section id="calendario" aria-labelledby="alta-titulo" className="scroll-mt-28">
          <h2 id="alta-titulo" className="font-titulo text-3xl font-semibold sm:text-4xl">Em alta para {MONTHS[prefs.month]}</h2>
          <div className="mt-4 grid grid-cols-6 gap-1.5 sm:gap-2 lg:flex lg:flex-wrap" role="group" aria-label="Mês do ranking">
            {MONTHS.map((m, i) => (
              <Button key={m} variant="chip" className="max-lg:px-0" pressed={i === prefs.month} onClick={() => update({ month: i })}>
                <span className="capitalize">{m.slice(0, 3)}</span>
              </Button>
            ))}
          </div>
          {holiday && <p className="mt-2 text-sm text-mata/75">Próximo feriado: {holiday.name}, {holiday.label}.</p>}
          <p className="mt-3 text-sm" aria-live="polite">
            Ranking para: {[...asked, ...narrowed].join(" · ")}
            {(narrowed.length > 0 || prefs.days !== DEFAULT_PREFS.days) && (
              <button type="button" onClick={clear} className={`ml-2 cursor-pointer font-semibold underline ${focusRing}`}>Limpar filtros</button>
            )}
          </p>
          {error || !home ? (
            <RankingStatus error={error} retry={retry} />
          ) : trending.length === 0 ? (
            <p className="mt-6 rounded-xl border border-mata/10 p-8 text-center">Nenhum destino com esses filtros. Tente outro mês, um orçamento maior ou limpe os filtros.</p>
          ) : (
            <>
              {/* The previous answer stays while the new one is on its way, visibly marked as such. */}
              <ol aria-busy={loading} className={`mt-4 grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-4 ${loading ? "opacity-50" : ""}`}>
                {trending.map((m, i) => (
                  <li key={m.destination.id} className="flex"><DestinationCard match={m} position={i + 1} /></li>
                ))}
              </ol>
              <div className="mt-6 text-center">
                <Button variant="ghost" onClick={() => see()}>
                  Ver ranking completo <ArrowRight aria-hidden className="size-4" />
                </Button>
              </div>
            </>
          )}
        </section>

        <section aria-labelledby="estilos-titulo">
          <h2 id="estilos-titulo" className="font-titulo text-3xl font-semibold sm:text-4xl">Explore por estilo</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {styleTiles.map(({ id, name, photo }) => (
              <li key={id}>
                <button type="button" onClick={() => see({ vibes: [id as Vibe] })} className={`group relative w-full cursor-pointer overflow-hidden rounded-xl ${focusRing}`}>
                  {photo ? <Photo src={photo} alt="" className="aspect-[3/4] transition-transform duration-700 group-hover:scale-105" sizes="16rem" /> : <span aria-hidden className="block aspect-[3/4] bg-mata-viva/20" />}
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-viva/90 via-transparent to-transparent" />
                  <span className="font-titulo absolute inset-x-0 bottom-0 p-4 text-xl font-semibold text-white">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="como-funciona" aria-labelledby="como-titulo" className="scroll-mt-28 border-t border-mata/12 pt-10">
          <h2 id="como-titulo" className="font-titulo text-2xl font-semibold">
            Uma nota, <em className="font-normal text-urucum">um motivo</em> para cada posição.
          </h2>
          <p className="mt-2 max-w-2xl text-mata/75">A nota combina orçamento, época, clima, duração, distância, experiência e perfil. Abra “Por que” em qualquer destino para ver o peso de cada um.</p>
        </section>
      </div>
      <CompareBar />
    </>
  );
}
