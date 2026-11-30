import { expect, test } from "@playwright/test";

for (const path of ["/", "/viajometro", "/conheca-o-tuc", "/privacidade", "/termos"]) {
  test(`${path} responds and renders a heading`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
  });
}
