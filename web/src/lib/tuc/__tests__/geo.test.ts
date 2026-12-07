import { describe, expect, it } from "vitest";
import { nearestOrigin } from "../geo";

describe("nearestOrigin", () => {
  it("maps a position in Rio Grande do Sul to Porto Alegre", () => {
    expect(nearestOrigin(-29.68, -53.8)).toBe("poa"); // Santa Maria
    expect(nearestOrigin(-29.17, -51.52)).toBe("poa"); // Caxias do Sul
  });

  it("maps other regions to their closest departure city", () => {
    expect(nearestOrigin(-3.73, -38.52)).toBe("rec"); // Fortaleza
    expect(nearestOrigin(-23.0, -46.0)).toBe("sao");
  });

  it("returns null for a missing or invalid position", () => {
    expect(nearestOrigin(null, null)).toBeNull();
    expect(nearestOrigin(undefined, -50)).toBeNull();
    expect(nearestOrigin(NaN, -50)).toBeNull();
    expect(nearestOrigin(120, -50)).toBeNull();
  });
});
