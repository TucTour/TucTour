import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BRAZIL_STATES } from "../../../data/tuc/brazil-outline";
import { BRAZIL_BOX, fitBox, pan, place, spread, zoomAt, type Pin } from "../map";

const recife = { lat: -8.05, lng: -34.9 };
const salvador = { lat: -12.97, lng: -38.5 };
const { destinations } = JSON.parse(readFileSync("../api/app/data/destinations.json", "utf-8")) as { destinations: { uf: string; lat: number; lng: number }[] };

const closest = (pins: Pin[]) => Math.min(...pins.flatMap((a, i) => pins.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));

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

  // A phone: the map is about 358px wide and a touch target is 24px.
  it("leaves no two destinations on top of each other, even on a phone", () => {
    const size = 358;
    const pins = destinations.map((d) => {
      const { left, top } = place(d, BRAZIL_BOX);
      return { x: (left / 100) * size, y: (top / 100) * size };
    });
    expect(closest(pins)).toBeLessThan(5);
    const apart = spread(pins, 24, size);
    expect(closest(apart)).toBeGreaterThanOrEqual(23);
    for (const p of apart) expect(Math.min(p.x, p.y, size - p.x, size - p.y)).toBeGreaterThanOrEqual(12);
  });

  it("moves a leader far less than the pin it collides with", () => {
    const [leader, other] = spread([{ x: 50, y: 50 }, { x: 52, y: 50 }], 24, 100, 1);
    expect(Math.abs(leader.x - 50)).toBeLessThan(3);
    expect(Math.abs(other.x - 52)).toBeGreaterThan(15);
  });

  it("does not move pins that already have room", () => {
    const pins = [{ x: 20, y: 20 }, { x: 80, y: 80 }];
    expect(spread(pins, 24, 100)).toEqual(pins);
  });

  it("zooms around the spot under the finger and stays inside the country", () => {
    const closer = zoomAt(BRAZIL_BOX, 2, 0.25, 0.75);
    expect(closer.w).toBe(BRAZIL_BOX.w / 2);
    // The point at a quarter of the width and three quarters of the height has not moved.
    expect(closer.x + 0.25 * closer.w).toBeCloseTo(BRAZIL_BOX.x + 0.25 * BRAZIL_BOX.w);
    expect(closer.y + 0.75 * closer.h).toBeCloseTo(BRAZIL_BOX.y + 0.75 * BRAZIL_BOX.h);
    expect(zoomAt(BRAZIL_BOX, 0.1, 0.5, 0.5)).toEqual(BRAZIL_BOX);
    expect(zoomAt(BRAZIL_BOX, 100, 0.5, 0.5).w).toBe(5);
    const lost = pan(closer, 1000, -1000);
    expect(lost.x).toBeLessThanOrEqual(BRAZIL_BOX.x + BRAZIL_BOX.w - lost.w / 2);
    expect(lost.y).toBeGreaterThanOrEqual(BRAZIL_BOX.y - lost.h / 2);
  });

  it("has an outline for the state of every destination", () => {
    const drawn = new Set(BRAZIL_STATES.map((s) => s.uf));
    expect(drawn.size).toBe(27);
    for (const s of BRAZIL_STATES) expect(s.name.length).toBeGreaterThan(3);
    for (const d of destinations) expect(drawn).toContain(d.uf);
  });
});
