"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore } from "react";
import { MONTHS, ORIGINS, VIBES, type OriginId, type Vibe } from "@/data/tuc/destinations";
import { nextHoliday, rank } from "@/lib/tuc/engine";
import { track } from "@/lib/tuc/track";
import { DestinationCard } from "./destination-card";
import { useTrip } from "./state";
import { Button, field, focusRing, Photo, TucSays } from "./ui";

const BUDGETS = [1800, 2500, 4000, 6000, 9000];

const never = () => () => {};

const STEPS = [
  ["Mês e orçamento", "Os filtros ficam sempre à vista, sem questionário."],
  ["Veja o ranking", "Cada destino tem nota e o motivo da posição."],
  ["Visite a cidade", "Página imersiva com fotos, vídeos e custos."],
];

/** H1: a complete page. Nothing here depends on talking to Tuc. */
export function Home() {
  const { prefs, update, setTucOpen } = useTrip();
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  // The date only exists in the browser: the prerendered page has no "next holiday".
  const today = useSyncExternalStore(never, () => new Date().toDateString(), () => null);
  const [month, setMonth] = useState(prefs.month);
  const holiday = today ? nextHoliday(new Date(today)) : null;
  const trending = rank(prefs).slice(0, 4);

  const see = (patch: Parameters<typeof update>[0] = {}) => {
    update(patch);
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
      <section className="relative isolate bg-[#0a211c] text-white">
        <video
          ref={video}
          className="absolute inset-0 -z-20 size-full object-cover motion-reduce:hidden"
          src="/tuc/x/foz.mp4"
          poster="/tuc/x/foz-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a211c]/95 to-[#0a211c]/40" />
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-20">
          <p className="text-sm font-semibold tracking-wide uppercase">Viajômetro · ranking de {MONTHS[prefs.month]}</p>
          <h1 className="font-titulo mt-3 max-w-3xl text-3xl font-semibold text-balance sm:text-5xl">
            Descubra o destino que combina com o seu mês, seu bolso e seu estilo.
          </h1>
          <p className="mt-3 max-w-xl text-white/85">Ranking com clima, custo e época. Sem cadastro.</p>

          <form
            className="mt-8 grid gap-3 rounded-2xl border border-[#0d2b25]/10 bg-white p-4 text-[#0d2b25] sm:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              see();
            }}
          >
            <label className="text-sm font-semibold">
              Quando?
              <select value={prefs.month} onChange={(e) => update({ month: Number(e.target.value) })} className={`${field} capitalize`}>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Orçamento por pessoa
              <select value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className={field}>
                {[...new Set([...BUDGETS, prefs.budget])].sort((a, b) => a - b).map((b) => (
                  <option key={b} value={b}>Até R$ {b.toLocaleString("pt-BR")}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Estilo
              <select value={prefs.vibes[0] ?? ""} onChange={(e) => update({ vibes: e.target.value ? [e.target.value as Vibe] : [] })} className={field}>
                <option value="">Qualquer um</option>
                {Object.entries(VIBES).map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Saindo de
              <select value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })} className={field}>
                {Object.entries(ORIGINS).map(([id, o]) => (
                  <option key={id} value={id}>{o.name}</option>
                ))}
              </select>
            </label>
            <Button type="submit" variant="hot">Ver destinos</Button>
          </form>

          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            Populares:
            {(["praia", "serra", "natureza", "gastronomia"] as Vibe[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => see({ vibes: [v] })}
                className={`cursor-pointer rounded-full border border-white/50 px-3 py-1 ${focusRing}`}
              >
                {VIBES[v]}
              </button>
            ))}
          </p>
          <button type="button" onClick={toggleVideo} className={`mt-4 cursor-pointer text-sm underline motion-reduce:hidden ${focusRing}`}>
            {paused ? "▶ Retomar vídeo" : "❚❚ Pausar vídeo"}
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <section id="como-funciona" aria-labelledby="como-titulo" className="scroll-mt-28">
          <h2 id="como-titulo" className="font-titulo text-2xl font-semibold">Como funciona</h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-[#0d2b25]/10 bg-white p-4">
                <p className="font-semibold">{i + 1}. {title}</p>
                <p className="text-sm">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm">A nota combina orçamento, época, clima, duração, distância, experiência e perfil.</p>
        </section>

        <section aria-labelledby="alta-titulo">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="alta-titulo" className="font-titulo text-2xl font-semibold">Em alta para {MONTHS[prefs.month]}</h2>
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
          <h2 id="calendario-titulo" className="font-titulo text-2xl font-semibold">Oportunidades do calendário</h2>
          {holiday && <p className="text-sm">Próximo feriado: {holiday.name}, {holiday.label}.</p>}
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Mês">
            {MONTHS.map((m, i) => (
              <Button key={m} variant="chip" pressed={i === month} onClick={() => setMonth(i)}>
                <span className="capitalize">{m.slice(0, 3)}</span>
              </Button>
            ))}
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {rank({ ...prefs, month, vibes: [] }).slice(0, 3).map((m) => (
              <li key={m.destination.id} className="rounded-2xl border border-[#0d2b25]/10 bg-white p-4">
                <p className="font-semibold">{m.destination.name}, {m.destination.uf}</p>
                <p className="text-sm">{m.destination.tagline}</p>
                <Link href={`/viajometro/destino/${m.destination.id}`} className={`text-sm font-semibold underline ${focusRing}`}>
                  Ver destino
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="estilos-titulo">
          <h2 id="estilos-titulo" className="font-titulo text-2xl font-semibold">Explore por estilo</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(VIBES).map(([id, name], i) => (
              <li key={id}>
                <button type="button" onClick={() => see({ vibes: [id as Vibe] })} className={`relative w-full cursor-pointer overflow-hidden rounded-2xl ${focusRing}`}>
                  <Photo src={rank({ ...prefs, vibes: [id as Vibe] })[0].destination.gallery[i % 2]} alt="" className="aspect-[4/3]" sizes="16rem" />
                  <span className="absolute inset-x-0 bottom-0 bg-[#0a211c]/75 p-2 text-sm font-semibold text-white">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-[#0d2b25]/10 bg-white p-6">
          <TucSays>Não sabe por onde começar? Eu ajudo a montar uma lista. É opcional: tudo aqui funciona sem mim.</TucSays>
          <Button className="mt-4" onClick={() => setTucOpen(true)}>Conversar com o Tuc</Button>
        </section>
      </div>
    </>
  );
}
