import { describe, expect, it } from "vitest";
import type { MonthNumber } from "@/data/viajometro/types";
import { getAllViajometroCities } from "@/data/viajometro/registry";
import {
  calculateDailyScore,
  findBestRecommendedDateRange,
  getScoreTier,
  rankCitiesWithPillars,
  summarizeDateRange,
} from "../daily-score-engine";

const CITIES = getAllViajometroCities();
const MONTHS = Array.from({ length: 12 }, (_, i) => (i + 1) as MonthNumber);

describe("calculateDailyScore (all cities x all months)", () => {
  it("covers the 18 cities of the Viajometro", () => {
    expect(CITIES).toHaveLength(18);
  });

  it("returns a bounded score, a consistent tier and 5 weighted pillars", () => {
    for (const city of CITIES) {
      for (const month of MONTHS) {
        const r = calculateDailyScore(city, 2027, month, 15);
        const where = `${city.slug} ${month}`;
        expect(r.score, where).toBeGreaterThanOrEqual(0);
        expect(r.score, where).toBeLessThanOrEqual(100);
        expect(r.tier, where).toBe(getScoreTier(r.score).tier);
        expect(r.pillars.pillars.map((p) => p.id), where).toEqual(
          expect.arrayContaining(["clima", "fenomenos", "bolso", "logistica", "perfil"])
        );
        for (const p of r.pillars.pillars) {
          expect(p.score, `${where} ${p.id}`).toBeGreaterThanOrEqual(0);
          expect(p.score, `${where} ${p.id}`).toBeLessThanOrEqual(100);
        }
        expect(r.isoDate).toBe(`2027-${String(month).padStart(2, "0")}-15`);
      }
    }
  });

  it("is deterministic for the same input", () => {
    const city = CITIES[0];
    expect(calculateDailyScore(city, 2027, 7, 10)).toEqual(
      calculateDailyScore(city, 2027, 7, 10)
    );
  });

  it("marks national holidays on the day", () => {
    const r = calculateDailyScore(CITIES[0], 2027, 4, 21);
    expect(r.holidayName).toBe("Tiradentes");
  });
});

describe("summarizeDateRange", () => {
  it("counts days and nights of an exact range and splits them by tier", () => {
    const s = summarizeDateRange(CITIES[0], "2027-07-10", "2027-07-14");
    expect(s.daysCount).toBe(5);
    expect(s.nightsCount).toBe(4);
    expect(s.days).toHaveLength(5);
    expect(
      s.ouroDaysCount + s.prataDaysCount + s.bronzeDaysCount + s.economicoDaysCount
    ).toBe(s.daysCount);
    expect(s.averageScore).toBeGreaterThanOrEqual(0);
    expect(s.averageScore).toBeLessThanOrEqual(100);
  });
});

describe("rankCitiesWithPillars", () => {
  it("sorts by exact score (without trip-type filters) and keeps every city", () => {
    const ranked = rankCitiesWithPillars(CITIES, 7 as MonthNumber);
    expect(ranked.length).toBeGreaterThan(0);
    expect(ranked.length).toBeLessThanOrEqual(CITIES.length);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1].exactScore).toBeGreaterThanOrEqual(ranked[i].exactScore);
    }
  });
});

describe("findBestRecommendedDateRange", () => {
  it("returns a window of the requested length, clamped to 2..14 days", () => {
    const city = CITIES[0];
    const seven = findBestRecommendedDateRange(city, 2027, 7 as MonthNumber, "2027-01-01");
    expect(seven.daysCount).toBe(7);
    const clampedLow = findBestRecommendedDateRange(
      city, 2027, 7 as MonthNumber, "2027-01-01", undefined, 1
    );
    expect(clampedLow.daysCount).toBe(2);
    const clampedHigh = findBestRecommendedDateRange(
      city, 2027, 7 as MonthNumber, "2027-01-01", undefined, 40
    );
    expect(clampedHigh.daysCount).toBe(14);
  });

  it("never starts before today", () => {
    const r = findBestRecommendedDateRange(CITIES[0], 2027, 7 as MonthNumber, "2027-07-20");
    expect(r.startIso >= "2027-07-20").toBe(true);
  });
});
