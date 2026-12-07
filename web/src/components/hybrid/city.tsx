"use client";

import Link from "next/link";
import { useEffect } from "react";
import { byId, MONTHS } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { brl, evaluate } from "@/lib/tuc/engine";
import { bestSeason, weather } from "@/lib/tuc/facts";
import { track } from "@/lib/tuc/track";
import { Stage } from "./media";
import { useActiveStage, JourneyNav } from "./journey";
import { Plan } from "./plan";
import { Showcase } from "./showcase";
import { useTrip } from "./state";
import { focusRing, grade } from "./ui";
import { ChevronLeft, Heart, Square, SquareCheck } from "lucide-react";
import { ScrambleText } from "./effects";

const onStage = `rounded-full border border-white/60 bg-mata-fundo/60 px-4 py-2 text-sm font-semibold text-white ${focusRing}`;

/** H3 arrival, map and history, then H5 on the same page. */
export function City({ id }: { id: string }) {
  const d = byId(id)!;
  const world = worldById(id);
  const { prefs, saved, toggleSaved, compare, toggleCompare } = useTrip();
  const match = evaluate(d, prefs);
  const active = useActiveStage();

  useEffect(() => {
    track("destino_aberto", { destino: id });
  }, [id]);

  const fazerExtra = world ? (
    <>
      <section id="mapa" aria-labelledby="mapa-titulo" className="grid scroll-mt-32 gap-x-10 gap-y-4 lg:grid-cols-[3fr_2fr]">
        <h3 id="mapa-titulo" className="font-titulo text-2xl font-semibold lg:col-span-2">Onde fica cada coisa</h3>
        <div className="relative aspect-[4/3] w-full rounded-xl border border-mata/10 bg-white/10 ring-1 ring-white/20">
          <span className="absolute top-1/2 left-1/2 text-xs">{world.town}</span>
          {world.scenes.map((s, i) => (
            <Link key={s.id} href={`/viajometro/destino/${id}/${s.id}`} style={{ left: `${s.pin[0]}%`, top: `${s.pin[1]}%` }} className={`absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full bg-[#e6d2a4] text-sm font-bold text-mata ${focusRing}`}>
              {i + 1}<span className="sr-only">: {s.title}</span>
            </Link>
          ))}
        </div>
        <div className="self-center">
          <ol className="list-decimal space-y-2 pl-6 font-titulo text-xl marker:font-sans marker:text-sm marker:text-white/60">{world.scenes.map((s) => <li key={s.id}>{s.title}</li>)}</ol>
          <p className="mt-4 text-xs text-white/70">Ilustrativo, sem escala.</p>
        </div>
      </section>
      <section id="historia" aria-labelledby="historia-titulo" className="scroll-mt-32">
        <h3 id="historia-titulo" className="font-titulo text-2xl font-semibold">De onde vem</h3>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          {world.story.beats.map(([when, what]) => (
            <div key={when} className="rounded-xl border border-white/15 bg-white/10 p-5"><dt className="font-titulo text-lg font-semibold">{when}</dt><dd className="mt-1 text-sm">{what}</dd></div>
          ))}
        </dl>
      </section>
    </>
  ) : (
    <p className="text-sm">Ainda não tenho a visita imersiva desta cidade. {d.story}</p>
  );

  return (
    <article>
      <section id="chegada" className="relative isolate flex min-h-[calc(100svh-var(--shell-h,4rem))] flex-col justify-end overflow-hidden bg-mata-fundo pt-20 pb-10 text-white">
        <Stage media={world?.arrival.media ?? { src: d.gallery[0], alt: d.name }} />
        <div className="mx-auto w-full max-w-6xl px-4">
          <Link href="/viajometro/destinos" className={`text-sm font-semibold underline ${focusRing}`}><ChevronLeft className="inline size-4" aria-hidden /> Destinos</Link>
          <p className="mt-3 text-sm font-semibold tracking-wide uppercase">{d.region} · {d.uf}</p>
          <h1 className="font-titulo text-6xl leading-[1.02] font-semibold sm:text-8xl"><ScrambleText>{d.name}</ScrambleText></h1>
          <p className="mt-4 max-w-xl text-lg sm:text-xl">{world?.arrival.line ?? d.tagline}</p>
          <dl className="mt-6 grid grid-cols-2 gap-3 rounded-lg bg-white/95 p-5 text-mata shadow-lg sm:grid-cols-4">
            <div><dt className="text-xs">Nota do Viajômetro</dt><dd className="font-semibold">{grade(match.score)} / 10</dd></div>
            <div><dt className="text-xs">Melhor época</dt><dd className="font-semibold">{bestSeason(d)}</dd></div>
            <div><dt className="text-xs">Custo estimado</dt><dd className="font-semibold">~{brl(match.cost)}* / pessoa</dd></div>
            <div><dt className="text-xs">Clima em {MONTHS[prefs.month]}</dt><dd className="font-semibold">{weather(d, prefs.month)}</dd></div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            {world && (
              <Link href={`/viajometro/destino/${id}/${world.scenes[0].id}`} className={`rounded-xl bg-urucum px-6 py-3 font-semibold text-white ${focusRing}`}>
                Começar a visita
              </Link>
            )}
            <a href="#planejar" className={onStage}>Ir direto ao planejar</a>
            <button type="button" aria-pressed={compare.includes(id)} onClick={() => toggleCompare(id)} className={`${onStage} cursor-pointer`}>
              {compare.includes(id) ? <SquareCheck className="size-4" aria-hidden /> : <Square className="size-4" aria-hidden />} Comparar
            </button>
            <button type="button" aria-pressed={saved.includes(id)} onClick={() => toggleSaved(id)} className={`${onStage} cursor-pointer`}>
              <Heart className="size-4" fill={saved.includes(id) ? "currentColor" : "none"} aria-hidden /> Quero ir
            </button>
          </div>
        </div>
      </section>

      <JourneyNav active={active} />
      {world && <Showcase world={world} cityId={id} cityName={d.name} />}

      {compare.length > 1 && (
        <p className="mx-auto max-w-6xl px-4 pt-6">
          <Link href="/viajometro/comparar" className="font-semibold underline">Comparar os {compare.length} marcados</Link>
        </p>
      )}
      <Plan destination={d} active={active} fazerExtra={fazerExtra} />
    </article>
  );
}
