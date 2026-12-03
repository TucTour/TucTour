import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getAllViajometroCities } from "@/data/viajometro/registry";

const MIRROR = fileURLToPath(new URL("../../../../../api/app/data/city_coords.json", import.meta.url));

/** The API needs where each city is to fetch its forecast. Refresh with UPDATE_API_MIRROR=1 npm test. */
describe("api/app/data/city_coords.json", () => {
  it("matches the city registry", () => {
    const expected = Object.fromEntries(
      getAllViajometroCities()
        .map((c) => [c.slug, { lat: c.coordinates.lat, lng: c.coordinates.lng, coastal: c.biome === "litoral" }] as const)
        .sort(([a], [b]) => a.localeCompare(b)),
    );
    if (process.env.UPDATE_API_MIRROR) writeFileSync(MIRROR, `${JSON.stringify(expected, null, 2)}\n`);
    expect(JSON.parse(readFileSync(MIRROR, "utf-8"))).toEqual(expected);
  });
});
