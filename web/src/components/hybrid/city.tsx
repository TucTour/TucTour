"use client";

import { notFound } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { byId } from "@/lib/tuc/catalog";
import { track } from "@/lib/tuc/track";
import { SlideIn } from "../motion/slide-in";
import { Arrive } from "./arrive";
import { Discover } from "./discover";
import { Explore } from "./explore";
import { JourneyNav } from "./journey";
import { useTrip } from "./state";
import { Summary } from "./summary";

/** The city as a four-step journey: know it, explore it, decide how to arrive, review the trip. */
export function City({ id }: { id: string }) {
  const d = byId(id);
  if (!d) notFound(); // the API does not know this city
  const { steps, setStep } = useTrip();
  const step = steps[id] ?? 0;
  const [direction, setDirection] = useState(0); // 0 until the traveller changes step
  const root = useRef<HTMLElement>(null);
  const canFullscreen = useSyncExternalStore(() => () => {}, () => document.fullscreenEnabled, () => false);
  const full = useSyncExternalStore(
    (notify) => {
      document.addEventListener("fullscreenchange", notify);
      return () => document.removeEventListener("fullscreenchange", notify);
    },
    () => !!root.current && document.fullscreenElement === root.current,
    () => false,
  );
  // The whole journey goes fullscreen, so every step stays one click away.
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen();
  };

  // Arriving from a scrolled list kept that position. A layout effect, so the travelling photo lands on screen.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);

  useEffect(() => {
    track("destino_aberto", { destino: id });
  }, [id]);

  const go = (next: number) => {
    setDirection(Math.sign(next - step));
    setStep(id, next);
    (document.fullscreenElement ?? window).scrollTo({ top: 0 });
  };

  return (
    <article ref={root} className={`${step === 0 ? "-mb-24" : ""} [&:fullscreen]:h-svh [&:fullscreen]:overflow-y-auto [&:fullscreen]:bg-white overflow-x-clip`}>
      <title>{`${d.name} | Viajômetro`}</title>
      <JourneyNav step={step} go={go} full={full} onFullscreen={canFullscreen ? toggleFullscreen : undefined} />
      <SlideIn key={step} direction={direction}>
        {step === 0 && <Discover d={d} onNext={() => go(1)} />}
        {step === 1 && <Explore d={d} onNext={() => go(2)} />}
        {step === 2 && <Arrive d={d} onNext={() => go(3)} />}
        {step === 3 && <Summary d={d} go={go} />}
      </SlideIn>
    </article>
  );
}
