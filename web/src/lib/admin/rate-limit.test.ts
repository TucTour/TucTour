import { expect, test } from "vitest";
import { MAX_ATTEMPTS, allowAttempt, forgetAttempts } from "./rate-limit";

test("blocks a key after the limit, until the window passes or it signs in", () => {
  for (let i = 0; i < MAX_ATTEMPTS; i++) expect(allowAttempt("a", 0)).toBe(true);
  expect(allowAttempt("a", 1)).toBe(false);
  expect(allowAttempt("b", 1)).toBe(true);
  expect(allowAttempt("a", 15 * 60_000)).toBe(true);
  for (let i = 0; i < MAX_ATTEMPTS; i++) allowAttempt("c", 0);
  forgetAttempts("c");
  expect(allowAttempt("c", 1)).toBe(true);
});
