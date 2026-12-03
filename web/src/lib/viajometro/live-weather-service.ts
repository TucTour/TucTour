import { getForecast, type DailyForecast } from "@/api/client";
import type { ViajometroCityModel } from "@/data/viajometro/types";

export type LiveDailyForecast = DailyForecast;

/**
 * Previsão dos próximos 14 dias, pela nossa API (que guarda em cache a resposta da fonte).
 * Retorna `null` de forma silenciosa se offline ou indisponível.
 */
export async function fetchLiveForecastForCity(
  city: ViajometroCityModel,
): Promise<Record<string, LiveDailyForecast> | null> {
  try {
    const { days } = await getForecast(city.slug);
    return Object.fromEntries(days.map((day) => [day.isoDate, day]));
  } catch {
    return null;
  }
}
