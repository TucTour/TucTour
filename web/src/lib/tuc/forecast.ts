import type { components } from "@/api/schema";

export type Forecast = components["schemas"]["ForecastOut"];

/** The backend forecasts by its own city ids; only these destinations have one today. */
const WEATHER_CITY: Record<string, string> = {
  gramado: "gramado-canela-rs",
  bonito: "bonito-ms",
  foz: "foz-do-iguacu-pr",
  tiradentes: "ouro-preto-tiradentes-capitolio-mg",
};

export const weatherCityOf = (destinationId: string): string | null => WEATHER_CITY[destinationId] ?? null;

/** One line for today, or null when the answer has no usable day (never zeros standing in for missing data). */
export function forecastLine(forecast: Forecast | null | undefined): string | null {
  const today = forecast?.days?.[0];
  if (!today || !Number.isFinite(today.tempMinC) || !Number.isFinite(today.tempMaxC)) return null;
  const rain = Number.isFinite(today.precipitationProbPct) && today.precipitationProbPct > 0 ? ` · chuva ${today.precipitationProbPct}%` : "";
  const label = today.weatherLabel ? ` · ${today.weatherLabel}` : "";
  return `${today.tempMinC}–${today.tempMaxC} °C${label}${rain}${forecast?.stale ? " (dado antigo)" : ""}`;
}
