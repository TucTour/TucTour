import { describe, expect, it } from "vitest";
import catalog from "../../../../../api/app/data/destinations.json";
import { WORLDS } from "@/data/immersive/worlds";
import { creditFor } from "../credits";

describe("photo credits", () => {
  it("every photo a destination page can show is credited", () => {
    const shown = [
      ...catalog.destinations.flatMap((d) => d.gallery),
      ...WORLDS.flatMap((w) => [w.arrival.media, w.story.media, ...w.scenes.map((s) => s.media)].map((m) => m.src)),
    ];
    expect(shown.filter((src) => !creditFor(src))).toEqual([]);
  });
});
