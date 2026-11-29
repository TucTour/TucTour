import type { ViajometroCityModel } from "@/data/viajometro/types";

export interface LiveDailyForecast {
  isoDate: string;
  tempMinC: number;
  tempMaxC: number;
  precipitationMm: number;
  precipitationProbPct: number;
  windMaxKnots: number;
  windGustKnots: number;
  uvIndexMax: number;
  weatherCode: number;
  weatherLabel: string;
  waveHeightMaxM: number | null;
  swellHeightMaxM: number | null;
}

interface CacheEntry {
  fetchedAtMs: number;
  data: Record<string, LiveDailyForecast>;
}

const FORECAST_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 30 * 60 * 1000;

function translateWmoWeatherCode(code: number): string {
  if (code === 0) return "Céu limpo";
  if (code === 1 || code === 2) return "Sol com poucas nuvens";
  if (code === 3) return "Tempo nublado";
  if (code === 45 || code === 48) return "Neblina / cerração";
  if (code >= 51 && code <= 57) return "Garoa leve";
  if (code >= 61 && code <= 63) return "Chuva leve a moderada";
  if (code >= 65 && code <= 67) return "Chuva forte";
  if (code >= 80 && code <= 82) return "Pancadas rápidas de chuva";
  if (code >= 95) return "Pancadas com trovoadas";
  return "Tempo variável";
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/**
 * Busca a previsão meteorológica real para os próximos 14 dias (Open-Meteo)
 * diretamente no navegador do viajante, somando altura de ondas quando o destino é costeiro.
 * Retorna `null` de forma silenciosa se offline ou indisponível.
 */
export async function fetchLiveForecastForCity(
  city: ViajometroCityModel,
  externalSignal?: AbortSignal
): Promise<Record<string, LiveDailyForecast> | null> {
  if (typeof window === "undefined") return null;

  const cacheKey = city.slug;
  const cached = FORECAST_CACHE.get(cacheKey);
  const now = Date.now();
  if (cached && now - cached.fetchedAtMs < CACHE_TTL_MS) {
    return cached.data;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6500);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const { lat, lng } = city.coordinates;
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max` +
      `&wind_speed_unit=kn&timezone=America%2FSao_Paulo&forecast_days=14`;

    const marineUrl =
      city.biome === "litoral"
        ? `https://marine-api.open-meteo.com/v1/marine?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
          `&daily=wave_height_max,swell_wave_height_max&timezone=America%2FSao_Paulo&forecast_days=14`
        : null;

    const [weatherSettled, marineSettled] = await Promise.allSettled([
      fetch(weatherUrl, { signal: controller.signal }).then((res) =>
        res.ok ? res.json() : null
      ),
      marineUrl
        ? fetch(marineUrl, { signal: controller.signal }).then((res) =>
            res.ok ? res.json() : null
          )
        : Promise.resolve(null),
    ]);

    if (weatherSettled.status !== "fulfilled" || !weatherSettled.value?.daily) {
      return null;
    }

    const daily = weatherSettled.value.daily as Record<string, unknown[]>;
    const dates = Array.isArray(daily.time) ? (daily.time as string[]) : [];
    if (dates.length === 0) return null;

    const marineMap = new Map<
      string,
      { waveHeightMaxM: number | null; swellHeightMaxM: number | null }
    >();

    if (
      marineSettled.status === "fulfilled" &&
      marineSettled.value &&
      typeof marineSettled.value === "object"
    ) {
      const mDaily = (marineSettled.value as { daily?: Record<string, unknown[]> })
        .daily;
      if (mDaily && Array.isArray(mDaily.time)) {
        const mDates = mDaily.time as string[];
        for (let i = 0; i < mDates.length; i += 1) {
          const waveRaw = mDaily.wave_height_max?.[i];
          const swellRaw = mDaily.swell_wave_height_max?.[i];
          marineMap.set(mDates[i], {
            waveHeightMaxM:
              typeof waveRaw === "number" && Number.isFinite(waveRaw)
                ? Number(waveRaw.toFixed(2))
                : null,
            swellHeightMaxM:
              typeof swellRaw === "number" && Number.isFinite(swellRaw)
                ? Number(swellRaw.toFixed(2))
                : null,
          });
        }
      }
    }

    const result: Record<string, LiveDailyForecast> = {};
    for (let i = 0; i < dates.length; i += 1) {
      const isoDate = dates[i];
      if (!isoDate) continue;
      const wmo = Math.round(asNumber(daily.weather_code?.[i], 1));
      const marine = marineMap.get(isoDate);

      result[isoDate] = {
        isoDate,
        tempMinC: Math.round(asNumber(daily.temperature_2m_min?.[i], 20)),
        tempMaxC: Math.round(asNumber(daily.temperature_2m_max?.[i], 28)),
        precipitationMm: Number(
          asNumber(daily.precipitation_sum?.[i], 0).toFixed(1)
        ),
        precipitationProbPct: Math.round(
          asNumber(daily.precipitation_probability_max?.[i], 0)
        ),
        windMaxKnots: Number(
          asNumber(daily.wind_speed_10m_max?.[i], 8).toFixed(1)
        ),
        windGustKnots: Number(
          asNumber(daily.wind_gusts_10m_max?.[i], 12).toFixed(1)
        ),
        uvIndexMax: Math.round(asNumber(daily.uv_index_max?.[i], 7)),
        weatherCode: wmo,
        weatherLabel: translateWmoWeatherCode(wmo),
        waveHeightMaxM: marine?.waveHeightMaxM ?? null,
        swellHeightMaxM: marine?.swellHeightMaxM ?? null,
      };
    }

    FORECAST_CACHE.set(cacheKey, { fetchedAtMs: now, data: result });
    return result;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}
