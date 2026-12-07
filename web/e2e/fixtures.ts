import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test as base } from "@playwright/test";

// The API serves this same file (api/app/data/destinations.json). Without a real API (the default), the browser gets it from here.
const catalog = JSON.parse(readFileSync(resolve(process.cwd(), "../api/app/data/destinations.json"), "utf-8"));

export const test = base.extend<{ catalog: void }>({
  catalog: [
    async ({ page }, use) => {
      if (!process.env.E2E_API) {
        await page.route("**/api/destinations", (route) => route.fulfill({ json: catalog.destinations }));
        await page.route("**/api/origins", (route) => route.fulfill({ json: catalog.origins }));
      }
      await use();
    },
    { auto: true },
  ],
});

export { expect };
