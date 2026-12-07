import type { components } from "@/api/schema";

export type Forecast = components["schemas"]["ForecastOut"];

/** One line for today, or null when the answer has no usable day (never zeros standing in for missing data). */
export function forecastLine(forecast: Forecast | null | undefined): string | null {
  const today = forecast?.days?.[0];
  if (!today || !Number.isFinite(today.tempMinC) || !Number.isFinite(today.tempMaxC)) return null;
  const rain = Number.isFinite(today.precipitationProbPct) && today.precipitationProbPct > 0 ? ` · chuva ${today.precipitationProbPct}%` : "";
  const label = today.weatherLabel ? ` · ${today.weatherLabel}` : "";
  return `${today.tempMinC}–${today.tempMaxC} °C${label}${rain}${forecast?.stale ? " (dado antigo)" : ""}`;
}
