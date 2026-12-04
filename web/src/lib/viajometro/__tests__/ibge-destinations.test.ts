import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DESTINATIONS } from "@/data/tuc/destinations";
import { getAllViajometroCities } from "@/data/viajometro/registry";

const FILE = fileURLToPath(new URL("../../../../../api/app/data/destination_ibge.json", import.meta.url));

/** The API ties every published destination to IBGE municipality codes. */
describe("api/app/data/destination_ibge.json", () => {
  it("covers exactly the Tuc destinations and the Viajometro cities", () => {
    const mapped: Record<string, number[]> = JSON.parse(readFileSync(FILE, "utf-8"));
    const published = [...DESTINATIONS.map((d) => d.id), ...getAllViajometroCities().map((c) => c.slug)];
    expect(Object.keys(mapped).sort()).toEqual([...new Set(published)].sort());
    for (const codes of Object.values(mapped)) expect(codes.length).toBeGreaterThan(0);
  });
});
