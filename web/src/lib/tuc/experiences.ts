// What the experiences screen sends to the API and how it names what comes back.
import type { components } from "@/api/schema";

export type OutingPreferences = components["schemas"]["Preferences"];

/** Only what is about an outing: trip budget, days and profile mean nothing here. */
const FILTERS = ["categories", "when", "radius_km", "hours", "price", "children", "accessible", "vibes", "month"] as const;

/** From what the API read in the sentence, only what an outing search takes. */
export function outingPreferences(read: components["schemas"]["Preferences"] | null | undefined): OutingPreferences {
  const said = FILTERS.map((key) => [key, read?.[key]] as const).filter(([, v]) => v != null && !(Array.isArray(v) && !v.length));
  return Object.fromEntries(said) as OutingPreferences;
}

const NAMES: Record<string, string> = {
  waterfall: "Cachoeira",
  beach: "Praia",
  nature_reserve: "Reserva natural",
  park: "Parque",
  square: "Praça",
  viewpoint: "Mirante",
  museum: "Museu",
  heritage: "Patrimônio histórico",
  attraction: "Atração",
  restaurant: "Restaurante",
  trail: "Trilha",
};

export const categoryName = (category: string) => NAMES[category] ?? category;

/** A known "no" must not look like a yes. */
export const reasonMark = (score: number | null) => (score === null ? "?" : score > 0 ? "✓" : "✗");

export const mapUrl = (lat: number, lng: number) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;
