"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { MONTHS, PROFILES, VIBES, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { allOrigins, allRegions } from "@/lib/tuc/catalog";
import { brl, BUDGET_RANGE, CLIMATES, DAYS_RANGE, DEFAULT_PREFS } from "@/lib/tuc/engine";
import type { Sort } from "@/lib/tuc/ranking";
import { useTrip } from "./state";
import { Button, focusRing, Select } from "./ui";
import { ChevronDown, Compass, LayoutGrid, Map as MapIcon, MapPin, SlidersHorizontal, X } from "lucide-react";
import { buttonClass } from "./button-style";

export type { Sort };
export type View = "grade" | "mapa";

/** Resets every filter but where the trip starts from, exactly as the old sidebar did. */
export function useClearFilters() {
  const { prefs, resetPrefs, setRegion, setOnlyFits } = useTrip();
  return () => {
    resetPrefs(prefs.origin);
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
        <input type="range" {...BUDGET_RANGE} value={prefs.budget} onChange={(e) => update({ budget: Number(e.target.value) })} className="mt-2 w-full accent-urucum" />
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
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [isOpen, setOpen]);
  return (
    <div ref={box} className="relative">
      <button ref={trigger} type="button" aria-expanded={isOpen} aria-haspopup="true" onClick={() => setOpen(isOpen ? null : id)} className={`${buttonClass("chip")} ${isOpen ? "!border-anil" : ""}`}>
        {/* With a value on show the name is only read out, so the whole bar fits one line. */}
        <span className={value ? "sr-only" : ""}>{label}</span>
        {value && <strong className="whitespace-nowrap capitalize">{value}</strong>}
        <ChevronDown aria-hidden className={`size-4 text-urucum transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && <div className={`sobe-rapido absolute top-full left-0 z-30 mt-2 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-mata/10 ${width}`}>{children}</div>}
    </div>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
<section className="border-t border-mata/10 py-5 first:border-0 first:pt-0">
    <h3 className="mb-3 text-sm font-bold text-anil">{title}</h3>
    <div className="space-y-4 text-sm">{children}</div>
  </section>
);

function Panel({ count, onClose }: { count: number; onClose: () => void }) {
  const { prefs, update, region, setRegion } = useTrip();
  const clear = useClearFilters();
  const close = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const el = dialog.current;
    el?.showModal();
    close.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      el?.close();
      opener?.focus();
    };
  }, []);
  return (
    // role is spelled out because Tuc looks for it before taking off.
    <dialog ref={dialog} role="dialog" aria-label="Todos os filtros" onCancel={(e) => { e.preventDefault(); onClose(); }} className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent p-0 text-mata backdrop:bg-transparent">
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-mata-fundo/60 backdrop-blur-[2px]" />
      <div className="sobe-rapido absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-mata/10 px-6 py-4">
          <p className="font-titulo text-2xl font-semibold">Todos os filtros</p>
          <button ref={close} type="button" onClick={onClose} aria-label="Fechar filtros" className={buttonClass("icon")}><X className="size-5" aria-hidden /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <Group title="Quando viajar">
            <MonthPicker />
            <label className="block">
              Duração: <strong>{prefs.days} dias</strong>
              <input type="range" {...DAYS_RANGE} value={prefs.days} onChange={(e) => update({ days: Number(e.target.value) })} className="mt-2 w-full accent-urucum" />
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
              <Select icon={Compass} value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">Todas</option>
                {allRegions().map((r) => <option key={r}>{r}</option>)}
              </Select>
            </label>
            <label className="block">
              Saindo de
              <Select icon={MapPin} value={prefs.origin} onChange={(e) => update({ origin: e.target.value as OriginId })}>
                {allOrigins().map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </Select>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={prefs.nearby} onChange={(e) => update({ nearby: e.target.checked })} className="size-4 accent-urucum" />
              Priorizar o que fica perto
            </label>
          </Group>
        </div>
        <div className="flex items-center gap-3 border-t border-mata/10 p-4">
          <Button variant="ghost" onClick={clear}>Limpar</Button>
          <Button variant="hot" className="flex-1" onClick={onClose}>Ver {count} {count === 1 ? "destino" : "destinos"}</Button>
        </div>
      </div>
    </dialog>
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
      <div className="flex items-center gap-2 rounded-2xl border border-mata/10 bg-white p-2 shadow-sm">
        <div className="hidden items-center gap-1.5 lg:flex">
          <Pop id="mes" open={open} setOpen={setOpen} label="Quando" value={MONTHS[prefs.month]} width="w-72"><MonthPicker /></Pop>
          <Pop id="orcamento" open={open} setOpen={setOpen} label="Orçamento" value={brl(prefs.budget)} width="w-80"><BudgetControl /></Pop>
          <Pop id="companhia" open={open} setOpen={setOpen} label="Quem vai" value={PROFILES[prefs.profile]} width="w-80"><ProfilePicker /></Pop>
          <Pop id="experiencia" open={open} setOpen={setOpen} label="Experiência" width="w-96"><VibePicker /></Pop>
        </div>
        <button type="button" aria-haspopup="dialog" onClick={() => { setOpen(null); setPanel(true); }} className={`min-w-0 flex-1 whitespace-nowrap max-[400px]:!px-2 lg:flex-none ${buttonClass("primary")}`}>
          <SlidersHorizontal className="size-4 shrink-0" aria-hidden />
          <span className="sr-only">Todos os </span>
          <span className="capitalize max-[400px]:sr-only">filtros</span>
          {chips.length > 0 && <span className="rounded-full bg-sol px-2 py-0.5 text-xs text-mata">{chips.length}</span>}
        </button>
        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Ordenar</span>
            <Select compact aria-label="Ordenar" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="nota">Maior nota</option>
              <option value="custo">Menor custo</option>
              <option value="nome">Nome</option>
            </Select>
          </label>
          <div className="flex rounded-full border border-mata/15 p-0.5" role="group" aria-label="Visualização">
            {(["grade", "mapa"] as View[]).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold transition-colors [&_svg]:text-urucum ${view === v ? "bg-sol text-mata" : "hover:bg-mata/5"} ${focusRing}`}>{v === "grade" ? <LayoutGrid className="size-4" aria-hidden /> : <MapIcon className="size-4" aria-hidden />}<span className="sr-only">{v === "grade" ? "Grade" : "Mapa"}</span></button>
            ))}
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <ul className="relative mt-3 flex flex-wrap items-center gap-2" aria-label="Filtros ativos">
          <AnimatePresence mode="popLayout">
            {chips.map(([label, remove]) => (
              <m.li key={label} layout initial={{ opacity: 0, scale: 0.6, y: -12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6 }}>
                <Button variant="chip" onClick={remove}>{label} <X className="size-3.5" aria-hidden /><span className="sr-only"> (remover filtro)</span></Button>
              </m.li>
            ))}
          </AnimatePresence>
          <m.li layout><button type="button" onClick={clear} className={`cursor-pointer text-sm underline ${focusRing}`}>Limpar tudo</button></m.li>
        </ul>
      )}
      {panel && <Panel count={count} onClose={closePanel} />}
    </div>
  );
}
