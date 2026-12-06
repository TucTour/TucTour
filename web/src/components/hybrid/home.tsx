"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { MONTHS, ORIGINS, VIBES, type OriginId, type Vibe } from "@/data/tuc/destinations";
import { nextHoliday, rank } from "@/lib/tuc/engine";
import { track } from "@/lib/tuc/track";
import { DestinationCard } from "./destination-card";
import { useTrip } from "./state";
import { Button, field, focusRing, Photo, TucSays } from "./ui";
import { ArrowRight, Pause, Play } from "lucide-react";

const BUDGETS = [1800, 2500, 4000, 6000, 9000];

const never = () => () => {};

const label = "text-xs font-bold tracking-wide text-mata-viva/75 uppercase";

const STEPS = [
  ["Mês e orçamento", "Os filtros ficam sempre à vista, sem questionário."],
  ["Veja o ranking", "Cada destino tem nota e o motivo da posição."],
  ["Visite a cidade", "Página imersiva com fotos, vídeos e custos."],
];

/** H1: a complete page. Nothing here depends on talking to Tuc. */
export function Home() {
  const { prefs, update, setTucOpen, setDiscovered } = useTrip();
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  // The date only exists in the browser: the prerendered page has no "next holiday".
  const today = useSyncExternalStore(never, () => new Date().toDateString(), () => null);
  const [month, setMonth] = useState(prefs.month);
  const holiday = today ? nextHoliday(new Date(today)) : null;
  const trending = rank(prefs).slice(0, 4);
  // One tile per style, each showing a different city: the best match not already on a tile.
  const styleTiles = (() => {
    const used = new Set<string>();
    return Object.entries(VIBES).map(([id, name]) => {
      const ranked = rank({ ...prefs, vibes: [id as Vibe] });
      const pick = ranked.find((m) => !used.has(m.destination.id)) ?? ranked[0];
      used.add(pick.destination.id);
      return { id, name, photo: pick.destination.gallery[0] };
    });
  })();

  const see = (patch: Parameters<typeof update>[0] = {}) => {
    update(patch);
    setDiscovered(true); // the hero form already asked the essentials
    track("descoberta_iniciada");
    router.push("/viajometro/destinos");
  };

  const toggleVideo = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
    setPaused(!paused);
  };

  return (
    <>
      <section className="relative isolate bg-mata-viva text-white">
        {/* A fotografia: faixa curva no celular, grande arco assimétrico no desktop. */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[30svh] lg:inset-y-0 lg:left-auto lg:h-full lg:w-[64%]">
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
        {/* Sol modernista sobre a foto, como o nascer do sol nas cataratas. */}
        <div aria-hidden className="flutua absolute top-4 right-5 -z-10 size-12 rounded-full bg-sol lg:top-24 lg:right-[9%] lg:size-32" />

        <div className="mx-auto max-w-6xl px-4 pt-[calc(30svh+1.25rem)] lg:pt-32">
          <p className="sobe text-xs font-bold tracking-[0.22em] text-sol uppercase">Viajômetro · ranking de {MONTHS[prefs.month]}</p>
          <h1 className="sobe font-titulo mt-3 max-w-2xl text-4xl leading-[1.04] font-semibold text-balance sm:text-6xl lg:mt-4 lg:text-7xl" style={{ "--d": "120ms" } as CSSProperties}>
            Descubra quanto custa <em className="font-normal text-sol">viver</em> uma viagem.
          </h1>
          <p className="sobe mt-3 max-w-md text-base text-white/90 lg:mt-5 lg:text-lg" style={{ "--d": "260ms" } as CSSProperties}>
            Ranking com clima, custo e época para o seu mês e o seu bolso. Sem cadastro.
          </p>
          <p className="sobe -mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 text-sm whitespace-nowrap [scrollbar-width:none] lg:mx-0 lg:mt-6 lg:flex-wrap lg:overflow-visible lg:px-0" style={{ "--d": "380ms" } as CSSProperties}>
            <span className="text-white/80">Comece por:</span>
            {(["praia", "serra", "natureza", "gastronomia"] as Vibe[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => see({ vibes: [v] })}
                className={`cursor-pointer rounded-full border border-white/50 bg-mata-viva/40 px-3.5 py-1.5 backdrop-blur-sm transition-colors hover:border-sol hover:bg-sol hover:text-mata-viva ${focusRing}`}
              >
                {VIBES[v]}
              </button>
            ))}
          </p>
        </div>

        <div className="relative z-10 mx-auto mt-6 -mb-20 max-w-6xl px-4 lg:mt-14 lg:-mb-14">
          <form
            className="sobe grid grid-cols-2 gap-3 rounded-[1.75rem] bg-white p-5 text-[#202925] shadow-2xl ring-1 ring-black/5 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end"
            style={{ "--d": "500ms" } as CSSProperties}
            onSubmit={(e) => {
              e.preventDefault();
              see();
            }}
          >
            <label className={label}>
              Quando?
              <select value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className={`${field} min-h-12 capitalize`}>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>
            </label>
            <label className={label}>
              Orçamento por pessoa
              <select value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className={`${field} min-h-12`}>
                {[...new Set([...BUDGETS, prefs.budget])].sort((a, b) => a - b).map((b) => (
                  <option key={b} value={b}>Até R$ {b.toLocaleString("pt-BR")}</option>
                ))}
              </select>
            </label>
            <label className={label}>
              Estilo
              <select value={prefs.vibes[0] ?? ""} onChange={(e) => update({ vibes: e.target.value ? [e.target.value as Vibe] : [] })} className={`${field} min-h-12`}>
                <option value="">Qualquer um</option>
                {Object.entries(VIBES).map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>
            </label>
            <label className={label}>
              Saindo de
              <select value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })} className={`${field} min-h-12`}>
                {Object.entries(ORIGINS).map(([id, o]) => (
                  <option key={id} value={id}>{o.name}</option>
                ))}
              </select>
            </label>
            <Button type="submit" variant="hot" className="group col-span-2 min-h-12 lg:col-span-1">
              Ver destinos <ArrowRight aria-hidden className="inline size-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </form>
          <button type="button" onClick={toggleVideo} className={`mt-3 cursor-pointer rounded-full bg-mata-viva/75 px-3 py-1.5 text-xs font-semibold text-white motion-reduce:hidden lg:absolute lg:-top-24 lg:right-4 ${focusRing}`}>
            {paused ? <Play className="size-3.5" fill="currentColor" aria-hidden /> : <Pause className="size-3.5" fill="currentColor" aria-hidden />}{paused ? "Retomar vídeo" : "Pausar vídeo"}
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-4 pt-32 pb-24">
        <section id="como-funciona" aria-labelledby="como-titulo" className="grid scroll-mt-28 gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-urucum uppercase">A nota</p>
            <h2 id="como-titulo" className="font-titulo mt-3 text-4xl leading-[1.05] font-semibold sm:text-5xl">
              Uma nota, <em className="font-normal text-urucum">um motivo</em> para cada posição.
            </h2>
            <p className="mt-4 max-w-sm text-mata/75">A nota combina orçamento, época, clima, duração, distância, experiência e perfil.</p>
          </div>
          <ol className="divide-y divide-mata/12 border-y border-mata/12">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-4 py-5 sm:grid-cols-[5rem_12rem_1fr]">
                <span aria-hidden className="font-titulo text-4xl font-light text-brasa sm:text-5xl">0{i + 1}</span>
                <p className="text-lg font-semibold">{title}</p>
                <p className="col-start-2 text-mata/75 sm:col-start-auto">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="alta-titulo">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="alta-titulo" className="font-titulo text-3xl font-semibold sm:text-4xl">Em alta para {MONTHS[prefs.month]}</h2>
            <Link href="/viajometro/destinos" className={`font-semibold underline ${focusRing}`}>Ver ranking completo</Link>
          </div>
          <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trending.map((m, i) => (
              <li key={m.destination.id} className="flex"><DestinationCard match={m} position={i + 1} /></li>
            ))}
          </ol>
          <p className="mt-2 text-xs">* valores ilustrativos do protótipo</p>
        </section>

        <section id="calendario" aria-labelledby="calendario-titulo" className="scroll-mt-28">
          <h2 id="calendario-titulo" className="font-titulo text-3xl font-semibold sm:text-4xl">Oportunidades do calendário</h2>
          {holiday && <p className="text-sm">Próximo feriado: {holiday.name}, {holiday.label}.</p>}
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Mês">
            {MONTHS.map((m, i) => (
              <Button key={m} variant="chip" pressed={i === month} onClick={() => setMonth(i)}>
                <span className="capitalize">{m.slice(0, 3)}</span>
              </Button>
            ))}
          </div>
          <ul className="mt-6 divide-y divide-mata/12 border-y border-mata/12">
            {rank({ ...prefs, month, vibes: [] }).slice(0, 3).map((m) => (
              <li key={m.destination.id}>
                <Link href={`/viajometro/destino/${m.destination.id}`} className={`group grid items-center gap-x-6 gap-y-1 py-5 sm:grid-cols-[16rem_1fr_auto] ${focusRing}`}>
                  <span className="font-titulo text-2xl font-semibold">{m.destination.name}, {m.destination.uf}</span>
                  <span className="text-mata/75">{m.destination.tagline}</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-urucum">
                    Ver destino <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="estilos-titulo">
          <h2 id="estilos-titulo" className="font-titulo text-3xl font-semibold sm:text-4xl">Explore por estilo</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {styleTiles.map(({ id, name, photo }) => (
              <li key={id}>
                <button type="button" onClick={() => see({ vibes: [id as Vibe] })} className={`group relative w-full cursor-pointer overflow-hidden rounded-[1.75rem] ${focusRing}`}>
                  <Photo src={photo} alt="" className="aspect-[3/4] transition-transform duration-700 group-hover:scale-105" sizes="16rem" />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-viva/90 via-transparent to-transparent" />
                  <span className="font-titulo absolute inset-x-0 bottom-0 p-4 text-xl font-semibold text-white">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

      </div>

      <section className="relative isolate overflow-hidden bg-mata-viva text-white">
        <div aria-hidden className="flutua absolute -top-16 -right-16 -z-10 size-64 rounded-full bg-sol/90 sm:size-80" />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-14">
          <TucSays tone="dark">Não sabe por onde começar? Eu ajudo a montar uma lista. É opcional: tudo aqui funciona sem mim.</TucSays>
          <Button variant="hot" onClick={() => setTucOpen(true)}>Conversar com o Tuc</Button>
        </div>
      </section>
    </>
  );
}
