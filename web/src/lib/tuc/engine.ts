// The Viajômetro preferences. Scoring, ranking, costs and the reading of sentences live on the server.

import { PROFILES, type Destination, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { originOf } from "@/lib/tuc/catalog";

export type Climate = "qualquer" | "calor" | "ameno" | "frio";

/** Who travels. Children are up to 11 and pay part of the fare; teens (12-17) and adults pay it all. */
export interface Group {
  adults: number;
  teens: number;
  children: number;
}

export interface Prefs {
  origin: OriginId;
  /** The whole trip for the whole group, in BRL (transport plus stay). */
  budget: number;
  month: number;
  days: number;
  /** Follows `group` (see `patchPrefs`); kept because screens and the conversation read it. */
  profile: Profile;
  group: Group;
  vibes: Vibe[];
  climate: Climate;
  nearby: boolean;
  novelty: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  origin: "sao",
  budget: 6000,
  month: 6,
  days: 4,
  profile: "casal",
  group: { adults: 2, teens: 0, children: 0 },
  vibes: [],
  climate: "qualquer",
  nearby: false,
  novelty: false,
};

export const CLIMATES: [Climate, string][] = [["qualquer", "Sou adaptável"], ["calor", "Calor"], ["ameno", "Ameno"], ["frio", "Friozinho"]];
/** Shortcuts offered for the budget, inside the slider's range. */
export const BUDGETS = [3000, 5000, 8000, 12000, 20000];
export const BUDGET_RANGE = { min: 1000, max: 30000, step: 500 };
export const GROUP_LIMITS = { adults: { min: 1, max: 10 }, teens: { min: 0, max: 10 }, children: { min: 0, max: 10 } };

/** The usual groups, one tap each. Same shape the profile names always meant. */
export const GROUP_PRESETS: Record<Profile, Group> = {
  solo: { adults: 1, teens: 0, children: 0 },
  casal: { adults: 2, teens: 0, children: 0 },
  familia: { adults: 2, teens: 0, children: 2 },
  amigos: { adults: 4, teens: 0, children: 0 },
};

export const groupSize = (g: Group) => g.adults + g.teens + g.children;

/** The suitability profile of a group; the server derives it the same way. */
export function profileOf(g: Group): Profile {
  if (g.children > 0) return "familia";
  if (g.adults + g.teens === 1) return "solo";
  return g.adults === 2 && g.teens === 0 ? "casal" : "amigos";
}

/** "2 adultos, 1 jovem e 2 crianças". */
export function groupLabel(g: Group): string {
  const part = (n: number, one: string, many: string) => (n > 0 ? [`${n} ${n === 1 ? one : many}`] : []);
  const parts = [...part(g.adults, "adulto", "adultos"), ...part(g.teens, "jovem", "jovens"), ...part(g.children, "criança", "crianças")];
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}` : parts[0];
}

/** Which preset the group is, or null when it is a custom one. */
export const presetOf = (g: Group): Profile | null =>
  (Object.keys(GROUP_PRESETS) as Profile[]).find((id) => JSON.stringify(GROUP_PRESETS[id]) === JSON.stringify(g)) ?? null;

/** "Casal", or "5 pessoas" for a group that is none of the usual ones. */
export const companyName = (g: Group) => {
  const preset = presetOf(g);
  return preset ? PROFILES[preset] : `${groupSize(g)} pessoas`;
};

/** Applies a change keeping `profile` and `group` in step: choosing a profile picks its usual group. */
export function patchPrefs(prefs: Prefs, patch: Partial<Prefs>): Prefs {
  const next = { ...prefs, ...patch };
  if (patch.group) next.profile = profileOf(patch.group);
  else if (patch.profile) next.group = GROUP_PRESETS[patch.profile];
  return next;
}

/** What each person has to spend, the figure the per-person trip estimate is compared with. */
export const perPerson = (prefs: Prefs) => Math.round(prefs.budget / groupSize(prefs.group));
export const DAYS_RANGE = { min: 2, max: 10 };

/** The month the traveller is in (0 = January), read when called so it is never a stale constant. */
export const currentMonth = () => new Date().getMonth();

export const brl = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

export function distanceKm(d: Destination, origin: OriginId): number {
  const o = originOf(origin);
  const rad = Math.PI / 180;
  const a =
    Math.sin(((d.lat - o.lat) * rad) / 2) ** 2 +
    Math.cos(o.lat * rad) * Math.cos(d.lat * rad) * Math.sin(((d.lng - o.lng) * rad) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(a)));
}
