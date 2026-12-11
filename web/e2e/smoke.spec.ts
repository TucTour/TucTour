import { expect, test } from "./fixtures";

// REQ-1: every published screen of the hybrid model renders.
const SCREENS = [
  "/viajometro",
  "/viajometro/destinos",
  "/viajometro/destino/bonito",
  "/viajometro/destino/urubici",
  "/viajometro/destino/bonito/flutuacao",
  "/viajometro/comparar",
  "/privacidade",
  "/creditos",
  "/termos",
];

for (const path of SCREENS) {
  test(`${path} renders without errors or side scroll`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    // REQ-3
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    expect(errors).toEqual([]);
  });
}

for (const path of ["/", "/planejador-inteligente", "/viajometro/joao-pessoa-pb", "/viajometro/descobrir"]) {
  test(`${path} was removed and lands on the home`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/\/viajometro$/);
  });
}

test("the hidden tours screen leads home and nothing links to it", async ({ page }) => {
  await page.goto("/viajometro/passeios");
  await expect(page).toHaveURL(/\/viajometro$/);
  await expect(page.locator('a[href="/viajometro/passeios"]')).toHaveCount(0);
  expect(await (await page.request.get("/sitemap.xml")).text()).not.toContain("passeios");
});
