import type { components } from "./schema";
import type { Destination, Origin } from "@/data/tuc/destinations";
import type { Catalog } from "@/lib/tuc/catalog";

/** Browser calls go to /api/*, which next.config.ts proxies to the API (API_URL stays server-side). */
const BASE = "/api";
const TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Every API error is `{ code, message, requestId }`; anything else (a proxy page) gets the fallback. */
function errorMessage(body: unknown, fallback: string): string {
  const message = (body as { message?: unknown } | null)?.message;
  return typeof message === "string" ? message : fallback;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, timeoutMs = TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}${path}`, { ...init, signal: controller.signal });
    const body: unknown = await res.json().catch(() => null); // 204 has no body
    if (!res.ok) throw new ApiError(res.status, errorMessage(body, `Erro ${res.status}`));
    return body as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError(0, "A API demorou demais para responder.");
    }
    throw new ApiError(0, "Sem conexão com o servidor.");
  } finally {
    clearTimeout(timer);
  }
}

export type EventInput = components["schemas"]["EventIn"];

export const postEvent = (event: EventInput) =>
  apiFetch<null>("/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
    keepalive: true,
  });

export type Recommendation = components["schemas"]["RecommendOut"];

/** POST so the position never lands in a URL or an access log. */
export const postRecommend = (query: Partial<components["schemas"]["RecommendIn"]>) =>
  apiFetch<Recommendation>("/places/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(query),
  });

export const getPlaceMunicipalities = () =>
  apiFetch<components["schemas"]["MunicipalityCountOut"][]>("/places/municipalities");

/** Short timeout: the traveller is waiting. */
export const postInterpret = (text: string) =>
  apiFetch<components["schemas"]["InterpretOut"]>(
    "/interpretations",
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) },
    6_000,
  );

/** Forecast for a destination id (the API knows where each one is). */
export const getWeather = (destinationId: string) => apiFetch<components["schemas"]["ForecastOut"]>(`/forecasts/${encodeURIComponent(destinationId)}`);

/** The departure city closest to a position. */
export const getNearestOrigin = (lat: number, lng: number) => apiFetch<Origin>(`/origins/nearest?lat=${lat}&lng=${lng}`);

/** The next holiday worth a trip, as of an ISO date. */
export const getNextHoliday = (date: string) => apiFetch<components["schemas"]["HolidayOut"]>(`/holidays/next?date=${date}`);

/** Destinations and departure cities, from the browser. */
export const getCatalog = async (): Promise<Catalog> => {
  const [destinations, origins] = await Promise.all([apiFetch<Destination[]>("/destinations"), apiFetch<Origin[]>("/origins")]);
  return { destinations, origins };
};

/** Scores, filters and orders destinations for a traveller's preferences. */
export const postRanking = (query: components["schemas"]["RankingIn"]) =>
  apiFetch<components["schemas"]["RankingOut"]>("/rankings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(query),
  });

export type BudgetQuery = { destination: string; origin: string; days: number; people: number; comfort: "economico" | "medio" | "conforto"; budget: number };
export type TransportOption = components["schemas"]["TransportOptionOut"];

export const getBudget = (query: BudgetQuery) =>
  apiFetch<components["schemas"]["BudgetOut"]>(`/budgets?${new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)]))}`);

export const getProducts = (destination: string, month: number) =>
  apiFetch<components["schemas"]["ProductsOut"]>(`/products?destination=${encodeURIComponent(destination)}&month=${month}`);

export const postReply = (body: components["schemas"]["ReplyIn"]) =>
  apiFetch<components["schemas"]["ReplyOut"]>("/conversations/replies", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
