"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { focusRing } from "./ui";

export type StageId = "quando" | "fazer" | "chegar";

export const STAGES: { id: StageId; label: string }[] = [
  { id: "quando", label: "Quando ir" },
  { id: "fazer", label: "O que fazer" },
  { id: "chegar", label: "Como chegar" },
];

/** A thin line at ~45% of the viewport decides which stage is active; the cover ("chegada") clears it. */
export function useActiveStage(): StageId | null {
  const [active, setActive] = useState<StageId | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id === "chegada" ? null : (e.target.id as StageId));
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const id of ["chegada", ...STAGES.map((s) => s.id)]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return active;
}

/** Three steps pinned under the site header: the active one lights up, the ones behind it stay filled. */
export function JourneyNav({ active }: { active: StageId | null }) {
  const at = STAGES.findIndex((s) => s.id === active);
  return (
    <nav aria-label="Etapas da viagem" className="sticky top-[var(--shell-h,4rem)] z-20 border-b border-mata/10 bg-white/95 backdrop-blur">
      <ol className="mx-auto grid max-w-6xl grid-cols-3 gap-2 px-4 sm:gap-4">
        {STAGES.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={s.id === active ? "step" : undefined} className={`group flex min-h-11 flex-col justify-end gap-1.5 pt-2 ${focusRing}`}>
              <span className="flex items-baseline gap-2 text-xs font-semibold sm:text-sm">
                <span className={`font-titulo tabular-nums ${s.id === active ? "text-urucum" : "text-mata/60"}`}>0{i + 1}</span>
                <span className="truncate">{s.label}</span>
              </span>
              <span aria-hidden className={`h-[3px] w-full rounded-full transition-colors duration-500 ${s.id === active ? "bg-brasa" : i < at ? "bg-folha" : "bg-mata/15"}`} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

const TONES = {
  areia: { band: "bg-white text-mata", kicker: "text-urucum", lede: "text-mata/80" },
  mata: { band: "bg-mata-fundo text-white [--num:#ffffff]", kicker: "text-[#e6d2a4]", lede: "text-white/85" },
  argila: { band: "bg-white text-mata", kicker: "text-urucum", lede: "text-mata/80" },
} as const;

/** One full-width band per step, with a big number that fills in when it is the step in view. */
export function JourneyStage({
  id,
  index,
  kicker,
  title,
  lede,
  tone,
  active,
  backdrop,
  children,
}: {
  id: StageId;
  index: number;
  kicker: string;
  title: string;
  lede: string;
  tone: keyof typeof TONES;
  active: boolean;
  backdrop?: { src: string; alt: string };
  children: ReactNode;
}) {
  const t = TONES[tone];
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={`relative scroll-mt-28 overflow-hidden ${t.band}`}>
      {backdrop && (
        <>
          <Image src={backdrop.src} alt="" fill sizes="100vw" className="object-cover opacity-30" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-mata-fundo via-mata-fundo/80 to-mata-fundo" />
        </>
      )}
      <div aria-hidden className="cobogo pointer-events-none absolute inset-0 opacity-[0.045]" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <header className="grid items-end gap-4 sm:grid-cols-[1fr_auto] sm:gap-10">
          <div className="max-w-2xl pb-2">
            <p className={`text-xs font-bold tracking-[0.2em] uppercase ${t.kicker}`}>{kicker}</p>
            <h2 id={`${id}-titulo`} className="font-titulo mt-2 text-4xl leading-[1.05] font-semibold sm:text-5xl">{title}</h2>
            <p className={`mt-3 sm:text-lg ${t.lede}`}>{lede}</p>
          </div>
          <span aria-hidden className={`font-titulo order-first text-[5.5rem] leading-[0.8] font-semibold tracking-tighter transition-all duration-700 select-none sm:order-none sm:text-[10rem] ${active ? "etapa-numero-on" : "etapa-numero-off"}`}>
            0{index}
          </span>
        </header>
        <div className="mt-10 space-y-10 sm:mt-14">{children}</div>
      </div>
    </section>
  );
}
