import { describe, expect, it } from "vitest";
import { byId } from "@/lib/tuc/catalog";
import { DEFAULT_PREFS } from "../engine";
import { costOf } from "../facts";

describe("costOf", () => {
  const bonito = byId("bonito")!;

  it("scales with people and comfort", () => {
    const one = costOf(bonito, DEFAULT_PREFS, "medio", 1);
    expect(costOf(bonito, DEFAULT_PREFS, "medio", 2).total).toBe(one.total * 2);
    expect(costOf(bonito, DEFAULT_PREFS, "economico", 1).total).toBeLessThan(one.total);
    expect(costOf(bonito, DEFAULT_PREFS, "conforto", 1).total).toBeGreaterThan(one.total);
    expect(one.total).toBe(one.transport + one.stay);
  });
});
