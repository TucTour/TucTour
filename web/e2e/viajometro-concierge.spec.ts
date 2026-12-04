import { expect, test, type Page } from "@playwright/test";

const BASE = "/viajometro/descobrir";

test.use({ viewport: { width: 390, height: 844 } });

async function expectNoSideScroll(page: Page) {
  const [content, screen] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(content).toBeLessThanOrEqual(screen);
}

async function discover(page: Page) {
  await page.goto(BASE);
  await page.getByRole("button", { name: "Quero viajar, mas ainda não sei para onde" }).click();
  await expectNoSideScroll(page);
  await page.getByRole("button", { name: /Cerca de R\$/ }).first().click();
  await page.getByRole("button", { name: "Continuar" }).or(page.getByRole("button", { name: "Me surpreenda" })).click();
  await page.getByRole("button", { name: "Família com crianças" }).click();
  await page.getByRole("button", { name: "Ver o que o TUC encontrou" }).click();
  await page.waitForURL(/#viajometro$/);
}

test("REQ-1: a visitor reaches recommendations without login or side scroll", async ({ page }) => {
  await discover(page);
  await expect(page.getByRole("heading", { level: 1, name: "Viajômetro" })).toBeVisible();
  await expectNoSideScroll(page);
});

test("REQ-2: the top recommendation explains all seven criteria", async ({ page }) => {
  await discover(page);
  const why = page.locator("article").first();
  for (const label of ["Orçamento", "Época", "Clima", "Duração", "Distância", "Experiência", "Perfil"]) {
    await expect(why.getByText(label, { exact: true })).toBeVisible();
  }
});

test("REQ-3: two destinations can be compared side by side", async ({ page }) => {
  await discover(page);
  const pick = page.getByRole("button", { name: /^Comparar(?! lado)/ });
  await pick.first().click();
  await pick.first().click();
  await page.getByRole("button", { name: "Comparar lado a lado" }).click();
  await expect(page.getByRole("table").locator("thead th")).toHaveCount(3);
  await expectNoSideScroll(page);
});

test("REQ-5: the catalogue searches and filters without scores or TUC opinions", async ({ page }) => {
  await page.goto(`${BASE}#explorar`);
  await page.getByLabel("Pesquisar").fill("cataratas");
  await expect(page.getByText("1 destino", { exact: true })).toBeVisible();
  await expect(page.locator("main")).not.toContainText("%");
  await expect(page.getByRole("img", { name: /Tuc/ })).toHaveCount(0);
  await expectNoSideScroll(page);
});

test("destination page has no itinerary or experiences", async ({ page }) => {
  await page.goto(`${BASE}#destino/gramado`);
  await expect(page.getByRole("heading", { level: 1, name: "Gramado" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Roteiro|Experiências/ })).toHaveCount(0);
  await expectNoSideScroll(page);
});

test("REQ-16: own address, not indexed, home untouched", async ({ page, request }) => {
  await page.goto(BASE);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(BASE);
  expect(await (await request.get("/")).text()).not.toContain(BASE);
});

test("REQ-15: the journey sends anonymous events and asks the preference", async ({ page }) => {
  const events: { nome: string; valor?: string; sessao: string }[] = [];
  await page.route("**/api/v1/events", async (route) => {
    events.push(route.request().postDataJSON());
    await route.fulfill({ status: 204 });
  });

  await discover(page);
  await page.getByRole("button", { name: /^Abrir / }).first().click();
  await page.getByRole("button", { name: "Não conhecia" }).click();
  await page.getByRole("button", { name: "Quero ir" }).click();
  await page.getByRole("button", { name: "Explorar sozinho" }).click();
  await page.getByRole("button", { name: "Prefiro com o TUC" }).click();
  await expect(page.getByText("Anotado. Obrigado por contar!")).toBeVisible();

  await expect
    .poll(() => events.map((e) => e.nome))
    .toEqual([
      "descoberta_iniciada",
      "recomendacao_exibida",
      "destino_aberto",
      "ja_conhecia",
      "quero_ir",
      "uso_catalogo",
      "preferencia",
    ]);
  expect(new Set(events.map((e) => e.sessao)).size).toBe(1);
});

async function typeSentence(page: Page, sentence: string) {
  await page.goto(BASE);
  await expect(page.getByText(/Não escreva dados pessoais/)).toBeVisible();
  await page.getByLabel("Conte ao TUC o que você procura").fill(sentence);
  await page.getByRole("button", { name: "Descobrir", exact: true }).click();
}

test("REQ-6: what the model read from the sentence drives the questions", async ({ page }) => {
  await page.route("**/api/v1/interpret", (route) =>
    route.fulfill({ json: { preferences: { budget: 5000, vibes: ["praia"] } } }),
  );
  await typeSentence(page, "alguma coisa boa");
  await expect(page.getByText(/Entendi: .*praia/)).toBeVisible();
  await expect(page.getByText("Pergunta 1 de 2")).toBeVisible();
});

test("REQ-7: without the model the journey follows the predefined answers", async ({ page }) => {
  await page.route("**/api/v1/interpret", (route) => route.fulfill({ status: 500, body: "boom" }));
  await typeSentence(page, "quero praia");
  await expect(page.getByText(/Entendi: .*praia/)).toBeVisible();
});
