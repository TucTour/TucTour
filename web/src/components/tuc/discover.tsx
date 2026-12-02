"use client";

import { useEffect, useState } from "react";
import { MONTHS, PROFILES, VIBES, type Profile, type Vibe } from "@/data/tuc/destinations";
import { brl, rank, type Climate, type Intent, type Known, type Prefs } from "@/lib/tuc/engine";
import { Button, focusRing, go, Photo, TucSays } from "./ui";

const BUDGETS = [
  { value: 1800, label: "Até R$ 1.800", hint: "enxuta e esperta" },
  { value: 3000, label: "Cerca de R$ 3.000", hint: "confortável" },
  { value: 5000, label: "Cerca de R$ 5.000", hint: "com alguns mimos" },
  { value: 8000, label: "R$ 8.000 ou mais", hint: "sem aperto" },
];

const CLIMATES: Record<Climate, string> = { qualquer: "Tanto faz", calor: "Calor", ameno: "Ameno", frio: "Friozinho" };
const ORDER: Known[] = ["budget", "vibes", "profile", "when"];

export function Discover({
  intent,
  prefs,
  update,
}: {
  intent: Intent | null;
  prefs: Prefs;
  update: (patch: Partial<Prefs>) => void;
}) {
  // Questions already answered by the opening sentence are skipped.
  const [steps] = useState(() => ORDER.filter((s) => !intent?.known.includes(s)));
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const thinking = !step;

  useEffect(() => {
    if (!thinking) return;
    const timer = setTimeout(() => go("viagometro"), 1600);
    return () => clearTimeout(timer);
  }, [thinking]);

  const next = () => setIndex((i) => i + 1);
  const answer = (patch: Partial<Prefs>) => {
    update(patch);
    next();
  };

  const fitting = rank(prefs).filter((m) => m.cost <= prefs.budget);
  const preview = (fitting.length ? fitting : rank(prefs)).slice(0, 3);

  if (thinking) {
    return (
      <section className="mx-auto grid min-h-[60vh] max-w-2xl place-content-center gap-6 px-4">
        <TucSays>Cruzando seu orçamento com o clima de {MONTHS[prefs.month]} e o que você gosta…</TucSays>
        <div className="h-1.5 overflow-hidden rounded-full bg-[#011e69]/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#f97316]" />
        </div>
      </section>
    );
  }

  const lines: Record<Known, string> = {
    budget: "Quanto você pretende gastar, por pessoa, somando tudo?",
    vibes: `${index ? "Anotado. " : ""}Que tipo de experiência você procura? Pode marcar mais de uma.`,
    profile: "E quem vai com você?",
    when: "Última: quando e por quantos dias?",
  };

  const option = `cursor-pointer rounded-2xl border border-[#011e69]/15 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#011e69] ${focusRing}`;

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_18rem]">
      <div>
        {intent && index === 0 && <p className="mb-4 text-sm font-semibold text-[#b84209]">{intent.reply}</p>}
        <p className="mb-4 text-sm text-[#011e69]/60">
          Pergunta {index + 1} de {steps.length}
        </p>
        <TucSays>{lines[step]}</TucSays>

        <div className="mt-8">
          {step === "budget" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {BUDGETS.map((b) => (
                <button key={b.value} type="button" className={option} onClick={() => answer({ budget: b.value })}>
                  <span className="font-titulo block text-xl font-semibold">{b.label}</span>
                  <span className="text-sm text-[#011e69]/65">{b.hint}</span>
                </button>
              ))}
            </div>
          )}

          {step === "vibes" && (
            <>
              <div className="flex flex-wrap gap-3">
                {(Object.keys(VIBES) as Vibe[]).map((v) => (
                  <Button
                    key={v}
                    variant="chip"
                    pressed={prefs.vibes.includes(v)}
                    onClick={() => update({ vibes: prefs.vibes.includes(v) ? prefs.vibes.filter((x) => x !== v) : [...prefs.vibes, v] })}
                  >
                    {VIBES[v]}
                  </Button>
                ))}
              </div>
              <p className="mt-6 mb-2 text-sm font-semibold">E o clima?</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(CLIMATES) as Climate[]).map((c) => (
                  <Button key={c} variant="chip" pressed={prefs.climate === c} onClick={() => update({ climate: c })}>
                    {CLIMATES[c]}
                  </Button>
                ))}
              </div>
              <Button className="mt-8" onClick={next}>
                {prefs.vibes.length ? "Continuar" : "Me surpreenda"}
              </Button>
            </>
          )}

          {step === "profile" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(PROFILES) as Profile[]).map((p) => (
                <button key={p} type="button" className={option} onClick={() => answer({ profile: p })}>
                  <span className="font-titulo text-xl font-semibold">{PROFILES[p]}</span>
                </button>
              ))}
            </div>
          )}

          {step === "when" && (
            <>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {MONTHS.map((m, i) => (
                  <Button key={m} variant="chip" pressed={prefs.month === i} onClick={() => update({ month: i })} className="capitalize">
                    {m}
                  </Button>
                ))}
              </div>
              <label className="mt-8 block max-w-sm font-semibold">
                {prefs.days} dias
                <input type="range" min={2} max={10} value={prefs.days} onChange={(e) => update({ days: Number(e.target.value) })} className="mt-2 w-full accent-[#b84209]" />
              </label>
              <Button variant="hot" className="mt-8" onClick={next}>
                Ver o que o TUC encontrou
              </Button>
            </>
          )}
        </div>

        <button type="button" onClick={() => (index ? setIndex(index - 1) : go(""))} className={`mt-8 cursor-pointer text-sm font-semibold underline ${focusRing}`}>
          Voltar
        </button>
      </div>

      <aside className="lg:border-l lg:border-[#011e69]/10 lg:pl-8">
        <p className="text-sm font-semibold">Já estou de olho em</p>
        <p className="text-sm text-[#011e69]/65">
          {fitting.length ? `${fitting.length} destinos cabem em ${brl(prefs.budget)}` : `Nada cabe em ${brl(prefs.budget)} ainda. Vou buscar o mais próximo.`}
        </p>
        <ul className="mt-4 grid grid-cols-3 gap-3 lg:grid-cols-1">
          {preview.map((m) => (
            <li key={m.destination.id}>
              <Photo src={m.destination.gallery[0]} alt={m.destination.name} className="aspect-[4/3] rounded-xl" sizes="18rem" />
              <p className="mt-1 text-sm font-semibold">{m.destination.name}</p>
            </li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
