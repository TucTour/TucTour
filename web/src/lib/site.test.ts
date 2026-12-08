import { afterEach, describe, expect, it, vi } from "vitest";

const load = async (env: Record<string, string>) => {
  vi.resetModules();
  for (const name of ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_URL_DO_SITE", "VERCEL_PROJECT_PRODUCTION_URL"]) vi.stubEnv(name, env[name] ?? "");
  return (await import("./site")).URL_DO_SITE;
};

describe("URL_DO_SITE", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("ignores variables left empty", async () => {
    expect(await load({})).toBe("http://localhost:3000");
  });

  it("uses the production domain Vercel reports", async () => {
    expect(await load({ VERCEL_PROJECT_PRODUCTION_URL: "tuctour.vercel.app" })).toBe("https://tuctour.vercel.app");
  });

  it("lets the configured address win", async () => {
    expect(await load({ NEXT_PUBLIC_SITE_URL: "https://example.com/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe("https://example.com");
  });
});
