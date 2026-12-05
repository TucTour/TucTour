import { describe, expect, it } from "vitest";
import { interpret } from "@/lib/tuc/engine";
import { categoryName, mapUrl, outingPreferences, reasonMark } from "@/lib/tuc/experiences";

describe("outing preferences", () => {
  it("keeps the filters, vibes and month, not the trip budget or profile", () => {
    const said = "cachoeira barata em julho com 4 mil, com as crianças";
    expect(outingPreferences(interpret(said))).toEqual({
      categories: ["waterfall"],
      price: "cheap",
      children: true,
      vibes: ["natureza"],
      month: 6,
    });
  });

  it("sends nothing when nothing was said", () => {
    expect(outingPreferences(interpret("qualquer coisa"))).toEqual({});
  });

  it("marks a known no differently from a yes and from not knowing", () => {
    expect([reasonMark(100), reasonMark(0), reasonMark(null)]).toEqual(["✓", "✗", "?"]);
  });

  it("names categories and links the map", () => {
    expect([categoryName("waterfall"), categoryName("other")]).toEqual(["Cachoeira", "other"]);
    expect(mapUrl(-7.1, -34.8)).toBe("https://www.openstreetmap.org/?mlat=-7.1&mlon=-34.8#map=15/-7.1/-34.8");
  });
});
