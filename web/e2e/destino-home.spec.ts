import { expect, test } from "@playwright/test";

test("destination home: biome chip changes theme, shows the Tuc loading and then the new tours", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Serra da Canastra");

  await page.getByRole("radio", { name: "Mata Atlântica" }).click();
  await expect(page.getByRole("status")).toContainText("Procurando passeios em João Pessoa");
  await expect(page.locator("article.dh-card")).toHaveCount(3, { timeout: 10_000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("João Pessoa");
  await expect(page.locator(".dh-pill")).toHaveText("Mata Atlântica");
});

test("destination home: search suggests a destination and Enter selects it", async ({ page }) => {
  await page.goto("/");
  const busca = page.getByRole("combobox", { name: "Buscar destino" });
  await busca.fill("manaus");
  await expect(page.getByRole("option")).toHaveCount(1);
  await busca.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Manaus");
});

test("destination home: save button toggles and the destination link leaves the page", async ({ page }) => {
  await page.goto("/");
  const coracao = page.getByRole("button", { name: "Salvar passeio" }).first();
  await coracao.click();
  await expect(page.getByRole("button", { name: "Remover dos salvos" })).toHaveCount(1);

  await page.getByRole("link", { name: "Ver destino" }).click();
  await expect(page).toHaveURL(/\/viajometro\/ouro-preto-tiradentes-capitolio-mg/);
});
