import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test as base } from "@playwright/test";

// The API serves this same file (api/app/data/destinations.json). Without a real API (the default), the browser gets it from here.
const file = JSON.parse(readFileSync(resolve(process.cwd(), "../api/app/data/destinations.json"), "utf-8"));
// Drafts are not served by the API, so they are not mocked either.
export const catalog = { ...file, destinations: file.destinations.filter((d: { reviewPending?: boolean; reviewedBy?: string }) => d.reviewPending || d.reviewedBy) };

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
        await page.route("**/api/forecasts/*", (route) => route.fulfill({ status: 404, json: { message: "Destino desconhecido" } }));
        // Prices live in the API too; here they only follow the choices, with round numbers.
        await page.route("**/api/budgets?*", (route) => {
          const q = new URL(route.request().url()).searchParams;
          const people = Number(q.get("people"));
          const stay = Number(q.get("days")) * 100 * people * (q.get("comfort") === "conforto" ? 2 : 1);
          const options = (["aviao", "onibus", "carro"] as const).map((mode, i) => {
            const total = stay + (i + 1) * 100 * people;
            const perPerson = total / people;
            const lines = [{ label: "Transporte (ida e volta)", value: total - stay, kind: "estimativa" }, { label: "Atividades e passeios", value: null, kind: "indisponivel" }];
            return { mode, distanceKm: 1000, each: (i + 1) * 100, lines, total, perPerson, difference: Number(q.get("budget")) - perPerson, fits: perPerson <= Number(q.get("budget")), partial: true };
          });
          return route.fulfill({ json: { options } });
        });
        await page.route("**/api/products?*", (route) => route.fulfill({ json: { affiliate: false, products: [{ term: "capa de chuva", why: "chuva no mês", url: "https://lista.mercadolivre.com.br/capa-de-chuva" }] } }));
        // The conversation lives in the API too; here it only echoes, so the panel can be exercised.
        await page.route("**/api/conversations/replies", (route) => {
          const q = route.request().postDataJSON();
          const messages = [{ text: q.text ? `Ouvi: ${q.text}` : `Estamos em ${catalog.destinations.find((d: { id: string }) => d.id === q.about.destination)?.name}` }];
          return route.fulfill({ json: { context: q.context, messages, chips: [{ label: "Me surpreenda" }], mood: "ask" } });
        });
        // Scoring lives in the API (its tests cover it); here only the narrowing, with a flat grade.
        await page.route("**/api/rankings", (route) => {
          const q = route.request().postDataJSON();
          const matches = [...catalog.destinations]
            .reverse() // a fixed order, so no screen depends on the real grades
            .filter((d: { id: string; region: string }) => (!q.ids || q.ids.includes(d.id)) && !q.exclude.includes(d.id) && (!q.region || d.region === q.region) && d.id !== q.similar_to)
            .slice(0, q.limit ?? undefined)
            .sort((a: { id: string }, b: { id: string }) => (q.sort === "nome" ? a.id.localeCompare(b.id) : 0))
            .map((d: { id: string; tagline: string }) => ({ destinationId: d.id, score: 80, cost: 1000, headline: d.tagline, criteria: [], scoreByMonth: q.with_months ? Array(12).fill(80) : null }));
          return route.fulfill({ json: { matches } });
        });
      }
      await use();
    },
    { auto: true },
  ],
});

export { expect };
