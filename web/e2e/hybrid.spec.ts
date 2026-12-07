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
  await expect(page.getByText("melhor", { exact: true }).first()).toBeVisible();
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

// Phase 1: choose the destination, its attractions, how to get there and what to bring.
test("trip: choose, mark attractions, pick transport, see products", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/viajometro/destino/bonito");
  await expect(page.getByText("Você ainda não escolheu o destino")).toBeVisible();

  // marking an attraction chooses its destination and lands in the summary
  await page.getByRole("checkbox", { name: /Flutuar com as piraputangas/ }).check();
  await expect(page.getByText("Bonito é o destino da sua viagem")).toBeVisible();
  await expect(page.locator("dd", { hasText: "Flutuar com as piraputangas" })).toBeVisible();
  await page.getByRole("checkbox", { name: /Flutuar com as piraputangas/ }).uncheck();
  await expect(page.getByText("nenhuma marcada ainda")).toBeVisible();

  // transport: the choice shows in the summary and the search link carries origin and destination
  await page.getByRole("button", { name: /^Carro/ }).click();
  await expect(page.getByText(/de carro, para 2 pessoas/)).toBeVisible();
  const href = await page.getByRole("link", { name: /Pesquisar carro até Bonito/ }).getAttribute("href");
  expect(href).toContain("travelmode=driving");

  // products: plain Mercado Livre search, no affiliate ids configured in CI
  const ml = page.getByRole("link", { name: /Buscar no Mercado Livre/ }).first();
  expect(await ml.getAttribute("href")).toMatch(/^https:\/\/lista\.mercadolivre\.com\.br\/[a-z0-9-]+$/);

  // swap the destination: the next stages follow
  // client-side navigation: the trip lives in memory
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Destinos" }).click();
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await page.getByRole("link", { name: /Ver cidade\s*Gramado/ }).click();
  await page.getByRole("button", { name: "Trocar para Gramado" }).click();
  await expect(page.getByText("Gramado é o destino da sua viagem")).toBeVisible();
});

test("city showcase: slides change on demand, pause holds, and it loops", async ({ page }) => {
  await page.goto("/viajometro/destino/bonito");
  const showcase = page.getByRole("region", { name: "Lugares de Bonito" });
  const title = showcase.getByRole("heading", { level: 2 });
  await expect(title).toHaveText("Flutuar com as piraputangas");
  await showcase.getByRole("button", { name: "Próximo lugar" }).click();
  await expect(title).toHaveText("Descer à Gruta do Lago Azul");
  await showcase.getByRole("button", { name: "Lugar anterior" }).click();
  await showcase.getByRole("button", { name: "Lugar anterior" }).click();
  await expect(title).toHaveText("Sopa que se come de garfo");
  await showcase.getByRole("button", { name: /Pausar/ }).click();
  await expect(showcase.getByRole("button", { name: /Retomar/ })).toBeVisible();
});

// Discovery: the questions come first and their answers land in the catalogue filters.
test("destinations: answer the questions, see the filters applied, edit and clear them", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await expect(page.getByRole("heading", { level: 1, name: "Quando você quer viajar?" })).toBeVisible();
  await page.getByRole("button", { name: "dezembro" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(page.getByRole("heading", { level: 1, name: /Quanto quer gastar/ })).toBeVisible();
  await page.getByRole("button", { name: "Voltar" }).click(); // going back keeps the answer
  await expect(page.getByRole("button", { name: "dezembro", pressed: true })).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Família com crianças" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();

  await page.getByRole("button", { name: "Praia" }).click();
  await page.getByRole("button", { name: "Calor" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Sul", exact: true }).click();
  await page.getByRole("button", { name: /^Ver \d+ destino/ }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Destinos para dezembro" })).toBeVisible();
  const active = page.getByRole("list", { name: "Filtros ativos" });
  for (const label of ["Praia", "Calor", "Sul"]) await expect(active.getByRole("button", { name: new RegExp(`^${label}`) })).toBeVisible();
  await page.getByRole("button", { name: "Todos os filtros" }).click(); // the full panel mirrors the answers
  await expect(page.getByRole("dialog", { name: "Todos os filtros" }).getByRole("button", { name: "Família com crianças", pressed: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(/Florianópolis/).first()).toBeVisible();


  // the answers survive leaving and coming back
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Início" }).click();
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Destinos" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Destinos para dezembro" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Filtros ativos" }).getByRole("button", { name: /^Sul/ })).toBeVisible();

  await active.getByRole("button", { name: /^Sul/ }).click(); // remove one
  await expect(active.getByRole("button", { name: /^Sul/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Limpar tudo" }).click(); // clear all
  await expect(page.getByRole("list", { name: "Filtros ativos" })).toHaveCount(0);
});

test("destinations on a phone: filters open as a panel and apply", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/viajometro/destinos");
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await page.getByRole("button", { name: "Todos os filtros" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Praia" }).click();
  await page.getByRole("button", { name: /^Ver \d+ destino/ }).click();
  await expect(page.getByRole("list", { name: "Filtros ativos" })).toBeVisible();
});
