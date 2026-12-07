import { describe, expect, it } from "vitest";
import { type Destination } from "@/data/tuc/destinations";
import { byId, allDestinations } from "@/lib/tuc/catalog";
import { sceneKindOf } from "../scene-kind";

describe("sceneKindOf", () => {
  it.each([
    ["gramado", "serra"],
    ["urubici", "serra"],
    ["florianopolis", "praia"],
    ["milagres", "praia"],
    ["foz", "agua"],
    ["bonito", "agua"],
    ["veadeiros", "cerrado"],
    ["tiradentes", "colonial"],
  ])("%s -> %s", (id, kind) => {
    expect(sceneKindOf(byId(id)!)).toBe(kind);
  });

  it("gives every destination a scenery", () => {
    for (const d of allDestinations()) expect(sceneKindOf(d)).toBeTruthy();
  });

  it("fits a city the app has never seen, from its data alone", () => {
    const base = byId("bonito")!;
    const dunes: Destination = { ...base, id: "novo", vibes: { aventura: 3 }, tagline: "Dunas e lagoas", story: "Lençóis de areia", culture: "", attractions: [] };
    expect(sceneKindOf(dunes)).toBe("dunas");
    const blank: Destination = { ...dunes, tagline: "", story: "", vibes: {} };
    expect(sceneKindOf(blank)).toBe("mata");
  });
});
