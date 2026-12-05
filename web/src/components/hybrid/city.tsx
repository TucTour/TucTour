"use client";

import Link from "next/link";
import { useEffect } from "react";
import { byId, MONTHS } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { brl, evaluate } from "@/lib/tuc/engine";
import { bestSeason, weather } from "@/lib/tuc/facts";
import { track } from "@/lib/tuc/track";
import { Stage } from "./media";
import { Plan } from "./plan";
import { useTrip } from "./state";
import { focusRing, grade } from "./ui";

const onStage = `rounded-full border border-white/60 bg-[#011038]/60 px-4 py-2 text-sm font-semibold text-white ${focusRing}`;

/** H3 arrival, map and history, then H5 on the same page. */
export function City({ id }: { id: string }) {
  const d = byId(id)!;
  const world = worldById(id);
  const { prefs, saved, toggleSaved, compare, toggleCompare } = useTrip();
  const match = evaluate(d, prefs);

  useEffect(() => {
    track("destino_aberto", { destino: id });
  }, [id]);

  const anchors: [string, string][] = world
    ? [["#chegada", "Chegada"], [`/viajometro/destino/${id}/${world.scenes[0].id}`, "Experiências"], ["#mapa", "Mapa"], ["#historia", "História"], ["#planejar", "Planejar"]]
    : [["#chegada", "Chegada"], ["#planejar", "Planejar"]];

  return (
    <article>
      <section id="chegada" className="relative isolate flex min-h-[75svh] flex-col justify-end bg-[#011038] p-4 text-white">
        <Stage media={world?.arrival.media ?? { src: d.gallery[0], alt: d.name }} />
        <div className="mx-auto w-full max-w-6xl">
          <Link href="/viajometro/destinos" className={`text-sm font-semibold underline ${focusRing}`}>‹ Destinos</Link>
          <p className="mt-3 text-sm font-semibold tracking-wide uppercase">{d.region} · {d.uf}</p>
          <h1 className="font-titulo text-5xl font-semibold sm:text-7xl">{d.name}</h1>
          <p className="mt-2 max-w-xl text-lg">{world?.arrival.line ?? d.tagline}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 text-[#011e69] sm:grid-cols-4">
            <div><dt className="text-xs">Nota do Viajômetro</dt><dd className="font-semibold">{grade(match.score)} / 10</dd></div>
            <div><dt className="text-xs">Melhor época</dt><dd className="font-semibold">{bestSeason(d)}</dd></div>
            <div><dt className="text-xs">Custo estimado</dt><dd className="font-semibold">~{brl(match.cost)}* / pessoa</dd></div>
            <div><dt className="text-xs">Clima em {MONTHS[prefs.month]}</dt><dd className="font-semibold">{weather(d, prefs.month)}</dd></div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            {world && (
              <Link href={`/viajometro/destino/${id}/${world.scenes[0].id}`} className={`rounded-xl bg-[#b84209] px-6 py-3 font-semibold text-white ${focusRing}`}>
                Começar a visita
              </Link>
            )}
            <a href="#planejar" className={onStage}>Ir direto ao planejar</a>
            <button type="button" aria-pressed={compare.includes(id)} onClick={() => toggleCompare(id)} className={`${onStage} cursor-pointer`}>
              {compare.includes(id) ? "☑" : "☐"} Comparar
            </button>
            <button type="button" aria-pressed={saved.includes(id)} onClick={() => toggleSaved(id)} className={`${onStage} cursor-pointer`}>
              {saved.includes(id) ? "♥" : "♡"} Quero ir
            </button>
          </div>
        </div>
      </section>

      <nav aria-label="Nesta cidade" className="sticky top-16 z-20 flex gap-4 overflow-x-auto border-b border-[#011e69]/10 bg-[#fcf9f2] px-4 py-3 text-sm font-semibold">
        {anchors.map(([href, label]) => <Link key={label} href={href} className={focusRing}>{label}</Link>)}
      </nav>

      {world && (
        <>
          <section id="mapa" aria-labelledby="mapa-titulo" className="mx-auto max-w-6xl scroll-mt-32 px-4 py-10">
            <h2 id="mapa-titulo" className="font-titulo text-2xl font-semibold">Onde fica cada coisa</h2>
            <div className="relative mt-4 aspect-[4/3] w-full max-w-2xl rounded-3xl bg-[#011e69]/5">
              <span className="absolute top-1/2 left-1/2 text-xs">{world.town}</span>
              {world.scenes.map((s, i) => (
                <Link key={s.id} href={`/viajometro/destino/${id}/${s.id}`} style={{ left: `${s.pin[0]}%`, top: `${s.pin[1]}%` }} className={`absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full bg-[#011e69] text-sm font-bold text-white ${focusRing}`}>
                  {i + 1}<span className="sr-only">: {s.title}</span>
                </Link>
              ))}
            </div>
            <ol className="mt-3 list-decimal pl-5 text-sm">{world.scenes.map((s) => <li key={s.id}>{s.title}</li>)}</ol>
            <p className="text-xs">Ilustrativo, sem escala.</p>
          </section>
          <section id="historia" aria-labelledby="historia-titulo" className="mx-auto max-w-6xl scroll-mt-32 px-4 py-4">
            <h2 id="historia-titulo" className="font-titulo text-2xl font-semibold">De onde vem</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              {world.story.beats.map(([when, what]) => (
                <div key={when} className="rounded-2xl bg-white p-4"><dt className="font-semibold">{when}</dt><dd className="text-sm">{what}</dd></div>
              ))}
            </dl>
          </section>
        </>
      )}
      {!world && (
        <p className="mx-auto max-w-6xl px-4 pt-6 text-sm">Ainda não tenho a visita imersiva desta cidade. {d.story}</p>
      )}
      {compare.length > 1 && (
        <p className="mx-auto max-w-6xl px-4 pt-6">
          <Link href="/viajometro/comparar" className="font-semibold underline">Comparar os {compare.length} marcados</Link>
        </p>
      )}
      <Plan destination={d} />
    </article>
  );
}
