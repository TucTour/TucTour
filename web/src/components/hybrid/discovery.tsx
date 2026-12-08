"use client";

import { useState, type ReactNode } from "react";
import { MONTHS, PROFILES, VIBES, type Profile, type Vibe } from "@/data/tuc/destinations";
import { allOrigins, allRegions, originOf } from "@/lib/tuc/catalog";
import { brl, DEFAULT_PREFS, type Climate, type Prefs } from "@/lib/tuc/engine";
import { track } from "@/lib/tuc/track";
import { useTrip } from "./state";
import { useRanking, useRankings } from "./use-ranking";
import { focusRing, Photo } from "./ui";
import { ArrowRight, Check, ChevronLeft } from "lucide-react";

const CLIMATES: [Climate, string][] = [["qualquer", "Tanto faz"], ["calor", "Calor"], ["ameno", "Ameno"], ["frio", "Friozinho"]];
const BUDGETS = [1800, 2500, 4000, 6000, 9000];

const STEPS = [
  { title: "Quando você quer viajar?", hint: "O mês muda o clima, o preço e a nota de cada lugar." },
  { title: "Quanto quer gastar, e com quem?", hint: "O orçamento é por pessoa, com transporte e estadia." },
  { title: "O que você quer viver?", hint: "Escolha quantos quiser. Sem escolha, mostro de tudo um pouco." },
  { title: "Onde prefere buscar?", hint: "Última pergunta. Dá para mudar tudo depois, na lista." },
] as const;

/** A selectable option: the pressed state is the gold sun on green, readable without color alone (✓). */
function Option({ pressed, onClick, children, className = "" }: { pressed: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`cursor-pointer rounded-full border px-4 py-2.5 text-left font-semibold transition-all duration-200 active:scale-95 ${
        pressed ? "border-sol bg-sol text-mata-viva" : "border-white/35 text-white hover:border-white hover:bg-white/10"
      } ${focusRing} ${className}`}
    >
      {pressed && <Check className="mr-1.5 inline size-4" aria-hidden />}
      {children}
    </button>
  );
}

const Group = ({ legend, children }: { legend: string; children: ReactNode }) => (
  <fieldset className="min-w-0">
    <legend className="mb-3 text-xs font-bold tracking-[0.18em] text-sol uppercase">{legend}</legend>
    {children}
  </fieldset>
);

/** One tile per style, each with the photo of the city that fits it best. */
function VibeTiles({ month, vibes, toggle }: { month: number; vibes: Vibe[]; toggle: (v: Vibe) => void }) {
  const keys = Object.keys(VIBES) as Vibe[];
  const { lists } = useRankings(keys.map((v) => ({ prefs: { ...DEFAULT_PREFS, month, vibes: [v] }, limit: 1 })));
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {keys.map((v, i) => {
        const on = vibes.includes(v);
        const photo = lists?.[i][0]?.destination.gallery[i % 2];
        return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(v)}
                  className={`group relative cursor-pointer overflow-hidden rounded-xl text-left transition-all duration-200 active:scale-95 ${on ? "ring-4 ring-sol" : "ring-1 ring-white/25"} ${focusRing}`}
                >
                  {photo ? <Photo src={photo} alt="" className="aspect-[3/4] transition-transform duration-700 group-hover:scale-105" sizes="10rem" /> : <span aria-hidden className="block aspect-[3/4] bg-white/15" />}
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-mata-viva/90 via-transparent to-transparent" />
                  <span className="font-titulo absolute inset-x-0 bottom-0 p-3 text-base font-semibold">{on && <Check className="mr-1.5 inline size-4" aria-hidden />}{VIBES[v]}</span>
                </button>
        );
      })}
    </div>
  );
}

/** H2, first stage: four short questions that fill the same filters the catalogue already has. */
export function Discovery() {
  const { prefs, update, resetPrefs, region: savedRegion, setRegion, onlyFits: savedFits, setOnlyFits, setDiscovered } = useTrip();
  const [step, setStep] = useState(0);
  // Answers live here until the end, so going back never loses anything.
  const [draft, setDraft] = useState<Prefs>(prefs);
  const [region, setDraftRegion] = useState(savedRegion);
  const [onlyFits, setDraftFits] = useState(savedFits);
  const set = (patch: Partial<Prefs>) => setDraft((d) => ({ ...d, ...patch }));
  const { matches: counted } = useRanking({ prefs: draft, region, onlyFits, matchVibes: true });
  const count = counted?.length ?? 0;
  const last = step === STEPS.length - 1;

  const finish = (skip = false) => {
    if (skip) {
      resetPrefs(draft.origin);
      setRegion("");
      setOnlyFits(false);
    } else {
      update(draft);
      setRegion(region);
      setOnlyFits(onlyFits);
    }
    setDiscovered(true);
    track("descoberta_iniciada");
  };

  const toggleVibe = (v: Vibe) => set({ vibes: draft.vibes.includes(v) ? draft.vibes.filter((x) => x !== v) : [...draft.vibes, v] });

  return (
    <section aria-labelledby="descoberta-titulo" className="relative isolate -mb-24 flex min-h-[calc(100svh-var(--shell-h,4rem)+6rem)] flex-col overflow-hidden bg-mata-viva pb-24 text-white">
      <div aria-hidden className="cobogo absolute inset-0 -z-20 text-white/6" />
      <div aria-hidden className="flutua absolute -top-20 -right-16 -z-10 size-48 rounded-full bg-sol lg:-top-40 lg:right-[6%] lg:size-96" />
      <div aria-hidden className="absolute -bottom-40 -left-32 -z-10 size-96 rounded-full bg-oceano lg:size-[32rem]" />
      <div aria-hidden className="absolute -right-20 -bottom-20 -z-10 size-44 rounded-full bg-brasa/80 lg:-right-24 lg:-bottom-24 lg:size-96" />
      <div className="mx-auto grid w-full flex-1 max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:py-16">
        <div>
          <ol className="flex gap-2" aria-label="Progresso">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex-1">
                <span className={`block h-[3px] rounded-full transition-colors duration-500 ${i <= step ? "bg-sol" : "bg-white/25"}`} />
                <span className="sr-only">{i < step ? "Concluída" : i === step ? "Atual" : "Pendente"}: {s.title}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs font-bold tracking-[0.22em] text-sol uppercase">Pergunta {step + 1} de {STEPS.length}</p>
          <h1 id="descoberta-titulo" key={step} className="sobe font-titulo mt-3 text-4xl leading-[1.05] font-semibold text-balance sm:text-6xl">
            {STEPS[step].title}
          </h1>
          <p className="mt-4 max-w-md text-lg text-white/85">{STEPS[step].hint}</p>
          <p className="mt-8 text-sm text-white/80" aria-live="polite">
            <span className="font-titulo text-3xl font-semibold text-white tabular-nums">{count}</span>{" "}
            {count === 1 ? "destino combina" : "destinos combinam"} até aqui
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (last) finish();
            else setStep(step + 1);
          }}
          className="space-y-8"
        >
          <div key={step} className="sobe space-y-8">
            {step === 0 && (
              <>
                <Group legend="Mês">
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {MONTHS.map((m, i) => (
                      <Option key={m} pressed={draft.month === i} onClick={() => set({ month: i })} className="capitalize">
                        {m}
                      </Option>
                    ))}
                  </div>
                </Group>
                <Group legend="Quantos dias">
                  <label className="block">
                    <span className="font-titulo text-5xl font-semibold tabular-nums">{draft.days}</span> <span className="text-white/80">dias</span>
                    <input type="range" min={2} max={10} value={draft.days} onChange={(e) => set({ days: Number(e.target.value) })} aria-label="Duração em dias" className="mt-3 w-full accent-sol" />
                  </label>
                </Group>
              </>
            )}

            {step === 1 && (
              <>
                <Group legend="Orçamento por pessoa">
                  <label className="block">
                    <span className="font-titulo text-5xl font-semibold tabular-nums">{brl(draft.budget)}</span>
                    <input type="range" min={1000} max={9000} step={100} value={draft.budget} onChange={(e) => set({ budget: Number(e.target.value) })} aria-label="Orçamento por pessoa" className="mt-3 w-full accent-sol" />
                  </label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {BUDGETS.map((b) => (
                      <Option key={b} pressed={draft.budget === b} onClick={() => set({ budget: b })} className="text-sm">
                        {brl(b)}
                      </Option>
                    ))}
                  </div>
                  <div className="mt-3">
                    <Option pressed={onlyFits} onClick={() => setDraftFits(!onlyFits)} className="text-sm">
                      Só o que cabe no orçamento
                    </Option>
                  </div>
                </Group>
                <Group legend="Quem vai">
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.entries(PROFILES) as [Profile, string][]).map(([id, name]) => (
                      <Option key={id} pressed={draft.profile === id} onClick={() => set({ profile: id })}>
                        {name}
                      </Option>
                    ))}
                  </div>
                </Group>
                <Group legend="Saindo de">
                  <div className="flex flex-wrap gap-2">
                    {allOrigins().map(({ id, name }) => (
                      <Option key={id} pressed={draft.origin === id} onClick={() => set({ origin: id })} className="text-sm">
                        {name}
                      </Option>
                    ))}
                  </div>
                </Group>
              </>
            )}

            {step === 2 && (
              <>
                <Group legend="Experiências">
                  <VibeTiles month={draft.month} vibes={draft.vibes} toggle={toggleVibe} />
                </Group>
                <Group legend="Clima">
                  <div className="flex flex-wrap gap-2">
                    {CLIMATES.map(([id, name]) => (
                      <Option key={id} pressed={draft.climate === id} onClick={() => set({ climate: id })}>
                        {name}
                      </Option>
                    ))}
                  </div>
                </Group>
              </>
            )}

            {step === 3 && (
              <>
                <Group legend="Região">
                  <div className="flex flex-wrap gap-2">
                    <Option pressed={region === ""} onClick={() => setDraftRegion("")}>Qualquer uma</Option>
                    {allRegions().map((r) => (
                      <Option key={r} pressed={region === r} onClick={() => setDraftRegion(r)}>{r}</Option>
                    ))}
                  </div>
                </Group>
                <Group legend="Distância">
                  <Option pressed={draft.nearby} onClick={() => set({ nearby: !draft.nearby })}>
                    Quero algo perto de {originOf(draft.origin).name}
                  </Option>
                </Group>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className={`cursor-pointer rounded-xl border border-white/40 px-5 py-3 font-semibold transition-colors hover:bg-white/10 ${focusRing}`}>
                <ChevronLeft className="inline size-4" aria-hidden /> Voltar
              </button>
            )}
            <button type="submit" className={`group min-h-12 cursor-pointer rounded-xl bg-urucum px-7 py-3 font-semibold text-white transition-colors hover:bg-[#8f3609] ${focusRing}`}>
              {last ? `Ver ${count} ${count === 1 ? "destino" : "destinos"}` : "Continuar"}{" "}
              <ArrowRight aria-hidden className="inline size-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button type="button" onClick={() => finish(true)} className={`cursor-pointer text-sm text-white/80 underline ${focusRing}`}>
              Pular e ver todos
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
