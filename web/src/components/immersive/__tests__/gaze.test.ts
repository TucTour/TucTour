import { describe, expect, it } from "vitest";
import { gazeAt } from "../gaze";

describe("gazeAt", () => {
  it("turns to the side of the pointer and keeps the rig's range", () => {
    expect(gazeAt(900, 0, false)).toMatchObject({ facingRight: true, x: 1 });
    expect(gazeAt(-900, 0, true)).toMatchObject({ facingRight: false, x: 1 });
  });

  it("does not flip inside the dead zone", () => {
    expect(gazeAt(10, 0, true).facingRight).toBe(true);
    expect(gazeAt(-10, 0, false).facingRight).toBe(false);
  });

  it("leans the beak towards the pointer on either side", () => {
    expect(gazeAt(500, 900, false).lean).toBe(12);
    expect(gazeAt(-500, 900, true).lean).toBe(-12);
  });
});
