import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test as base } from "@playwright/test";

// The API serves this same file (api/app/data/destinations.json). Without a real API (the default), the browser gets it from here.
const catalog = JSON.parse(readFileSync(resolve(process.cwd(), "../api/app/data/destinations.json"), "utf-8"));

const rad = (deg: number) => (deg * Math.PI) / 180;
const km = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const h = Math.sin(rad(bLat - aLat) / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLng - aLng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

export const test = base.extend<{ catalog: void }>({
  catalog: [
    async ({ page }, use) => {
      if (!process.env.E2E_API) {
        await page.route("**/api/destinations", (route) => route.fulfill({ json: catalog.destinations }));
        await page.route("**/api/origins", (route) => route.fulfill({ json: catalog.origins }));
        await page.route("**/api/origins/nearest*", (route) => {
          const url = new URL(route.request().url());
          const lat = Number(url.searchParams.get("lat"));
          const lng = Number(url.searchParams.get("lng"));
          const nearest = [...catalog.origins].sort((a, b) => km(lat, lng, a.lat, a.lng) - km(lat, lng, b.lat, b.lng))[0];
          return route.fulfill({ json: nearest });
        });
        await page.route("**/api/holidays/next*", (route) => route.fulfill({ json: { name: "Ano-Novo", date: "2027-01-01" } }));
        await page.route("**/api/forecasts/*", (route) => route.fulfill({ status: 404, json: { detail: "Destino desconhecido" } }));
      }
      await use();
    },
    { auto: true },
  ],
});

export { expect };
