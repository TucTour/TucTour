// What the traveller picks for a trip: how to get there and what to bring. All values are estimates.
import { type Destination, type OriginId } from "@/data/tuc/destinations";
import { originOf } from "@/lib/tuc/catalog";
import { distanceKm, tripCost } from "./engine";

export type Mode = "aviao" | "onibus" | "carro";
export const MODES: Record<Mode, string> = { aviao: "Avião", onibus: "Ônibus", carro: "Carro" };

// ponytail: road distance is the straight line times 1.3, priced per km; real routing is issue #127.
export const ROAD = 1.3;

/** Round trip, per person. The car splits fuel and tolls among the people in it. */
export function transportEstimate(d: Destination, origin: OriginId, mode: Mode, people: number): number {
  const km = distanceKm(d, origin);
  if (mode === "aviao") return tripCost(d, { origin, days: 1 }).transport;
  if (mode === "onibus") return Math.round(km * ROAD * 2 * 0.25);
  return Math.round((km * ROAD * 2 * 0.6) / Math.max(1, people));
}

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

const ID = {
  tool: (process.env.NEXT_PUBLIC_AFILIADO_ML_TOOL ?? "").trim(),
  word: (process.env.NEXT_PUBLIC_AFILIADO_ML_WORD ?? "").trim(),
};

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** Search page of the product. Carries affiliate parameters only when both ids are configured. */
export function mercadoLivreUrl(term: string, ids: { tool: string; word: string } = ID): string {
  const url = `https://lista.mercadolivre.com.br/${plain(term).trim().replace(/[^a-z0-9]+/g, "-")}`;
  return ids.tool && ids.word ? `${url}?matt_tool=${q(ids.tool)}&matt_word=${q(ids.word)}` : url;
}

export const hasAffiliateId = ID.tool !== "" && ID.word !== "";

export interface Product {
  term: string;
  why: string;
}

/** What to bring, from the destination's own climate and style. It never feeds the score or the order. */
export function productsFor(d: Destination, month: number): Product[] {
  const temp = d.temps[month];
  const rain = d.rain[month];
  const list: Product[] = [];
  if (temp >= 26) list.push({ term: "protetor solar fps 50", why: `calor de ${temp}° em média` }, { term: "chapéu de aba larga", why: "sol forte" });
  if (temp <= 16) list.push({ term: "casaco térmico", why: `${temp}° em média` }, { term: "touca e luvas", why: "manhãs frias" });
  if (rain >= 150) list.push({ term: "capa de chuva", why: `${rain} mm de chuva no mês` });
  if ((d.vibes.praia ?? 0) >= 2) list.push({ term: "canga de praia", why: "dia de praia" });
  if ((d.vibes.natureza ?? 0) >= 2 || (d.vibes.aventura ?? 0) >= 2) list.push({ term: "repelente de insetos", why: "natureza e trilhas" }, { term: "tênis de trilha", why: "caminhos de terra e pedra" });
  list.push({ term: "carregador portátil", why: "fotos e mapas gastam bateria" });
  return list.slice(0, 6);
}
