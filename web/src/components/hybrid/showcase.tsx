"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { World } from "@/data/immersive/worlds";
import { focusRing } from "./ui";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const SLIDE_MS = 7000;

/** Full-screen slideshow of the places in a city: advances by itself while in view, loops, and can be paused. */
export function Showcase({ world, cityId, cityName }: { world: World; cityId: string; cityName: string }) {
  const slides = world.scenes;
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [reduced, setReduced] = useState(true); // safe until the media query is read: nothing moves by itself

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const playing = !paused && !hovering && inView && !reduced;
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [playing, index, slides.length]);

  const go = (i: number) => setIndex((i + slides.length) % slides.length);

  return (
    <section
      ref={root}
      id="visita"
      aria-roledescription="carrossel"
      aria-label={`Lugares de ${cityName}`}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="relative isolate flex min-h-[90svh] flex-col justify-end overflow-hidden bg-mata-fundo text-white"
    >
      {slides.map((s, i) => {
        const on = i === index;
        return (
          <div key={s.id} aria-hidden={!on} inert={!on} className={`absolute inset-0 -z-10 transition-opacity duration-1000 motion-reduce:transition-none ${on ? "opacity-100" : "opacity-0"}`}>
            <Image
              src={s.media.src}
              alt={on ? s.media.alt : ""}
              fill
              sizes="100vw"
              className={`object-cover ease-out motion-reduce:scale-100 motion-reduce:transition-none ${on ? "scale-[1.08] duration-[9000ms]" : "scale-100 delay-1000 duration-0"} transition-transform`}
            />
          </div>
        );
      })}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-mata-fundo via-mata-fundo/40 to-mata-fundo/20" />

      <div className="mx-auto w-full max-w-6xl px-4 pt-20 pb-10">
        <p className="text-xs font-bold tracking-[0.2em] text-[#e6d2a4] uppercase">
          Lugares de {cityName} · {index + 1} de {slides.length}
        </p>
        <div aria-live={playing ? "off" : "polite"} className="min-h-52">
          <h2 key={slides[index].id} className="font-titulo mt-3 max-w-3xl text-4xl leading-[1.05] font-semibold sm:text-7xl">
            {slides[index].title}
          </h2>
          <p className="mt-4 max-w-xl text-lg sm:text-xl">{slides[index].line}</p>
          <Link href={`/viajometro/destino/${cityId}/${slides[index].id}`} className={`mt-5 inline-block rounded-xl bg-urucum px-6 py-3 font-semibold text-white ${focusRing}`}>
            Visitar este lugar<span className="sr-only">: {slides[index].title}</span>
          </Link>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} className={`cursor-pointer rounded-full border border-white/60 bg-mata-fundo/60 px-4 py-2 text-sm font-semibold ${focusRing}`}>
            {paused ? <Play className="size-3.5" fill="currentColor" aria-hidden /> : <Pause className="size-3.5" fill="currentColor" aria-hidden />}{paused ? "Retomar" : "Pausar"}
          </button>
          <button type="button" onClick={() => go(index - 1)} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/60 px-3 py-2 text-sm font-semibold ${focusRing}`} aria-label="Lugar anterior"><ChevronLeft className="size-4" aria-hidden /></button>
          <button type="button" onClick={() => go(index + 1)} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/60 px-3 py-2 text-sm font-semibold ${focusRing}`} aria-label="Próximo lugar"><ChevronRight className="size-4" aria-hidden /></button>
          <ol className="flex flex-1 gap-2">
            {slides.map((s, i) => (
              <li key={s.id} className="flex-1">
                <button type="button" onClick={() => go(i)} aria-label={`Ir para ${s.title}`} aria-current={i === index} className={`block h-6 w-full cursor-pointer ${focusRing}`}>
                  <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/30">
                    <span
                      key={i === index ? `on-${index}` : `off-${i}`}
                      className={`block h-full origin-left bg-[#e6d2a4] ${i < index || (reduced && i === index) ? "scale-x-100" : i === index ? "slide-progress" : "scale-x-0"}`}
                      style={i === index && !reduced ? { animationDuration: `${SLIDE_MS}ms`, animationPlayState: playing ? "running" : "paused" } : undefined}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
