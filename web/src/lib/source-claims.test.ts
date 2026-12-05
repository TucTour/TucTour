import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Climate and tide values in this app are hand-written or computed estimates (docs/data-provenance.md).
// No screen may credit an official source until there is a recorded reference for the value.
const CLAIM =
  /\bINMET\b|\bDHN\b|\bCopel\b|Marinha do Brasil|mar[ée]s? oficia|vazão oficial|dados (climatol[óo]gicos |históricos )?reais|históricos reais|clima real|s[ée]ries? histórica|normais climatol|60 anos|auditad/i;

// Lines telling the traveller to check the official table themselves.
const ALLOWED = /não substitui/;

const COMMENT = /^(\/\/|\*|\/\*|\{\/\*|import )/;

function claims(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : claims(path);
    if (!/\.(tsx?|json)$/.test(entry.name) || entry.name.includes(".test.")) return [];
    let inBlock = false;
    return readFileSync(path, "utf8")
      .split("\n")
      .flatMap((raw, index) => {
        const line = raw.trim();
        const skip = inBlock || COMMENT.test(line);
        if (line.includes("*/")) inBlock = false;
        else if (line.includes("/*")) inBlock = true;
        return !skip && CLAIM.test(line) && !ALLOWED.test(line) ? [`${path}:${index + 1} ${line}`] : [];
      });
  });
}

describe("source claims", () => {
  it("no screen credits a source without a reference", () => {
    expect(claims(join(__dirname, ".."))).toEqual([]);
  });
});
