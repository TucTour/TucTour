import { describe, expect, it } from "vitest";
import { costGap, tiedWithLeader, type Match } from "../ranking";

const match = (score: number, cost = 1000) => ({ score, cost }) as Match;

describe("technical tie", () => {
  it("takes everyone within one point of the leader, and nobody further", () => {
    const list = [match(86), match(86), match(85), match(84)];
    expect(tiedWithLeader(list)).toEqual(list.slice(1, 3));
    expect(tiedWithLeader([match(90), match(88)])).toEqual([]);
    expect(tiedWithLeader([match(90)])).toEqual([]);
  });

  it("says what tells them apart", () => {
    expect(costGap(match(86, 1000), match(86, 1250))).toMatch(/250\D* mais caro$/);
    expect(costGap(match(86, 1000), match(85, 900))).toMatch(/100\D* mais barato$/);
    expect(costGap(match(86), match(86))).toBe("mesmo custo");
  });
});
