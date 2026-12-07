import { describe, expect, it } from "vitest";
import { byId, allDestinations } from "@/lib/tuc/catalog";
import { DEFAULT_PREFS } from "../engine";
import { costOf, filterDestinations, similar } from "../facts";

describe("filterDestinations", () => {
  it("keeps region, style and budget filters together", () => {
    const prefs = { ...DEFAULT_PREFS, budget: 2500, vibes: ["natureza" as const] };
    const result = filterDestinations(prefs, "Centro-Oeste", true, "custo");
    for (const m of result) {
      expect(m.destination.region).toBe("Centro-Oeste");
      expect(m.destination.vibes.natureza).toBeGreaterThanOrEqual(2);
      expect(m.cost).toBeLessThanOrEqual(2500);
    }
    expect(filterDestinations(DEFAULT_PREFS, "", false, "nota")).toHaveLength(allDestinations().length);
  });
});

describe("costOf", () => {
  const bonito = byId("bonito")!;

  it("scales with people and comfort", () => {
    const one = costOf(bonito, DEFAULT_PREFS, "medio", 1);
    expect(costOf(bonito, DEFAULT_PREFS, "medio", 2).total).toBe(one.total * 2);
    expect(costOf(bonito, DEFAULT_PREFS, "economico", 1).total).toBeLessThan(one.total);
    expect(costOf(bonito, DEFAULT_PREFS, "conforto", 1).total).toBeGreaterThan(one.total);
    expect(one.total).toBe(one.transport + one.stay);
  });

  it("suggests other destinations only", () => {
    expect(similar(bonito, DEFAULT_PREFS).map((m) => m.destination.id)).not.toContain("bonito");
  });
});
