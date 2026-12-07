"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DESTINATIONS, MONTHS, ORIGINS, PROFILES, VIBES, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { brl, DEFAULT_PREFS, type Climate } from "@/lib/tuc/engine";
import { SORTS } from "@/lib/tuc/facts";
import { useTrip } from "./state";
import { Button, field, focusRing } from "./ui";
import { ChevronDown, LayoutGrid, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";

const REGIONS = [...new Set(DESTINATIONS.map((d) => d.region))];
const CLIMATES: [Climate, string][] = [["qualquer", "Tanto faz"], ["calor", "Calor"], ["ameno", "Ameno"], ["frio", "Friozinho"]];

export type Sort = keyof typeof SORTS;
export type View = "grade" | "mapa";

/** Resets every filter but where the trip starts from, exactly as the old sidebar did. */
export function useClearFilters() {
  const { prefs, update, setRegion, setOnlyFits } = useTrip();
  return () => {
    update({ ...DEFAULT_PREFS, origin: prefs.origin });
    setRegion("");
    setOnlyFits(false);
  };
}

/* The same controls feed the quick popovers and the full panel, so both always agree. */
function MonthPicker() {
  const { prefs, update } = useTrip();
  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Quando">
      {MONTHS.map((m, i) => <Button key={m} variant="chip" className="capitalize" pressed={prefs.month === i} onClick={() => update({ month: i })}>{m.slice(0, 3)}<span className="sr-only">{m.slice(3)}</span></Button>)}
    </div>
  );
}

function BudgetControl() {
  const { prefs, update, onlyFits, setOnlyFits } = useTrip();
  return (
    <div className="space-y-3">
      <label className="block text-sm">
        Por pessoa: <strong className="font-titulo text-xl">{brl(prefs.budget)}</strong>
        <input type="range" min={1000} max={9000} step={100} value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className="mt-2 w-full accent-urucum" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={onlyFits} onChange={(e) => setOnlyFits(e.target.checked)} className="size-4 accent-urucum" />
        Só o que cabe no orçamento
      </label>
    </div>
  );
}

function ProfilePicker() {
  const { prefs, update } = useTrip();
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Quem vai">
      {(Object.entries(PROFILES) as [Profile, string][]).map(([id, name]) => (
        <Button key={id} variant="chip" pressed={prefs.profile === id} onClick={() => update({ profile: id })}>{name}</Button>
      ))}
    </div>
  );
}

function VibePicker() {
  const { prefs, update } = useTrip();
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Experiência">
      {(Object.keys(VIBES) as Vibe[]).map((v) => (
        <Button key={v} variant="chip" pressed={prefs.vibes.includes(v)} onClick={() => update({ vibes: prefs.vibes.includes(v) ? prefs.vibes.filter((x) => x !== v) : [...prefs.vibes, v] })}>{VIBES[v]}</Button>
      ))}
    </div>
  );
}

function Pop({ id, open, setOpen, label, value, width, children }: { id: string; open: string | null; setOpen: (id: string | null) => void; label: string; value?: string; width: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const isOpen = open === id;
  useEffect(() => {
    if (!isOpen) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [isOpen, setOpen]);
  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={isOpen} aria-haspopup="true" onClick={() => setOpen(isOpen ? null : id)} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-colors ${isOpen ? "border-mata bg-mata/5" : "border-mata/15 hover:border-mata/50"} ${focusRing}`}>
        <span className="text-mata/65">{label}</span>
        {value && <strong className="capitalize">{value}</strong>}
        <ChevronDown aria-hidden className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && <div className={`sobe-rapido absolute top-full left-0 z-30 mt-2 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-mata/10 ${width}`}>{children}</div>}
    </div>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
<section className="border-t border-mata/10 py-5 first:border-0 first:pt-0">
    <h3 className="mb-3 text-xs font-bold tracking-[0.18em] text-urucum uppercase">{title}</h3>
    <div className="space-y-4 text-sm">{children}</div>
  </section>
);

function Panel({ count, onClose }: { count: number; onClose: () => void }) {
  const { prefs, update, region, setRegion, onlyFits, setOnlyFits } = useTrip();
  const clear = useClearFilters();
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-mata-fundo/60 backdrop-blur-[2px]" />
      <div role="dialog" aria-modal="true" aria-label="Todos os filtros" className="sobe-rapido absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-mata/10 px-6 py-4">
          <p className="font-titulo text-2xl font-semibold">Todos os filtros</p>
          <button ref={close} type="button" onClick={onClose} aria-label="Fechar filtros" className={`grid size-10 cursor-pointer place-items-center rounded-full border border-mata/20 hover:bg-mata/5 ${focusRing}`}><X className="size-5" aria-hidden /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <Group title="Quando viajar">
            <MonthPicker />
            <label className="block">
              Duração: <strong>{prefs.days} dias</strong>
              <input type="range" min={2} max={10} value={prefs.days} onChange={(e) => update({ days: Number(e.target.value) })} className="mt-2 w-full accent-urucum" />
            </label>
          </Group>
          <Group title="Orçamento"><BudgetControl /></Group>
          <Group title="Companhia"><ProfilePicker /></Group>
          <Group title="Experiências"><VibePicker /></Group>
          <Group title="Outros critérios">
            <div role="group" aria-label="Clima" className="flex flex-wrap gap-2">
              {CLIMATES.map(([id, name]) => <Button key={id} variant="chip" pressed={prefs.climate === id} onClick={() => update({ climate: id })}>{name}</Button>)}
            </div>
            <label className="block">
              Região
              <select value={region} onChange={(e) => setRegion(e.target.value)} className={field}>
                <option value="">Todas</option>
                {REGIONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <label className="block">
              Saindo de
              <select value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })} className={field}>
                {Object.entries(ORIGINS).map(([id, o]) => <option key={id} value={id}>{o.name}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={prefs.nearby} onChange={(e) => update({ nearby: e.target.checked })} className="size-4 accent-urucum" />
              Priorizar o que fica perto
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={onlyFits} onChange={(e) => setOnlyFits(e.target.checked)} className="size-4 accent-urucum" />
              Só o que cabe no orçamento
            </label>
          </Group>
        </div>
        <div className="flex items-center gap-3 border-t border-mata/10 p-4">
          <Button variant="ghost" onClick={clear}>Limpar</Button>
          <Button variant="hot" className="flex-1" onClick={onClose}>Ver {count} {count === 1 ? "destino" : "destinos"}</Button>
        </div>
      </div>
    </div>
  );
}

/** Quick filters inline, everything else behind "Todos os filtros", active ones as removable chips below. */
export function FilterBar({ count, sort, setSort, view, setView }: { count: number; sort: Sort; setSort: (s: Sort) => void; view: View; setView: (v: View) => void }) {
  const { prefs, update, region, setRegion, onlyFits, setOnlyFits } = useTrip();
  const clear = useClearFilters();
  const [open, setOpen] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const closePanel = useCallback(() => setPanel(false), []);

  const chips: [string, () => void][] = [
    ...prefs.vibes.map((v): [string, () => void] => [VIBES[v], () => update({ vibes: prefs.vibes.filter((x) => x !== v) })]),
    ...(prefs.climate !== "qualquer" ? [[CLIMATES.find(([id]) => id === prefs.climate)![1], () => update({ climate: "qualquer" })] as [string, () => void]] : []),
    ...(prefs.nearby ? [["Perto de casa", () => update({ nearby: false })] as [string, () => void]] : []),
    ...(region ? [[region, () => setRegion("")] as [string, () => void]] : []),
    ...(onlyFits ? [["Só o que cabe", () => setOnlyFits(false)] as [string, () => void]] : []),
    ...(prefs.days !== DEFAULT_PREFS.days ? [[`${prefs.days} dias`, () => update({ days: DEFAULT_PREFS.days })] as [string, () => void]] : []),
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-mata/10 bg-white p-2 shadow-sm">
        <div className="hidden items-center gap-1.5 lg:flex">
          <Pop id="mes" open={open} setOpen={setOpen} label="Quando" value={MONTHS[prefs.month]} width="w-72"><MonthPicker /></Pop>
          <Pop id="orcamento" open={open} setOpen={setOpen} label="Orçamento" value={brl(prefs.budget)} width="w-80"><BudgetControl /></Pop>
          <Pop id="companhia" open={open} setOpen={setOpen} label="Quem vai" value={PROFILES[prefs.profile]} width="w-80"><ProfilePicker /></Pop>
          <Pop id="experiencia" open={open} setOpen={setOpen} label="Experiência" width="w-96"><VibePicker /></Pop>
        </div>
        <button type="button" aria-haspopup="dialog" onClick={() => { setOpen(null); setPanel(true); }} className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-mata px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-folha lg:flex-none ${focusRing}`}>
          <SlidersHorizontal className="size-4" aria-hidden /> Todos os filtros
          {chips.length > 0 && <span className="rounded-full bg-sol px-2 py-0.5 text-xs text-mata">{chips.length}</span>}
        </button>
        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Ordenar</span>
            <select aria-label="Ordenar" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${field} mt-0! w-auto! rounded-full! py-2! text-sm`}>
              <option value="nota">Maior nota</option>
              <option value="custo">Menor custo</option>
              <option value="nome">Nome</option>
            </select>
          </label>
          <div className="flex rounded-full border border-mata/15 p-0.5" role="group" aria-label="Visualização">
            {(["grade", "mapa"] as View[]).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${view === v ? "bg-mata text-white" : "hover:bg-mata/5"} ${focusRing}`}>{v === "grade" ? <LayoutGrid className="size-4" aria-hidden /> : <MapIcon className="size-4" aria-hidden />}<span className="sr-only">{v === "grade" ? "Grade" : "Mapa"}</span></button>
            ))}
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label="Filtros ativos">
          {chips.map(([label, remove]) => (
            <li key={label} className="sobe-rapido"><Button variant="chip" onClick={remove}>{label} <X className="size-3.5" aria-hidden /><span className="sr-only"> (remover filtro)</span></Button></li>
          ))}
          <li><button type="button" onClick={clear} className={`cursor-pointer text-sm underline ${focusRing}`}>Limpar tudo</button></li>
        </ul>
      )}
      {panel && <Panel count={count} onClose={closePanel} />}
    </div>
  );
}
