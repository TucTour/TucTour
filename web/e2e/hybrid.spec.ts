import { expect, test } from "@playwright/test";

// REQ-2: discover, decide and visit without ever opening the Tuc panel.
test("home to destinations to city to comparison without the conversation", async ({ page }) => {
  await page.goto("/viajometro");
  await page.getByRole("button", { name: "Ver destinos" }).click();
  await expect(page).toHaveURL(/\/viajometro\/destinos$/);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();

  await page.getByRole("link", { name: "Ver cidade" }).first().click();
  await expect(page.getByRole("heading", { name: "Planejar a viagem" })).toBeVisible();
  await page.getByRole("button", { name: /Comparar com outro/ }).click();

  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Comparar (1)" }).click();
  await page.getByLabel("Adicionar destino").selectOption("bonito");
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByText("★ melhor").first()).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a scene shows its facts and the panel opens with that context", async ({ page }) => {
  await page.goto("/viajometro/destino/bonito/flutuacao");
  await expect(page.getByText("Preço est.")).toBeVisible();
  await page.getByRole("button", { name: "Ouvir o Tuc" }).click();
  await page.getByRole("button", { name: "Perguntar sobre isso" }).click();
  const panel = page.getByRole("dialog", { name: "Conversa com o Tuc" });
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});
