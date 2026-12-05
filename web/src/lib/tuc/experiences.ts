// What the experiences screen sends to the API and how it names what comes back.
import type { components } from "@/api/schema";
import type { Intent } from "./engine";

export type OutingPreferences = components["schemas"]["Preferences"];

/** Only what is about an outing: trip budget, days and profile mean nothing here. */
export function outingPreferences({ filters, patch }: Intent): OutingPreferences {
  return {
    ...filters,
    ...(patch.vibes?.length ? { vibes: patch.vibes } : {}),
    ...(patch.month === undefined ? {} : { month: patch.month }),
  };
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
