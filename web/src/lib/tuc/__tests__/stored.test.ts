import { describe, expect, it } from "vitest";
import { isDays, isStringList, parseStored } from "../stored";

describe("parseStored", () => {
  it("returns what was kept and ignores anything else", () => {
    expect(parseStored('["bonito"]', [], isStringList)).toEqual(["bonito"]);
    expect(parseStored(null, [], isStringList)).toEqual([]);
    expect(parseStored("{broken", [], isStringList)).toEqual([]);
    expect(parseStored('{"a":1}', [], isStringList)).toEqual([]);
    expect(parseStored('{"bonito":{"Gruta":"2"}}', {}, isDays)).toEqual({});
  });
});
