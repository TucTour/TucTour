import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// The screen is off the site until after the launch (#279); remove this line when it comes back.
test.skip(true, "Passeios perto de você is hidden (#279)");

const SCREEN = "/viajometro/passeios";
const SOURCE = {
  name: "OpenStreetMap",
  attribution: "© colaboradores do OpenStreetMap",
  url: "https://www.openstreetmap.org/copyright",
};
const WATERFALL = {
  id: 1,
  name: "Cachoeira do Roncador",
  category: "waterfall",
  distance_km: 87.4,
  lat: -6.75,
  lng: -35.63,
  municipality: { code: 2501807, name: "Bananeiras", uf: "PB" },
  attributes: {},
  kind: "community",
  confidence: null,
  collected_at: "2026-12-04T12:00:00Z",
  source: SOURCE,
  also_from: [],
  score: 75,
  coverage: 0.88,
  reasons: [
    { key: "preference", note: "É cachoeira, como você pediu", score: 100 },
    { key: "confidence", note: "Dados ainda sem conferência", score: null },
  ],
};

test.use({ viewport: { width: 390, height: 844 } });

// The API has its own tests: here it is a fixed answer.
async function fakeApi(page: Page) {
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/interpretations", (route) => route.fulfill({ json: { preferences: { categories: ["waterfall"] } } }));
  await page.route("**/api/places/municipalities", (route) =>
    route.fulfill({ json: [{ code: 2507507, name: "João Pessoa", uf: "PB", places: 3 }] }),
  );
  await page.route("**/api/places/recommend", (route) => {
    sent.push(route.request().postDataJSON());
    return route.fulfill({
      json: {
        items: [WATERFALL],
        total: 1,
        distance_type: "straight_line",
        origin: "position",
        suggested_radius_km: null,
        message: null,
      },
    });
  });
  return sent;
}

test("asks for a waterfall and opens a result, with attribution on screen", async ({ page, context }) => {
  const sent = await fakeApi(page);
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: -7.12, longitude: -34.85 });
  await page.goto(SCREEN);
  await page.getByRole("button", { name: "Quero conhecer uma cachoeira" }).click();
  await expect(page.getByText("Agora me diga de onde procurar.")).toBeVisible();
  expect(sent).toHaveLength(0); // no position asked, no search

  await page.getByRole("button", { name: "Usar minha localização" }).click();
  await page.getByText("Cachoeira do Roncador").click();
  await expect(page.getByText("É cachoeira, como você pediu")).toBeVisible();
  await expect(page.getByRole("link", { name: SOURCE.attribution }).last()).toBeVisible();
  expect(sent[0]).toMatchObject({ lat: -7.12, lng: -34.85, preferences: { categories: ["waterfall"] } });
  const [content, screen] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(content).toBeLessThanOrEqual(screen);
});

test("refusing the location leaves the city list working", async ({ page }) => {
  const sent = await fakeApi(page); // permission not granted: the browser refuses
  await page.goto(SCREEN);
  await page.getByRole("button", { name: "Usar minha localização" }).click();
  await expect(page.getByText("Sem problema: escolha uma cidade na lista.")).toBeVisible();
  await page.getByLabel("ou uma cidade").selectOption({ label: "João Pessoa" });
  await expect(page.getByText("Cachoeira do Roncador")).toBeVisible();
  expect(sent[0]).toMatchObject({ municipality: 2507507 });
});
