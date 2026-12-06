"use client";

import Link from "next/link";
import { useState } from "react";
import { byId } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { Stage } from "./media";
import { useTrip } from "./state";
import { focusRing, TucSays } from "./ui";
import { ChevronLeft, ChevronRight } from "lucide-react";

const onStage = `inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/60 bg-mata-fundo/60 px-4 py-2 transition hover:bg-white hover:text-mata text-sm font-semibold text-white ${focusRing}`;

/** H4: one experience per screen, its facts written on it. */
export function SceneScreen({ id, sceneId }: { id: string; sceneId: string }) {
  const world = worldById(id)!;
  const index = world.scenes.findIndex((s) => s.id === sceneId);
  const scene = world.scenes[index];
  const [heard, setHeard] = useState(false);
  const { askScene } = useTrip();
  const base = `/viajometro/destino/${id}`;
  const previous = world.scenes[index - 1];
  const next = world.scenes[index + 1];

  return (
    <section className="relative isolate flex min-h-[calc(100svh-var(--shell-h,4rem))] flex-col justify-between gap-16 overflow-hidden bg-mata-fundo py-5 pb-12 text-white">
      <Stage media={scene.media} />
      <nav aria-label="Nesta cidade" className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 pr-28 text-sm font-semibold [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]">
        <Link href="/viajometro/destinos" className={`inline-flex items-center gap-1 ${focusRing}`}><ChevronLeft className="size-4" aria-hidden /> Destinos</Link>
        <span aria-hidden className="h-4 w-px bg-white/40" />
        <Link href={base} className={focusRing}>Chegada</Link>
        <Link href={`${base}#mapa`} className={focusRing}>Mapa</Link>
        <Link href={`${base}#historia`} className={focusRing}>História</Link>
        <Link href={`${base}#planejar`} className={focusRing}>Planejar</Link>
      </nav>
      <div className="mx-auto w-full max-w-6xl px-4">
        <p className="text-xs font-semibold tracking-[0.2em] text-sol uppercase">
          Experiência {index + 1} de {world.scenes.length} · {byId(id)!.name}
        </p>
        <h1 className="font-titulo mt-2 max-w-4xl text-5xl leading-[1.02] font-semibold sm:text-7xl">{scene.title}</h1>
        <p className="mt-2 max-w-xl text-lg">{scene.line}</p>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm">
          {scene.price && <li className="rounded-full bg-white/95 px-3 py-1 font-medium text-mata">Preço est. {scene.price}</li>}
          {scene.duration && <li className="rounded-full bg-white/95 px-3 py-1 font-medium text-mata">Duração {scene.duration}</li>}
          {scene.when && <li className="rounded-full bg-white/95 px-3 py-1 font-medium text-mata">{scene.when}</li>}
        </ul>
        <p className="mt-2 text-sm text-white/80">Valores estimados: confirme antes de ir.</p>
        {heard && (
          <div className="mt-4 max-w-xl rounded-2xl bg-mata-fundo/80 p-4">
            <TucSays tone="dark">{scene.tuc}</TucSays>
            <p className="mt-2 flex gap-3">
              <button type="button" onClick={() => askScene(id, scene)} className={onStage}>Perguntar sobre isso</button>
              <button type="button" onClick={() => setHeard(false)} className={onStage}>Agora não</button>
            </p>
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          {previous && <Link href={`${base}/${previous.id}`} className={onStage}><ChevronLeft className="inline size-4" aria-hidden /> Anterior</Link>}
          {next ? (
            <Link href={`${base}/${next.id}`} className={`inline-flex items-center gap-2 rounded-lg bg-urucum px-6 py-3 font-semibold transition hover:bg-mata ${focusRing}`}>Próxima experiência <ChevronRight className="inline size-4" aria-hidden /></Link>
          ) : (
            <Link href={`${base}#planejar`} className={`inline-flex items-center gap-2 rounded-lg bg-urucum px-6 py-3 font-semibold transition hover:bg-mata ${focusRing}`}>Planejar a viagem</Link>
          )}
          <button type="button" onClick={() => setHeard(true)} className={onStage}>Ouvir o Tuc</button>
        </div>
      </div>
    </section>
  );
}
