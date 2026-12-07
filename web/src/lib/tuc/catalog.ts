// The destination and origin catalogue, loaded from the API by CatalogProvider before any screen renders.
// A module store keeps the pure engines (engine, facts, trip, journey) synchronous.
import type { Destination, Origin } from "@/data/tuc/destinations";

export interface Catalog {
  destinations: Destination[];
  origins: Origin[];
}

let current: Catalog = { destinations: [], origins: [] };

export const setCatalog = (catalog: Catalog) => {
  current = catalog;
};

export const allDestinations = () => current.destinations;
export const allOrigins = () => current.origins;
export const allRegions = () => [...new Set(current.destinations.map((d) => d.region))];
export const byId = (id: string) => current.destinations.find((d) => d.id === id);

/** The city the traveller leaves from. Throws on an id the API does not know, which would be a bug. */
export const originOf = (id: string): Origin => {
  const origin = current.origins.find((o) => o.id === id);
  if (!origin) throw new Error(`Unknown origin "${id}"`);
  return origin;
};
