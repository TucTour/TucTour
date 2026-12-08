// The four-step trip (know, explore, arrive, summary) as plain functions over the existing data.
// Nothing here invents a value: what the data does not have comes back as `null`.
import type { World } from "@/data/immersive/worlds";
import type { Destination } from "@/data/tuc/destinations";

export type Category = "Pontos turísticos" | "História e cultura" | "Natureza" | "Gastronomia" | "Passeios e experiências";

export interface Place {
  /** The name doubles as the id: it is what `picks` already stores. */
  name: string;
  category: Category;
  text: string;
  photo?: { src: string; alt: string };
  duration?: string;
  price?: string;
  when?: string;
  /** Position on the illustrated map, 0-100. Only cities with an immersive world have it. */
  pin?: [number, number];
  scene?: string;
  tuc?: string;
}

const NATURE = ["agua", "cachoeira", "trilha", "praia", "bichos"];

/** Everything a traveller can mark in a city, from the data that exists for it. */
export function placesFor(d: Destination, world?: World): Place[] {
  const food: Place[] = d.food.map((f) => ({ name: f.name, category: "Gastronomia", text: f.text }));
  if (!world) return [...d.attractions.map((a): Place => ({ name: a.name, category: "Pontos turísticos", text: a.text })), ...food];
  const scenes = world.scenes.map((s): Place => ({
    name: s.title,
    category: s.interests.includes("comida") ? "Gastronomia" : s.interests.includes("cultura") ? "História e cultura" : s.interests.some((i) => NATURE.includes(i)) ? "Natureza" : "Passeios e experiências",
    text: s.line,
    photo: s.media,
    duration: s.duration,
    price: s.price,
    when: s.when,
    pin: s.pin,
    scene: s.id,
    tuc: s.tuc,
  }));
  return [...scenes, ...food.filter((f) => !scenes.some((s) => s.name === f.name))];
}

/**
 * Spreads the marked places over the days. A place the traveller moved stays where they put it;
 * the others go, in the order they were marked, to the day with the fewest places so far.
 */
export function buildItinerary(picks: string[], days: number, assigned: Record<string, number> = {}): string[][] {
  const n = Math.max(1, days);
  const plan: string[][] = Array.from({ length: n }, () => []);
  const placed = (p: string) => Number.isInteger(assigned[p]) && assigned[p] >= 1 && assigned[p] <= n;
  for (const p of picks) if (placed(p)) plan[assigned[p] - 1].push(p);
  for (const p of picks) {
    if (placed(p)) continue;
    plan[plan.reduce((best, day, i) => (day.length < plan[best].length ? i : best), 0)].push(p);
  }
  return plan;
}

export const placeMapUrl = (name: string, d: Destination) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${d.name} ${d.uf}`)}`;
