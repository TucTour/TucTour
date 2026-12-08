// Facts the screens print, derived from the example data. Everything here is illustrative.
import { MONTHS, type Destination } from "@/data/tuc/destinations";

const rainLabel = (mm: number) => (mm < 100 ? "pouca chuva" : mm < 180 ? "chuva média" : "muita chuva");

export const weather = (d: Destination, month: number) => `${d.temps[month]}° · ${rainLabel(d.rain[month])}`;

export const bestSeason = (d: Destination) => d.bestMonths.map((m) => MONTHS[m].slice(0, 3)).join(", ");

/** Lodging levels; the API prices them (GET /budgets). */
export type Comfort = "economico" | "medio" | "conforto";
