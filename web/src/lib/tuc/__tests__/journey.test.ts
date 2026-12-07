import { describe, expect, it } from "vitest";
import { byId } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { DEFAULT_PREFS } from "../engine";
import { buildItinerary, placesFor, tripBudget } from "../journey";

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

describe("tripBudget", () => {
  const d = byId("tiradentes")!;
  const prefs = { ...DEFAULT_PREFS, budget: 3000 };

  it("never turns a missing value into zero", () => {
    const b = tripBudget(d, prefs, "carro", 2, "medio");
    expect(b.lines.find((l) => l.label === "Atividades e passeios")).toMatchObject({ value: null, kind: "indisponivel" });
    expect(b.partial).toBe(true);
    expect(b.total).toBe(b.lines[0].value! + b.lines[1].value!);
  });

  it("compares the cost per person with the budget per person", () => {
    const b = tripBudget(d, prefs, "carro", 2, "medio");
    expect(b.perPerson).toBe(Math.round(b.total / 2));
    expect(b.difference).toBe(3000 - b.perPerson);
    expect(b.fits).toBe(b.difference >= 0);
  });

  it("changes the total when the transport changes", () => {
    expect(tripBudget(d, prefs, "aviao", 2, "medio").total).not.toBe(tripBudget(d, prefs, "onibus", 2, "medio").total);
  });
});
