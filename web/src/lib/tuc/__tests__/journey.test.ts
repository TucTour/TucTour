import { describe, expect, it } from "vitest";
import { byId } from "@/lib/tuc/catalog";
import { worldById } from "@/data/immersive/worlds";
import { buildItinerary, placesFor } from "../journey";

describe("buildItinerary", () => {
  it("balances the places over the days in the order they were marked", () => {
    expect(buildItinerary(["a", "b", "c", "d", "e"], 3)).toEqual([["a", "d"], ["b", "e"], ["c"]]);
  });

  it("keeps a moved place on its day and fills around it", () => {
    expect(buildItinerary(["a", "b", "c"], 2, { a: 2 })).toEqual([["b", "c"], ["a"]]);
  });

  it("ignores a day that no longer exists and entries for places that were unmarked", () => {
    expect(buildItinerary(["a", "b"], 2, { a: 9, ghost: 1 })).toEqual([["a"], ["b"]]);
  });

  it("always has at least one day", () => {
    expect(buildItinerary([], 0)).toEqual([[]]);
  });
});

describe("placesFor", () => {
  it("uses attractions and food when the city has no immersive world", () => {
    const tiradentes = byId("tiradentes")!;
    const places = placesFor(tiradentes, worldById("tiradentes"));
    expect(places.map((p) => p.category)).toEqual(["Pontos turísticos", "Pontos turísticos", "Pontos turísticos", "Gastronomia", "Gastronomia"]);
    expect(places.every((p) => !p.pin && !p.photo)).toBe(true);
  });

  it("carries photo, pin and facts from the scenes of a world", () => {
    const places = placesFor(byId("bonito")!, worldById("bonito"));
    const float = places.find((p) => p.name === "Flutuar com as piraputangas")!;
    expect(float.photo && float.pin && float.scene).toBeTruthy();
  });
});
