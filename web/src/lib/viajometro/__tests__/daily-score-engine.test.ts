import { describe, expect, it } from "vitest";
import {
  calculateLunarPhase,
  getBrazilianHolidaysForYear,
  getScoreTier,
  parseIsoParts,
  toIsoDate,
} from "../daily-score-engine";

describe("toIsoDate / parseIsoParts", () => {
  it("pads month and day and round-trips", () => {
    expect(toIsoDate(2026, 3, 7)).toBe("2026-03-07");
    expect(parseIsoParts("2026-03-07")).toEqual({ year: 2026, month: 3, day: 7 });
  });

  it("clamps an out-of-range month", () => {
    expect(parseIsoParts("2026-13-01").month).toBe(12);
    expect(parseIsoParts("2026-00-01").month).toBe(1);
  });
});

describe("getScoreTier", () => {
  it.each([
    [100, "ouro"],
    [88, "ouro"],
    [87.9, "prata"],
    [75, "prata"],
    [74.9, "bronze"],
    [62, "bronze"],
    [61.9, "economico"],
    [0, "economico"],
  ])("score %s -> %s", (score, tier) => {
    expect(getScoreTier(score).tier).toBe(tier);
  });
});

describe("getBrazilianHolidaysForYear", () => {
  it("includes fixed national holidays", () => {
    const h = getBrazilianHolidaysForYear(2026);
    expect(h.get("2026-01-01")).toBe("Ano Novo");
    expect(h.get("2026-04-21")).toBe("Tiradentes");
    expect(h.get("2026-05-01")).toBe("Dia do Trabalho");
  });

  it("returns the cached map for the same year", () => {
    expect(getBrazilianHolidaysForYear(2027)).toBe(getBrazilianHolidaysForYear(2027));
  });
});

describe("calculateLunarPhase", () => {
  it("returns a named phase for any date", () => {
    const p = calculateLunarPhase(2026, 11, 29);
    expect(p.phaseName).toBeTruthy();
    expect(p.emoji).toBeTruthy();
  });
});
