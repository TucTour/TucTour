import { describe, expect, it } from "vitest";
import { localDate } from "../local-date";

describe("localDate", () => {
  it("keeps the local day late in the evening", () => {
    expect(localDate(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});
