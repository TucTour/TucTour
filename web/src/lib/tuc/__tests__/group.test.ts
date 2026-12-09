import { describe, expect, it } from "vitest";
import { companyName, DEFAULT_PREFS, GROUP_PRESETS, groupLabel, patchPrefs, perPerson, presetOf, profileOf } from "../engine";

describe("group", () => {
  it("derives the profile the way the server does", () => {
    expect(profileOf({ adults: 1, teens: 0, children: 0 })).toBe("solo");
    expect(profileOf({ adults: 2, teens: 0, children: 0 })).toBe("casal");
    expect(profileOf({ adults: 2, teens: 0, children: 1 })).toBe("familia");
    expect(profileOf({ adults: 3, teens: 0, children: 0 })).toBe("amigos");
    expect(profileOf({ adults: 1, teens: 1, children: 0 })).toBe("amigos");
  });

  it("keeps profile and group in step", () => {
    const family = patchPrefs(DEFAULT_PREFS, { profile: "familia" });
    expect(family.group).toEqual(GROUP_PRESETS.familia);
    const custom = patchPrefs(family, { group: { adults: 3, teens: 1, children: 0 } });
    expect(custom.profile).toBe("amigos");
    expect(presetOf(custom.group)).toBeNull();
    expect(companyName(custom.group)).toBe("4 pessoas");
  });

  it("writes the group out loud and splits the budget per head", () => {
    expect(groupLabel({ adults: 2, teens: 1, children: 2 })).toBe("2 adultos, 1 jovem e 2 crianças");
    expect(groupLabel({ adults: 1, teens: 0, children: 0 })).toBe("1 adulto");
    expect(perPerson({ ...DEFAULT_PREFS, budget: 6000, group: { adults: 2, teens: 0, children: 1 } })).toBe(2000);
  });
});
