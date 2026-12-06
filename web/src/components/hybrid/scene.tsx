"use client";

import Link from "next/link";
import { useState } from "react";
import { byId } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { Stage } from "./media";
import { useTrip } from "./state";
import { focusRing, TucSays } from "./ui";

const onStage = `cursor-pointer rounded-full border border-white/60 bg-[#0a211c]/60 px-4 py-2 text-sm font-semibold text-white ${focusRing}`;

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
    <section className="relative isolate flex min-h-[85svh] flex-col justify-between bg-[#0a211c] p-4 text-white">
      <Stage media={scene.media} />
      <nav aria-label="Nesta cidade" className="mx-auto flex w-full max-w-6xl flex-wrap gap-4 pr-24 text-sm font-semibold">
        <Link href="/viajometro/destinos" className={focusRing}>‹ Destinos</Link>
        <Link href={base} className={focusRing}>Chegada</Link>
        <Link href={`${base}#mapa`} className={focusRing}>Mapa</Link>
        <Link href={`${base}#historia`} className={focusRing}>História</Link>
        <Link href={`${base}#planejar`} className={focusRing}>Planejar</Link>
      </nav>
      <div className="mx-auto w-full max-w-6xl">
        <p className="text-sm font-semibold tracking-wide uppercase">
          Experiência {index + 1} de {world.scenes.length} · {byId(id)!.name}
        </p>
        <h1 className="font-titulo text-4xl font-semibold sm:text-6xl">{scene.title}</h1>
        <p className="mt-2 max-w-xl text-lg">{scene.line}</p>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm">
          {scene.price && <li className="rounded-full bg-white px-3 py-1 text-[#0d2b25]">Preço est. {scene.price}</li>}
          {scene.duration && <li className="rounded-full bg-white px-3 py-1 text-[#0d2b25]">Duração {scene.duration}</li>}
          {scene.when && <li className="rounded-full bg-white px-3 py-1 text-[#0d2b25]">{scene.when}</li>}
        </ul>
        <p className="mt-2 text-sm text-white/80">Valores estimados: confirme antes de ir.</p>
        {heard && (
          <div className="mt-4 max-w-xl rounded-2xl bg-[#0a211c]/80 p-4">
            <TucSays tone="dark">{scene.tuc}</TucSays>
            <p className="mt-2 flex gap-3">
              <button type="button" onClick={() => askScene(id, scene)} className={onStage}>Perguntar sobre isso</button>
              <button type="button" onClick={() => setHeard(false)} className={onStage}>Agora não</button>
            </p>
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          {previous && <Link href={`${base}/${previous.id}`} className={onStage}>‹ Anterior</Link>}
          {next ? (
            <Link href={`${base}/${next.id}`} className={`rounded-xl bg-[#a8420f] px-6 py-3 font-semibold ${focusRing}`}>Próxima experiência ›</Link>
          ) : (
            <Link href={`${base}#planejar`} className={`rounded-xl bg-[#a8420f] px-6 py-3 font-semibold ${focusRing}`}>Planejar a viagem</Link>
          )}
          <button type="button" onClick={() => setHeard(true)} className={onStage}>Ouvir o Tuc</button>
        </div>
      </div>
    </section>
  );
}
