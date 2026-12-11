import { describe, expect, it } from "vitest";
import { BRAZIL_BOX, fitBox, place } from "../map";

const recife = { lat: -8.05, lng: -34.9 };
const salvador = { lat: -12.97, lng: -38.5 };

describe("map", () => {
  it("fits every point inside a square box", () => {
    const box = fitBox([recife, salvador]);
    expect(box.w).toBe(box.h);
    for (const p of [recife, salvador]) {
      const { left, top } = place(p, box);
      expect(left).toBeGreaterThan(0);
      expect(left).toBeLessThan(100);
      expect(top).toBeGreaterThan(0);
      expect(top).toBeLessThan(100);
    }
  });

  it("keeps surroundings around a lone point and falls back to the country", () => {
    expect(fitBox([recife]).w).toBe(8);
    expect(place(recife, fitBox([recife]))).toEqual({ left: 50, top: 50 });
    expect(fitBox([])).toBe(BRAZIL_BOX);
  });
});
