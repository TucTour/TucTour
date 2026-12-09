"use client";

import { Minus, Plus } from "lucide-react";
import { PROFILES, type Profile } from "@/data/tuc/destinations";
import { GROUP_LIMITS, GROUP_PRESETS, groupLabel, groupSize, presetOf, type Group } from "@/lib/tuc/engine";
import { focusRing } from "./ui";
import { buttonClass } from "./button-style";

const ROWS: { key: keyof Group; name: string; hint: string }[] = [
  { key: "adults", name: "Adultos", hint: "" },
  { key: "teens", name: "Jovens", hint: "12 a 17 anos" },
  { key: "children", name: "Crianças", hint: "até 11 anos, pagam menos" },
];

const stepBase = `grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`;

/** Who travels: the usual groups in one tap, or any mix of adults, teens and children. */
export function GroupPicker({ group, onChange, dark = false }: { group: Group; onChange: (group: Group) => void; dark?: boolean }) {
  const preset = presetOf(group);
  const step = `${stepBase} ${dark ? "border-white/40 bg-white/10 text-white hover:bg-white/20" : "border-mata/20 bg-white text-mata hover:bg-mata/5"}`;
  const quiet = dark ? "text-white/75" : "text-mata/70";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Grupos mais comuns">
        {(Object.entries(PROFILES) as [Profile, string][]).map(([id, name]) => (
          <button key={id} type="button" aria-pressed={preset === id} onClick={() => onChange(GROUP_PRESETS[id])} className={buttonClass(dark ? "chip-dark" : "chip")}>
            {name}
          </button>
        ))}
      </div>
      <ul className="space-y-2">
        {ROWS.map(({ key, name, hint }) => {
          const { min, max } = GROUP_LIMITS[key];
          const value = group[key];
          return (
            <li key={key} className="flex items-center justify-between gap-3">
              <span className="text-sm">
                <span className="font-semibold">{name}</span>
                {hint && <span className={`block text-xs ${quiet}`}>{hint}</span>}
              </span>
              <span className="flex items-center gap-2">
                <button type="button" aria-label={`Menos ${name.toLowerCase()}`} disabled={value <= min} onClick={() => onChange({ ...group, [key]: value - 1 })} className={step}>
                  <Minus className="size-4" aria-hidden />
                </button>
                <output aria-label={name} className="w-6 text-center font-titulo text-xl font-semibold tabular-nums">{value}</output>
                <button type="button" aria-label={`Mais ${name.toLowerCase()}`} disabled={value >= max} onClick={() => onChange({ ...group, [key]: value + 1 })} className={step}>
                  <Plus className="size-4" aria-hidden />
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <p className={`text-xs ${quiet}`} aria-live="polite">
        {groupLabel(group)} · {groupSize(group)} {groupSize(group) === 1 ? "pessoa" : "pessoas"}
      </p>
    </div>
  );
}
