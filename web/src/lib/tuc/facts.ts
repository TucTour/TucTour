// Facts the screens print, derived from the example data. Everything here is illustrative.
import { MONTHS, type Destination } from "@/data/tuc/destinations";
import { allDestinations } from "@/lib/tuc/catalog";
import { evaluate, rank, tripCost, type Match, type Prefs } from "./engine";

export const rainLabel = (mm: number) => (mm < 100 ? "pouca chuva" : mm < 180 ? "chuva média" : "muita chuva");

export const weather = (d: Destination, month: number) => `${d.temps[month]}° · ${rainLabel(d.rain[month])}`;

export const bestSeason = (d: Destination) => d.bestMonths.map((m) => MONTHS[m].slice(0, 3)).join(", ");

/** Lodging levels as a multiple of the daily cost: a prototype assumption, shown as an estimate. */
export const COMFORT = { economico: 0.75, medio: 1, conforto: 1.6 } as const;
export type Comfort = keyof typeof COMFORT;

export function costOf(d: Destination, p: Pick<Prefs, "origin" | "days">, comfort: Comfort, people: number) {
  const { transport, stay } = tripCost(d, p);
  const lodging = Math.round(stay * COMFORT[comfort]);
  return { transport: transport * people, stay: lodging * people, total: (transport + lodging) * people };
}

/** The strongest reason for the position, in one line. */
export function headline(match: Match): string {
  const good = match.criteria.filter((c) => c.weight > 0 && c.score >= 75).sort((a, b) => b.weight - a.weight);
  return good.length ? good.slice(0, 2).map((c) => c.note).join(" · ") : match.destination.tagline;
}

export const SORTS = {
  nota: (a: Match, b: Match) => b.score - a.score || a.cost - b.cost,
  custo: (a: Match, b: Match) => a.cost - b.cost,
  nome: (a: Match, b: Match) => a.destination.name.localeCompare(b.destination.name, "pt-BR"),
} as const;

export function filterDestinations(prefs: Prefs, region: string, onlyFits: boolean, sort: keyof typeof SORTS): Match[] {
  return rank(prefs)
    .filter((m) => !region || m.destination.region === region)
    .filter((m) => !prefs.vibes.length || prefs.vibes.some((v) => (m.destination.vibes[v] ?? 0) >= 2))
    .filter((m) => !onlyFits || m.cost <= prefs.budget)
    .sort(SORTS[sort]);
}

export const similar = (d: Destination, prefs: Prefs) =>
  allDestinations().filter((o) => o.id !== d.id && Object.keys(o.vibes).some((v) => (d.vibes[v as keyof Destination["vibes"]] ?? 0) >= 2))
    .map((o) => evaluate(o, prefs))
    .sort(SORTS.nota)
    .slice(0, 3);
