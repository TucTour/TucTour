import type { components } from "./schema";

/** Browser calls go to /api/v1/*, which next.config.ts proxies to the API (API_URL stays server-side). */
const BASE = "/api/v1";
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

function detailMessage(body: unknown, fallback: string): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: unknown };
    if (typeof first.msg === "string") return first.msg.replace(/^Value error, /, "");
  }
  return fallback;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, timeoutMs = TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}${path}`, { ...init, signal: controller.signal });
    const body: unknown = await res.json().catch(() => null); // 204 has no body
    if (!res.ok) throw new ApiError(res.status, detailMessage(body, `Erro ${res.status}`));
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

export type LeadInput = components["schemas"]["LeadIn"];
export type LeadResult = components["schemas"]["LeadOut"];

export const postLead = (lead: LeadInput) =>
  apiFetch<LeadResult>("/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
  });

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

export type ModelPreferences = components["schemas"]["Preferences"];

/** Short timeout: the traveller is waiting and the predefined answers are always there. */
export const postInterpret = (text: string) =>
  apiFetch<components["schemas"]["InterpretOut"]>(
    "/interpret",
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) },
    6_000,
  );

export type DailyForecast = components["schemas"]["DailyForecast"];

export const getForecast = (citySlug: string) =>
  apiFetch<components["schemas"]["ForecastOut"]>(`/weather/${encodeURIComponent(citySlug)}`);

export const getHealth = () => apiFetch<{ status: string }>("/health");
