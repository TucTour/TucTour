"use client";

import { useEffect } from "react";
import { byId } from "@/data/tuc/destinations";
import { track } from "@/lib/tuc/track";
import { Arrive } from "./arrive";
import { Discover } from "./discover";
import { Explore } from "./explore";
import { JourneyNav } from "./journey";
import { useTrip } from "./state";
import { Summary } from "./summary";

/** The city as a four-step journey: know it, explore it, decide how to arrive, review the trip. */
export function City({ id }: { id: string }) {
  const d = byId(id)!;
  const { steps, setStep } = useTrip();
  const step = steps[id] ?? 0;

  useEffect(() => {
    track("destino_aberto", { destino: id });
  }, [id]);

  const go = (next: number) => {
    setStep(id, next);
    window.scrollTo({ top: 0 });
  };

  return (
    <article className={step === 0 ? "-mb-24" : undefined}>
      <JourneyNav step={step} go={go} />
      {step === 0 && <Discover d={d} onNext={() => go(1)} />}
      {step === 1 && <Explore d={d} onNext={() => go(2)} />}
      {step === 2 && <Arrive d={d} onNext={() => go(3)} />}
      {step === 3 && <Summary d={d} go={go} />}
    </article>
  );
}
