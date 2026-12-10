import { describe, expect, it } from "vitest";
import { grade } from "@/components/hybrid/ui";
import { tiedWithLeader, type Match } from "../ranking";

// The API scores 0-100; people only ever see 0,0 to 10,0 (ADR 0007).
describe("0 to 10 grade", () => {
  it("shows one decimal with a comma, up to 10,0", () => {
    expect([0, 7, 86, 100].map(grade)).toEqual(["0,0", "0,7", "8,6", "10,0"]);
  });

  it("keeps every score distinct and in order, so the ranking does not move", () => {
    const shown = Array.from({ length: 101 }, (_, score) => Number(grade(score).replace(",", ".")));
    expect(shown.every((value, i) => i === 0 || value > shown[i - 1])).toBe(true);
  });

  it("ties exactly the grades that differ by at most 0,1", () => {
    const match = (score: number) => ({ score }) as Match;
    expect(tiedWithLeader([match(86), match(85), match(84)]).map((m) => grade(m.score))).toEqual(["8,5"]);
  });
});
