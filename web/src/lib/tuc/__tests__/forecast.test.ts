import { describe, expect, it } from "vitest";
import { forecastLine, weatherCityOf, type Forecast } from "../forecast";

const day = { isoDate: "2026-12-07", tempMinC: 14, tempMaxC: 24, precipitationMm: 0, precipitationProbPct: 0, windMaxKnots: 5, windGustKnots: 9, uvIndexMax: 6, weatherCode: 0, weatherLabel: "Céu limpo", waveHeightMaxM: null, swellHeightMaxM: null };
const forecast = (patch: Partial<Forecast> = {}): Forecast => ({ fetched_at: "2026-12-07T12:00:00Z", stale: false, days: [day], ...patch });

describe("forecastLine", () => {
  it("describes today", () => {
    expect(forecastLine(forecast())).toBe("14–24 °C · Céu limpo");
    expect(forecastLine(forecast({ days: [{ ...day, precipitationProbPct: 60 }] }))).toBe("14–24 °C · Céu limpo · chuva 60%");
  });

  it("marks an old cached answer", () => {
    expect(forecastLine(forecast({ stale: true }))).toContain("(dado antigo)");
  });

  it("returns null instead of inventing numbers when there is nothing usable", () => {
    expect(forecastLine(null)).toBeNull();
    expect(forecastLine(forecast({ days: [] }))).toBeNull();
    expect(forecastLine(forecast({ days: [{ ...day, tempMinC: NaN }] }))).toBeNull();
  });
});

describe("weatherCityOf", () => {
  it("maps the destinations the backend can forecast and nothing else", () => {
    expect(weatherCityOf("gramado")).toBe("gramado-canela-rs");
    expect(weatherCityOf("florianopolis")).toBeNull();
  });
});
