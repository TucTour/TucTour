"use client";

import { useEffect, useState } from "react";
import { getWeather } from "@/api/client";
import { forecastLine, weatherCityOf } from "@/lib/tuc/forecast";

type Result = { id: string; line: string | null };

/**
 * Today's forecast for a destination, from the backend. `undefined` while loading, `null` when the destination has
 * no forecast or the backend answers nothing usable (error, empty, 404/503): the caller then shows nothing.
 */
export function useForecast(destinationId: string): string | null | undefined {
  const city = weatherCityOf(destinationId);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!city) return;
    let live = true;
    getWeather(city)
      .then((forecast) => live && setResult({ id: destinationId, line: forecastLine(forecast) }))
      .catch(() => live && setResult({ id: destinationId, line: null }));
    return () => { live = false; };
  }, [city, destinationId]);

  if (!city) return null;
  return result?.id === destinationId ? result.line : undefined;
}
