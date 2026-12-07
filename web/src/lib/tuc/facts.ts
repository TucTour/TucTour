// Facts the screens print, derived from the example data. Everything here is illustrative.
import { MONTHS, type Destination } from "@/data/tuc/destinations";
import { tripCost, type Prefs } from "./engine";

const rainLabel = (mm: number) => (mm < 100 ? "pouca chuva" : mm < 180 ? "chuva média" : "muita chuva");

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
