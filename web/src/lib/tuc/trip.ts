// What the traveller picks for a trip: how to get there and what to bring. All values are estimates.
import { type Destination, type OriginId } from "@/data/tuc/destinations";
import { originOf } from "@/lib/tuc/catalog";

export type Mode = "aviao" | "onibus" | "carro";
export const MODES: Record<Mode, string> = { aviao: "Avião", onibus: "Ônibus", carro: "Carro" };

const q = encodeURIComponent;

/** Opens a search for the route. Nothing here is a fare or an availability. */
export function routeUrl(d: Destination, origin: OriginId, mode: Mode): string {
  const from = originOf(origin);
  if (mode === "carro")
    return `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${d.lat},${d.lng}&travelmode=driving`;
  if (mode === "onibus") return `https://www.google.com/search?q=${q(`passagem de ônibus de ${from.name} para ${d.name}`)}`;
  return `https://www.google.com/travel/flights?q=${q(`Voos de ${from.name} para ${d.name}`)}`;
}

export const mapsUrl = (d: Destination) => `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;
