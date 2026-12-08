import { describe, expect, it } from "vitest";
import { categoryName, mapUrl, outingPreferences, reasonMark } from "@/lib/tuc/experiences";

describe("outing preferences", () => {
  it("keeps the filters, vibes and month, not the trip budget or profile", () => {
    const read = { categories: ["waterfall" as const], price: "cheap" as const, children: true, vibes: ["natureza" as const], month: 0, budget: 4000, profile: "familia" as const, days: null };
    expect(outingPreferences(read)).toEqual({ categories: ["waterfall"], price: "cheap", children: true, vibes: ["natureza"], month: 0 });
  });

  it("sends nothing when nothing was read", () => {
    expect(outingPreferences(null)).toEqual({});
    expect(outingPreferences({ categories: [], price: null })).toEqual({});
  });

  it("marks a known no differently from a yes and from not knowing", () => {
    expect([reasonMark(100), reasonMark(0), reasonMark(null)]).toEqual(["✓", "✗", "?"]);
  });

  it("names categories and links the map", () => {
    expect([categoryName("waterfall"), categoryName("other")]).toEqual(["Cachoeira", "other"]);
    expect(mapUrl(-7.1, -34.8)).toBe("https://www.openstreetmap.org/?mlat=-7.1&mlon=-34.8#map=15/-7.1/-34.8");
  });
});
