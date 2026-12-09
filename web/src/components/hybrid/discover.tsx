"use client";

import * as m from "motion/react-m";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MONTHS, type Destination } from "@/data/tuc/destinations";
import { worldById, type Media } from "@/data/immersive/worlds";
import { brl, perPerson } from "@/lib/tuc/engine";
import { creditFor } from "@/lib/tuc/credits";
import { bestSeason, weather } from "@/lib/tuc/facts";
import { mapsUrl } from "@/lib/tuc/trip";
import { useBudget } from "./use-budget";
import { useForecast } from "./use-forecast";
import { useRanking } from "./use-ranking";
import { useTrip } from "./state";
import { focusRing, grade } from "./ui";
import { PeakAlert } from "./peak-alert";
import { ArrowRight, ChevronLeft, ChevronRight, Info, Pause, Play, Square, SquareCheck, X } from "lucide-react";
import { buttonClass } from "./button-style";
import { SharedPhoto } from "../motion/shared-photo";
import { SlideIn } from "../motion/slide-in";
import { useSwipe } from "../motion/use-swipe";

interface Slide {
  key: string;
  kicker: string;
  title: string;
  lede: string;
  media: Media;
  facts?: [string, string][];
  extra?: ReactNode;
  body?: ReactNode;
}

const glass = "rounded-xl bg-mata-fundo/65 p-4 text-white ring-1 ring-white/15 backdrop-blur-md";
const pill = buttonClass("overlay");

/** `scores`: the grade of each month for this traveller, from the ranking; flat bars until it arrives. */
function MonthChart({ d, scores }: { d: Destination; scores?: number[] }) {
  const { prefs, update } = useTrip();
  return (
    <div className={`${glass} max-w-xl`}>
      <div className="grid grid-cols-12 items-end gap-1" role="group" aria-label="Nota mês a mês">
        {MONTHS.map((m, i) => {
          const score = scores?.[i] ?? 0;
          return (
            <button key={m} type="button" onClick={() => update({ month: i })} aria-pressed={i === prefs.month} className={`cursor-pointer text-center ${focusRing}`}>
              <span className="sr-only">{m}: nota {grade(score)}</span>
              <span aria-hidden className="flex h-24 items-end">
                <span className={`block w-full rounded-t-md ${i === prefs.month ? "bg-brasa" : d.bestMonths.includes(i) ? "bg-sol" : "bg-white/35"}`} style={{ height: `${score}%` }} />
              </span>
              <span aria-hidden className="mt-1 block text-[11px] uppercase">{m.slice(0, 1)}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-sm" aria-live="polite">
        <span className="capitalize">{MONTHS[prefs.month]}</span>: nota {scores ? grade(scores[prefs.month]) : "…"}, {weather(d, prefs.month)}. As barras douradas são os melhores meses.
      </p>
    </div>
  );
}

/** Who wrote it down and who checked it; says so plainly when nobody has yet. */
function Provenance({ d }: { d: Destination }) {
  const status = d.reviewedBy
    ? `Revisado por ${d.reviewedBy} em ${d.reviewedAt?.split("-").reverse().join("/")}.`
    : "Este conteúdo ainda não passou por revisão.";
  return (
    <div className="text-sm">
      <p>{status} {d.sources?.length ? "Fontes:" : "Não tem fontes anotadas."}</p>
      <ul className="mt-1 list-disc pl-5">
        {d.sources?.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className={`underline ${focusRing}`}>{s.label}</a></li>)}
      </ul>
    </div>
  );
}

function SlideMedia({ media, on }: { media: Media; on: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
    setPaused(!paused);
  };
  return (
    <div aria-hidden={!on} inert={!on} className={`absolute inset-0 -z-10 transition-opacity duration-1000 ${on ? "opacity-100" : "opacity-0"}`}>
      <Image src={media.src} alt={on ? media.alt : ""} fill sizes="100vw" priority={on} className={`object-cover transition-transform ease-out ${on ? "scale-[1.07] duration-[9000ms]" : "scale-100 duration-0"}`} />
      {on && media.video && (
        <>
          <video ref={video} className="absolute inset-0 size-full object-cover" src={media.video} poster={media.src} autoPlay muted loop playsInline />
          <button type="button" onClick={toggle} className={`absolute top-16 right-4 ${buttonClass("overlay")}`}>
            {paused ? <Play className="inline size-3.5" fill="currentColor" aria-hidden /> : <Pause className="inline size-3.5" fill="currentColor" aria-hidden />} {paused ? "Retomar vídeo" : "Pausar vídeo"}
          </button>
        </>
      )}
    </div>
  );
}

/** Step 1: the destination as a full-screen presentation, one chapter per slide. */
export function Discover({ d, onNext }: { d: Destination; onNext: () => void }) {
  const world = worldById(d.id);
  const { prefs, compare, toggleCompare, people, comfort } = useTrip();
  const { options } = useBudget({ destination: d.id, origin: prefs.origin, days: prefs.days, people, comfort, budget: perPerson(prefs) });
  const match = useRanking({ prefs, ids: [d.id], withMonths: true }).matches?.[0];
  const forecast = useForecast(d.id);
  // The chapter on screen and the side it came from.
  const [{ index, direction }, setAt] = useState({ index: 0, direction: 0 });
  const [more, setMore] = useState(false);

  const pool = [...(world ? [world.arrival.media, world.story.media, ...world.scenes.map((s) => s.media)] : []), ...d.gallery.map((src) => ({ src, alt: d.name }))].filter((m, i, all) => all.findIndex((o) => o.src === m.src) === i);
  const sceneMedia = (interest: "cultura" | "comida") => world?.scenes.find((s) => s.interests.includes(interest))?.media;
  const list = (items: { name: string; text: string }[]) => (
    <ul className="space-y-2 text-sm">{items.map((i) => <li key={i.name}><strong>{i.name}:</strong> {i.text}</li>)}</ul>
  );

  // The range goes from the cheapest to the dearest way of getting there.
  const costs = Object.values(options ?? {}).map((o) => o.perPerson);
  const range = costs.length ? `${brl(Math.min(...costs))} a ${brl(Math.max(...costs))} / pessoa` : "…";

  const slides: Slide[] = [
    {
      key: "geral", kicker: "Visão geral", title: d.name, lede: world?.arrival.line ?? d.tagline, media: world?.arrival.media ?? pool[0],
      facts: [["Nota do Viajômetro", match ? `${grade(match.score)} / 10` : "…"], ["Melhor época", bestSeason(d)], ["Custo estimado", range], ...(forecast === null ? [] : [["Previsão hoje", forecast ?? "carregando…"] as [string, string]])],
      body: (
        <div className="max-w-xl space-y-2 text-sm">
          {match && <p><strong>Por que combina:</strong> {match.headline}.</p>}
          <PeakAlert match={match} dark />
          <a href={mapsUrl(d)} target="_blank" rel="noopener noreferrer" className={`inline-block font-semibold underline ${focusRing}`}>Abrir {d.name} no Google Maps<span className="sr-only"> (abre em nova aba)</span></a>
        </div>
      ),
      extra: <Provenance d={d} />,
    },
    {
      key: "historia", kicker: "História", title: "De onde vem", lede: d.story, media: world?.story.media ?? pool[1 % pool.length],
      extra: world ? <dl className="space-y-2 text-sm">{world.story.beats.map(([when, what]) => <div key={when}><dt className="font-titulo text-lg font-semibold">{when}</dt><dd>{what}</dd></div>)}</dl> : undefined,
    },
    { key: "cultura", kicker: "Cultura e arquitetura", title: "O que se vê e se ouve", lede: d.culture, media: sceneMedia("cultura") ?? pool[2 % pool.length] },
    ...(d.food.length ? [{ key: "mesa", kicker: "Gastronomia", title: "À mesa", lede: d.food[0].text, media: sceneMedia("comida") ?? pool[3 % pool.length], extra: list(d.food) }] : []),
    {
      key: "viver", kicker: "Experiências", title: "O que dá para viver", lede: (world ? world.scenes.map((s) => s.title) : d.attractions.map((a) => a.name)).slice(0, 3).join(" · "), media: pool[4 % pool.length],
      extra: world ? (
        <ul className="space-y-2 text-sm">{world.scenes.map((s) => <li key={s.id}><Link href={`/viajometro/destino/${d.id}/${s.id}`} className={`font-semibold underline ${focusRing}`}>{s.title}</Link>: {s.line}</li>)}</ul>
      ) : list(d.attractions),
    },
    { key: "quando", kicker: "Clima e melhor época", title: `Quando ir a ${d.name}`, lede: `Os melhores meses: ${bestSeason(d)}.`, media: pool[5 % pool.length], body: <MonthChart d={d} scores={match?.scoreByMonth} /> },
  ];

  const go = (i: number) => {
    setAt({ index: (i + slides.length) % slides.length, direction: Math.sign(i - index) });
    setMore(false);
  };
  const { x, pan } = useSwipe((step) => go(index + step));
  const last = index === slides.length - 1;
  const slide = slides[index];
  const credit = creditFor(slide.media.src);
  const Title = index === 0 ? "h1" : "h2";

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, select, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (step) setAt((at) => ({ index: Math.max(0, Math.min(at.index + step, slides.length - 1)), direction: step }));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [slides.length]);

  return (
    <m.section
      aria-roledescription="apresentação"
      aria-label={`Conhecer ${d.name}`}
      {...pan}
      className="relative isolate flex min-h-[calc(100svh-var(--shell-h,4rem)-3.4rem)] in-[:fullscreen]:min-h-[calc(100svh-3.4rem)] flex-col justify-between overflow-hidden bg-mata-fundo text-white touch-pan-y"
    >
      {/* Photo and veil travel from the list as one piece. */}
      <SharedPhoto id={d.id}>
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {/* Wider than the screen, so it can follow the finger without showing an edge. */}
          <m.div style={{ x }} className="absolute inset-y-0 -inset-x-16 -z-10">
            {slides.map((s, i) => <SlideMedia key={s.key} media={s.media} on={i === index} />)}
          </m.div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-mata-fundo via-mata-fundo/65 to-mata-fundo/35" />
        </div>
      </SharedPhoto>

      <div className="flex flex-1 flex-col justify-between [view-transition-name:cidade-texto]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-5">
          <Link href="/viajometro/destinos" className={`inline-flex items-center gap-1 text-sm font-semibold underline ${focusRing}`}><ChevronLeft className="size-4" aria-hidden /> Destinos</Link>
          <div className="flex gap-2">
            <button type="button" aria-pressed={compare.includes(d.id)} onClick={() => toggleCompare(d.id)} className={pill}>
              {compare.includes(d.id) ? <SquareCheck className="size-4" aria-hidden /> : <Square className="size-4" aria-hidden />} Comparar
            </button>
          </div>
        </div>

        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pt-16 pb-6 lg:grid-cols-[1fr_22rem] lg:items-end">
          <SlideIn key={slide.key} direction={direction} aria-live="polite">
            <p className="text-sm font-semibold text-sol">{slide.kicker} · {index + 1} de {slides.length}</p>
            <Title className="font-titulo mt-2 max-w-3xl text-5xl leading-[1.02] font-semibold sm:text-7xl">{slide.title}</Title>
            <p className="mt-4 max-w-xl text-lg sm:text-xl">{slide.lede}</p>
            {slide.facts && (
              <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                {slide.facts.map(([k, v]) => <div key={k}><dt className="text-sm text-white/75">{k}</dt><dd className="font-titulo text-xl font-semibold">{v}</dd></div>)}
              </dl>
            )}
            {slide.body && <div className="mt-5">{slide.body}</div>}
            {slide.extra && (
              <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className={`${pill} mt-5`}>
                {more ? <X className="size-4" aria-hidden /> : <Info className="size-4" aria-hidden />} {more ? "Fechar" : "Mais sobre isso"}
              </button>
            )}
          </SlideIn>
          <div className="space-y-3">
            {more && slide.extra && <div className={`${glass} sobe-rapido max-h-72 overflow-y-auto`}>{slide.extra}</div>}
            {index === 0 && (
              <p className={`${glass} flex items-center gap-3 text-sm`}>
                <span><strong>Tuc:</strong> {world?.arrival.tuc ?? d.intro[prefs.profile]}</span>
              </p>
            )}
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-4 pb-6">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Capítulo anterior" className={pill}><ChevronLeft className="size-4" aria-hidden /></button>
          <button type="button" onClick={() => go(index + 1)} disabled={last} aria-label="Próximo capítulo" className={pill}><ChevronRight className="size-4" aria-hidden /></button>
          <ol className="flex min-w-24 flex-1 gap-2">
            {slides.map((s, i) => (
              <li key={s.key} className="flex-1">
                <button type="button" onClick={() => go(i)} aria-label={`Ir para ${s.kicker}`} aria-current={i === index ? "step" : undefined} className={`block h-6 w-full cursor-pointer ${focusRing}`}>
                  <span className={`block h-[3px] w-full rounded-full transition-colors ${i === index ? "bg-sol" : i < index ? "bg-white/80" : "bg-white/30"}`} />
                </button>
              </li>
            ))}
          </ol>
          <button type="button" onClick={onNext} className={`group ${buttonClass(last ? "hot" : "ghost-dark")}`}>
            Vamos montar sua viagem <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </button>
          {credit && (
            <p className="w-full text-xs text-white/70">
              Foto: <a href={credit.source} target="_blank" rel="noopener noreferrer" className={`underline ${focusRing}`}>{credit.artist}</a> · {credit.license}
            </p>
          )}
        </div>
      </div>
    </m.section>
  );
}
