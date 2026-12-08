// The Viajômetro preferences. Scoring, ranking, costs and the reading of sentences live on the server.

import { type Destination, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { originOf } from "@/lib/tuc/catalog";

export type Climate = "qualquer" | "calor" | "ameno" | "frio";

export interface Prefs {
  origin: OriginId;
  /** Total per person, in BRL. */
  budget: number;
  month: number;
  days: number;
  profile: Profile;
  vibes: Vibe[];
  climate: Climate;
  nearby: boolean;
  novelty: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  origin: "sao",
  budget: 3000,
  month: 6,
  days: 4,
  profile: "casal",
  vibes: [],
  climate: "qualquer",
  nearby: false,
  novelty: false,
};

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
