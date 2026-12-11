import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { fromValues, toValues, type Destination } from "./destination-form";

const { destinations } = JSON.parse(readFileSync("../api/app/data/destinations.json", "utf-8")) as { destinations: Destination[] };

test("opening and saving a destination changes nothing, for every destination there is", () => {
  for (const file of destinations) {
    const d: Destination & Record<string, unknown> = { ...file };
    for (const key of ["reviewedBy", "reviewedAt", "reviewPending"]) delete d[key];
    expect(fromValues(toValues(d)), d.id).toEqual({ hidden: false, sources: [], ...d });
  }
});

test("an empty number is refused instead of becoming zero", () => {
  expect(fromValues({}).daily).toBeNaN();
});
