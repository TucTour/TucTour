import { expect, test } from "@playwright/test";

// Journey 1: Viajômetro -> lead -> PDF. Needs the API + Postgres (CI sets E2E_API=1; see web/README).
test.skip(!process.env.E2E_API, "needs the API running (set E2E_API=1)");

const CITY = "/viajometro/joao-pessoa-pb";

test("lead is saved through the API and the PDF downloads", async ({ page }) => {
  await page.goto(CITY);
  await page.locator("#lead-nome").fill("Teste E2E");
  await page.locator("#lead-whatsapp").fill("(83) 99999-1234");
  await page.locator('#cronograma-pdf input[type="checkbox"]').check();

  const leadResponse = page.waitForResponse((r) => r.url().includes("/api/v1/leads"));
  const download = page.waitForEvent("download");
  await page.locator('#cronograma-pdf button[type="submit"]').click();

  const res = await leadResponse;
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ ok: true, id: expect.any(String) });
  expect((await download).suggestedFilename()).toMatch(/^cronograma-tuctour-joao-pessoa-pb-.*\.pdf$/);
});

test("consent is required before the lead is sent", async ({ page }) => {
  let sent = false;
  await page.route("**/api/v1/leads", (route) => {
    sent = true;
    return route.continue();
  });
  await page.goto(CITY);
  await page.locator("#lead-nome").fill("Sem Consentimento");
  await page.locator("#lead-whatsapp").fill("(83) 99999-1234");
  await page.locator('#cronograma-pdf button[type="submit"]').click();

  await expect(page.getByText(/consentimento LGPD/i).first()).toBeVisible();
  expect(sent).toBe(false);
});
