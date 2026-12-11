import type { Locator, Page } from "@playwright/test";
import { catalog, expect, test } from "./fixtures";

/** The destination list is paginated: turn the pages until the wanted card is on screen. */
async function turnTo(page: Page, wanted: Locator) {
  await expect(page.getByRole("navigation", { name: "Paginação" })).toBeVisible();
  const next = page.getByRole("button", { name: "Próxima página" });
  while (!(await wanted.isVisible()) && (await next.isEnabled())) await next.click();
  return wanted;
}

// REQ-2: discover, decide and visit without ever opening the Tuc panel.
test("home to destinations to city to comparison without the conversation", async ({ page }) => {
  await page.goto("/viajometro");
  await page.getByRole("button", { name: "Ver destinos" }).click();
  await expect(page).toHaveURL(/\/viajometro\/destinos$/);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();

  await page.getByRole("link", { name: "Ver cidade" }).first().click();
  await expect(page.getByRole("navigation", { name: "Etapas da viagem" })).toBeVisible();
  await page.getByRole("button", { name: "Comparar" }).first().click();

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

const steps = (page: import("@playwright/test").Page) => page.getByRole("navigation", { name: "Etapas da viagem" });

// Skipping the questions or clearing the filters goes back to the month the traveller is in, not to a fixed one.
test("skip and clear keep the current month", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-02-10T12:00:00"));
  await page.goto("/viajometro/destinos");
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Destinos para fevereiro");

  await page.getByRole("button", { name: "Todos os filtros" }).click();
  const filters = page.getByRole("dialog", { name: "Todos os filtros" });
  await filters.getByRole("button", { name: /^mar/ }).click();
  await filters.getByRole("button", { name: "Limpar" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Destinos para fevereiro");
});

// A destination kept by the browser may have left the catalogue since the last visit.
test("a stored destination that no longer exists is ignored", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("viajometro.compare", '["cidade-removida","bonito"]');
    localStorage.setItem("viajometro.saved", '["cidade-removida"]');
    localStorage.setItem("viajometro.chosen", '"cidade-removida"');
  });
  await page.goto("/viajometro/destinos");
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await expect(page.getByRole("link", { name: "Comparar (1 de 3)" })).toBeVisible();
  await expect(page.getByLabel("0 destinos na lista Quero ir")).toBeVisible();
  await expect(page.getByRole("link", { name: /^Viagem:/ })).toHaveCount(0);
});

// The four-step journey: know, explore, arrive, summary, with one shared state.
test("trip: explore, route by day, pick transport, see it all in the summary", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/viajometro/destino/bonito");
  await expect(page.getByRole("heading", { level: 1, name: "Bonito" })).toBeVisible();

  await steps(page).getByRole("button", { name: /Resumo/ }).click();
  await expect(page.getByText("Você ainda não escolheu o destino")).toBeVisible();

  // marking a place chooses its destination and lands in the summary
  await steps(page).getByRole("button", { name: /Explorar/ }).click();
  await page.getByRole("button", { name: /Adicionar ao roteiro.*Flutuar com as piraputangas/ }).click();
  await page.getByRole("button", { name: /Adicionar ao roteiro.*Gruta do Lago Azul/ }).click();
  await steps(page).getByRole("button", { name: /Resumo/ }).click();
  await expect(page.getByText("Bonito é o destino da sua viagem")).toBeVisible();
  await expect(page.locator("dd", { hasText: "Flutuar com as piraputangas" })).toBeVisible();

  // the day chosen in the plan is the day in the summary
  await steps(page).getByRole("button", { name: /Explorar/ }).click();
  await page.getByLabel("Dia de Flutuar com as piraputangas").selectOption("2");
  await page.getByLabel("Dia de Descer à Gruta do Lago Azul").selectOption("2");
  await steps(page).getByRole("button", { name: /Resumo/ }).click();
  await expect(page.getByText(/Dia 2\s*· 2 lugares/)).toBeVisible();

  // unmarking updates the summary
  await steps(page).getByRole("button", { name: /Explorar/ }).click();
  await page.getByRole("button", { name: "Remover Flutuar com as piraputangas" }).click();
  await page.getByRole("button", { name: "Remover Descer à Gruta do Lago Azul" }).click();
  await steps(page).getByRole("button", { name: /Resumo/ }).click();
  await expect(page.getByText("nenhuma marcada ainda")).toBeVisible();

  // transport: the choice shows in the summary and the search link carries origin and destination
  await steps(page).getByRole("button", { name: /Como chegar/ }).click();
  const before = await page.getByText(/^~R\$/).first().textContent();
  await page.getByRole("button", { name: /^Ir de carro/ }).click();
  await expect(page.getByText(/Total estimado para 2 pessoas/)).toBeVisible();
  await steps(page).getByRole("button", { name: /Resumo/ }).click();
  await expect(page.getByText(/de carro, para 2 pessoas/)).toBeVisible();
  expect(before).toBeTruthy();
  const href = await page.getByRole("link", { name: /Pesquisar carro até Bonito/ }).getAttribute("href");
  expect(href).toContain("travelmode=driving");

  // products: plain Mercado Livre search, no affiliate ids configured in CI
  const ml = page.getByRole("link", { name: /Buscar no Mercado Livre/ }).first();
  expect(await ml.getAttribute("href")).toMatch(/^https:\/\/lista\.mercadolivre\.com\.br\/[a-z0-9-]+$/);

  // swap the destination: client-side navigation keeps the trip in memory
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Destinos" }).click();
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await (await turnTo(page, page.getByRole("link", { name: /Ver cidade\s*Gramado/ }))).click();
  await steps(page).getByRole("button", { name: /Resumo/ }).click();
  await page.getByRole("button", { name: "Trocar para Gramado" }).click();
  await expect(page.getByText("Gramado é o destino da sua viagem")).toBeVisible();
});

test("city presentation: chapters change on demand and the first slide carries the facts", async ({ page }) => {
  await page.goto("/viajometro/destino/bonito");
  const show = page.getByRole("region", { name: "Conhecer Bonito" });
  await expect(show.getByRole("heading", { level: 1, name: "Bonito" })).toBeVisible();
  await expect(show.getByText("Nota do Viajômetro")).toBeVisible();
  await show.getByRole("button", { name: "Próximo capítulo" }).click();
  await expect(show.getByRole("heading", { level: 2, name: "De onde vem" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(show.getByText("Cultura e arquitetura · 3 de")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await show.getByRole("button", { name: "Capítulo anterior" }).click();
  await expect(show.getByRole("heading", { level: 1, name: "Bonito" })).toBeVisible();
  await show.getByRole("button", { name: "Vamos montar sua viagem" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /O que você quer conhecer em Bonito/ })).toBeVisible();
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

// The Tuc is a character that lives on the page: one at a time, scenery by context, the Tuca on couple trips.
test("Tuc: one bird, Tuca on couple trips, flies and lands", async ({ page }) => {
  const birds = (variant: string) => page.locator(`[data-tuc-variant="${variant}"]`);
  await page.goto("/viajometro/destino/bonito");
  await expect(birds("tuc")).toHaveCount(1);
  await expect(birds("tuca")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Perguntar ao Tuc" })).toHaveCount(0);

  await page.goto("/viajometro/destino/gramado");
  await expect(birds("tuc")).toHaveCount(1);
  await expect(birds("tuca")).toHaveCount(1);

  // perched -> flying -> perched again, and the page stays clickable
  await expect(birds("tuc")).toHaveAttribute("data-tuc-mode", "flying", { timeout: 15_000 });
  await expect(birds("tuc")).toHaveAttribute("data-tuc-mode", "perched", { timeout: 10_000 });
  await page.getByRole("button", { name: "Vamos montar sua viagem" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /O que você quer conhecer em Gramado/ })).toBeVisible();

  await page.getByRole("button", { name: "Conversar com o Tuc" }).click();
  await expect(page.getByRole("dialog", { name: "Conversa com o Tuc" })).toBeVisible();
  await expect(birds("tuc")).toHaveCount(0);
});

test("Tuc has no fixed scenery: he stands on the page, not on the corner of the screen", async ({ page }) => {
  await page.goto("/viajometro/destino/bonito");
  await expect(page.getByRole("button", { name: "Conversar com o Tuc" })).toBeVisible();
  await expect(page.locator("[data-tuc-scene]")).toHaveCount(0);
});

// Product decision: the effects are part of the experience and nothing turns them off.
test("effects stay on even when the system asks for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/viajometro");
  await expect(page.locator("h1.sobe")).toHaveCSS("animation-name", "subir");
  await expect(page.getByRole("button", { name: /Deixar o Tuc/ })).toHaveCount(0);
});

test("Tuc: panel opens on the city he is in, focus comes back, scene pages keep their own story", async ({ page }) => {
  await page.goto("/viajometro/destino/bonito");
  const bubble = page.getByRole("status");
  await expect(bubble).toContainText("Bem-vindo a Bonito");
  await page.getByRole("button", { name: "Conversar com o Tuc" }).click();
  const panel = page.getByRole("dialog", { name: "Conversa com o Tuc" });
  await expect(panel).toContainText("Estamos em Bonito");
  await expect(page.getByLabel("Escreva para o Tuc")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Conversar com o Tuc" })).toBeFocused();
  await expect(bubble).toHaveText(""); // the story page is not told twice in a visit

  // a city without a conversation world opens the general talk instead of failing
  await page.goto("/viajometro/destino/tiradentes");
  await page.getByRole("button", { name: "Conversar com o Tuc" }).click();
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/viajometro/destino/bonito/flutuacao");
  await expect(page.locator('[data-tuc-variant="tuc"]')).toHaveCount(1);
  await expect(bubble).toHaveText("");
});

test("Tuc on the destination list brings the Tuca for a couple and the Tuca and two chicks for a family", async ({ page }) => {
  const birds = (variant: string) => page.locator(`[data-tuc-variant="${variant}"]`);
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  await expect(birds("tuc")).toHaveCount(1);
  await expect(birds("tuca")).toHaveCount(1);
  await expect(birds("chick")).toHaveCount(0);

  await page.getByRole("button", { name: /Quem vai/ }).click();
  await page.getByRole("button", { name: "Família" }).first().click();
  await expect(birds("tuc")).toHaveCount(1);
  await expect(birds("tuca")).toHaveCount(1);
  await expect(birds("chick")).toHaveCount(2);

  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Quem vai/ }).click();
  await page.getByRole("button", { name: "Amigos" }).first().click();
  await expect(birds("tuc")).toHaveCount(1);
  await expect(birds("tuca")).toHaveCount(0);
});

test("home form: the Quem vai select changes who flies with Tuc", async ({ page }) => {
  const birds = (variant: string) => page.locator(`[data-tuc-variant="${variant}"]`);
  await page.goto("/viajometro");
  const who = page.getByLabel("Quem vai");
  await expect(who).toHaveValue("casal");
  await expect(birds("tuca")).toHaveCount(1);
  await who.selectOption("familia");
  await expect(birds("tuca")).toHaveCount(1);
  await expect(birds("chick")).toHaveCount(2);
  await who.selectOption("solo");
  await expect(birds("tuca")).toHaveCount(0);
  await expect(birds("tuc")).toHaveCount(1);
});

test("home form on a phone: the budget is for the whole trip and the group can be a family", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/viajometro");
  await expect(page.getByLabel("Orçamento da viagem")).toHaveValue("6000");
  await expect(page.getByText("Por pessoa", { exact: true })).toHaveCount(0);
  await page.getByLabel("Quem vai").selectOption("familia");
  await page.getByRole("button", { name: "Ver destinos" }).click();
  await expect(page.getByText(/até R\$\s?6\.000 · família com crianças/)).toBeVisible();
  await expect(page.getByText(/R\$\s?6\.000 por pessoa/)).toHaveCount(0);
});

test("high season on a phone: says why, offers a calmer month and stays silent otherwise", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00-03:00")); // December: a peak
  await page.route("**/api/rankings", (route) => {
    const q = route.request().postDataJSON();
    const peak = q.prefs.month === 11 ? { reason: "férias escolares de fim de ano e Natal", betterMonth: 5, betterScore: 90 } : null;
    const matches = q.ids ? [{ destinationId: q.ids[0], score: 70, cost: 1000, headline: "x", criteria: [], scoreByMonth: Array(12).fill(70), peak }] : [];
    return route.fulfill({ json: { matches } });
  });
  await page.goto("/viajometro/destino/bonito");
  const note = page.getByRole("note");
  await expect(note).toContainText("alta temporada");
  await expect(note).toContainText("férias escolares de fim de ano e Natal");
  await expect(note).toContainText("a nota sobe de 7,0 para 9,0");
  expect((await note.boundingBox())!.x + (await note.boundingBox())!.width).toBeLessThanOrEqual(390); // fits the screen
  await page.getByRole("button", { name: "Ver em junho" }).click();
  await expect(note).toHaveCount(0); // June is not a peak: nothing is claimed
});

test("home form starts on the real current month and keeps a month the traveller picks", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00-03:00"));
  await page.goto("/viajometro");
  const month = page.getByLabel("Quando?");
  await expect(month).toHaveValue("11"); // December, not the July of the old constant
  await month.selectOption("2");
  await page.getByRole("link", { name: "Destinos" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: /Destinos para março/ }).or(page.getByText(/Pergunta 1 de 4/))).toBeVisible();
});

test.describe("departure city from the request", () => {
  test.use({ extraHTTPHeaders: { "x-vercel-ip-latitude": "-29.68", "x-vercel-ip-longitude": "-53.80" } });

  test("a visitor in Rio Grande do Sul leaves from Porto Alegre, not São Paulo", async ({ page }) => {
    await page.goto("/viajometro");
    await expect(page.getByLabel("Saindo de")).toHaveValue("poa");
  });
});

test("without a position the departure city keeps its default and a chosen one wins", async ({ page }) => {
  await page.goto("/viajometro");
  const from = page.getByLabel("Saindo de");
  await expect(from).toHaveValue("sao");
  await from.selectOption("rec");
  await expect(from).toHaveValue("rec");
});

test("city page shows the backend forecast, and nothing when the backend has none", async ({ page }) => {
  // While the page streams, React briefly holds a hidden copy outside <main>.
  const main = page.getByRole("main");
  await page.route("**/api/forecasts/gramado", (route) =>
    route.fulfill({ json: { fetched_at: "2026-12-07T12:00:00Z", stale: false, days: [{ isoDate: "2026-12-07", tempMinC: 14, tempMaxC: 24, precipitationMm: 0, precipitationProbPct: 40, windMaxKnots: 8, windGustKnots: 14, uvIndexMax: 8, weatherCode: 3, weatherLabel: "Tempo nublado", waveHeightMaxM: null, swellHeightMaxM: null }] } }),
  );
  await page.goto("/viajometro/destino/gramado");
  await expect(main.getByText("Previsão hoje")).toBeVisible();
  await expect(main.getByText("14–24 °C · Tempo nublado · chuva 40%")).toBeVisible();

  await page.route("**/api/forecasts/bonito", (route) => route.fulfill({ status: 503, json: { message: "Previsão indisponível agora." } }));
  await page.goto("/viajometro/destino/bonito");
  await expect(page.getByRole("heading", { level: 1, name: "Bonito" })).toBeVisible();
  await expect(main.getByText("Previsão hoje")).toHaveCount(0);

  await page.route("**/api/forecasts/florianopolis", (route) => route.fulfill({ status: 404, json: { message: "Destino desconhecido" } }));
  await page.goto("/viajometro/destino/florianopolis"); // the backend does not know it
  await expect(main.getByText("Previsão hoje")).toHaveCount(0);
});

test("the catalogue is asked of the API: a failure shows a retry and then the screen", async ({ page }) => {
  test.skip(!!process.env.E2E_API, "needs the server to start without the API");
  let down = true;
  await page.route("**/api/destinations", (route) => (down ? route.fulfill({ status: 503, json: { message: "off" } }) : route.fallback()));
  await page.goto("/viajometro");
  await expect(page.getByText("Não consegui carregar os destinos")).toBeVisible();
  down = false;
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await expect(page.getByRole("button", { name: "Ver destinos" })).toBeVisible();
});

test("home shows the next holiday the backend gives", async ({ page }) => {
  await page.goto("/viajometro");
  await expect(page.getByText(/Próximo feriado: .+, .+\./)).toBeVisible();
});

// The home has one month, one list and one set of filters: what is shown matches what was asked.
test("home: the month drives the ranking, and the journey goes on without the questions", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00-03:00"));
  await page.goto("/viajometro");
  const months = page.getByRole("group", { name: "Mês do ranking" });
  await expect(months.getByRole("button", { name: "dez" })).toHaveAttribute("aria-pressed", "true");

  await expect(months.getByRole("button")).toHaveCount(12);
  await expect(months.getByRole("button", { name: "mar" })).toContainText("destinos ótimos na época");

  await months.getByRole("button", { name: "mar" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Em alta para março" })).toBeVisible();
  // The picked tile shows the month's first place instead of the count.
  await expect(months.getByRole("button", { name: "mar" })).not.toContainText("na época");
  await expect(months.getByRole("button", { name: "mar" }).locator("img")).toBeVisible();
  await expect(page.getByLabel("Quando?")).toHaveValue("2");

  await page.getByRole("button", { name: /^Comparar / }).first().click();
  await expect(page.getByRole("link", { name: "Comparar (1 de 3)" })).toBeVisible();

  await page.getByRole("button", { name: "Ver ranking completo" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Destinos para março" })).toBeVisible();
});

test("saved and compared destinations are still there on the next visit", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  await (await turnTo(page, page.getByRole("button", { name: "Quero ir: Bonito" }))).click();
  await page.getByRole("button", { name: "Comparar Bonito" }).click();
  await page.reload();
  await page.getByText("Pular e ver todos").click();
  await turnTo(page, page.getByRole("button", { name: "Quero ir: Bonito" }));
  await expect(page.getByRole("button", { name: "Quero ir: Bonito" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Comparando Bonito" })).toBeVisible();
});

test("Tuc answers what is typed, and says so when he cannot", async ({ page }) => {
  await page.goto("/viajometro");
  await page.getByRole("button", { name: "Conversar com o Tuc" }).click();
  const panel = page.getByRole("dialog", { name: "Conversa com o Tuc" });
  const field = page.getByLabel("Escreva para o Tuc");
  await field.fill("praia em julho");
  await field.press("Enter");
  await expect(panel.getByText(/praia em julho/).first()).toBeVisible();
  await expect(panel.getByText("Tuc está pensando…")).toHaveCount(0);

  await page.route("**/api/conversations/replies", (route) => route.fulfill({ status: 503, json: { message: "off" } }));
  await field.fill("e agora?");
  await field.press("Enter");
  await expect(panel).toContainText("Não consegui responder agora");
});

// REQ-4: every published destination has the short page.
test("each destination page has photo credit, reason, cost range, maps and provenance", async ({ page }) => {
  test.setTimeout(catalog.destinations.length * 5_000); // one page load per destination
  for (const d of catalog.destinations) {
    await page.goto(`/viajometro/destino/${d.id}`);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1, name: d.name })).toBeVisible();
    await expect(main.getByText("Foto:")).toBeVisible();
    await expect(main.getByText("Por que combina:")).toBeVisible();
    await expect(main.getByText("Custo estimado")).toBeVisible();
    await expect(main.getByText(/R\$.* a R\$.* \/ pessoa/)).toBeVisible();
    await expect(main.getByRole("link", { name: `Abrir ${d.name} no Google Maps` })).toBeVisible();
    await main.getByRole("button", { name: "Mais sobre isso" }).click();
    await expect(main.getByText(d.reviewedBy ? `Revisado por ${d.reviewedBy}` : "ainda não passou por revisão")).toBeVisible();
  }
});

test("destinations are paginated and a filter change goes back to the first page", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  const pager = page.getByRole("navigation", { name: "Paginação" });
  await expect(page.getByRole("link", { name: /^Ver cidade/ })).toHaveCount(12);
  await pager.getByRole("button", { name: "Página 2" }).click();
  await expect(pager.getByRole("button", { name: "Página 2" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByText(/^Por que nº 13$/)).toBeVisible();
  await page.getByLabel(/Ordenar/).selectOption("nome");
  await expect(pager.getByRole("button", { name: "Página 1" })).toHaveAttribute("aria-current", "page");
});

test("filters keep the keyboard: the panel holds the focus and Escape gives it back", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  const open = page.getByRole("button", { name: "Todos os filtros" });
  await open.click();
  const panel = page.getByRole("dialog", { name: "Todos os filtros" });
  await expect(panel.getByLabel("Só o que cabe no orçamento")).toHaveCount(1);
  await page.keyboard.press("Shift+Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("main button, main a") && !document.activeElement.closest("dialog"))).toBe(false);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(open).toBeFocused();

  const quick = page.getByRole("button", { name: /^Quando/ });
  await quick.click();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(quick).toBeFocused();
});

test("the city journey does not scroll sideways on a 360px phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/viajometro/destino/bonito");
  const steps = page.getByRole("navigation", { name: "Etapas da viagem" }).getByRole("button");
  for (const i of [0, 1, 2, 3]) {
    await steps.nth(i).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
});

test("the destination photo travels between the list and the city", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  await (await turnTo(page, page.getByRole("link", { name: /Ver cidade\s*Gramado/ }))).click();
  await expect(page).toHaveURL(/destino\/gramado/);
  await expect(page.getByRole("region", { name: "Conhecer Gramado" })).toBeVisible();
  await page.evaluate(() => {
    const seen = ((window as unknown as { moved: string[] }).moved = []) as string[];
    const watch = () => {
      for (const a of document.getAnimations()) seen.push((a.effect as KeyframeEffect | null)?.pseudoElement ?? "");
      requestAnimationFrame(watch);
    };
    watch();
  });
  // Checked on the way back: it needs no API at build time, unlike the way in, whose page must be ready on arrival.
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Destinos" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { moved: string[] }).moved)).toContain("::view-transition-group(foto-gramado)");
});

test("a city opens at the top even when the list was scrolled", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  const link = await turnTo(page, page.getByRole("link", { name: /Ver cidade\s*Gramado/ }));
  await link.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 300));
  await link.click();
  await expect(page.getByRole("region", { name: "Conhecer Gramado" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("a filter rearranges the ranking instead of rebuilding it", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  const cards = page.locator("main ol > li");
  await expect(cards.first()).toBeVisible();
  await cards.evaluateAll((items) => items.forEach((li) => ((li as HTMLElement).dataset.was = "here")));
  await page.getByRole("combobox", { name: "Ordenar" }).selectOption("nome");
  // At least one card survives the new order as the same element, so it can slide to its place.
  await expect.poll(() => cards.evaluateAll((items) => items.filter((li) => (li as HTMLElement).dataset.was === "here").length)).toBeGreaterThan(0);
  await expect.poll(() => cards.evaluateAll((items) => items.filter((li) => !(li as HTMLElement).dataset.was).length)).toBeGreaterThan(0);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 780 } });

  test("a swipe turns the city chapters, both ways", async ({ page }) => {
    await page.goto("/viajometro/destino/bonito");
    const show = page.getByRole("region", { name: "Conhecer Bonito" });
    await expect(show.getByText("Visão geral · 1 de")).toBeVisible();
    const touch = await page.context().newCDPSession(page);
    const swipe = async (from: number, to: number) => {
      const send = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: 260 }] });
      await send("touchStart", from);
      for (let i = 1; i <= 8; i++) await send("touchMove", from + ((to - from) * i) / 8);
      await send("touchEnd");
    };
    await expect(async () => {
      await swipe(320, 60);
      await expect(show.getByText("História · 2 de")).toBeVisible({ timeout: 1000 });
    }).toPass();
    await swipe(60, 320);
    await expect(show.getByText("Visão geral · 1 de")).toBeVisible();
  });
});

test("the destination filters stay on one line", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  const view = page.getByRole("group", { name: "Visualização" });
  const filters = page.getByRole("button", { name: /^Todos os filtros/ });
  for (const width of [320, 390, 1024, 1280]) {
    await page.setViewportSize({ width, height: 760 });
    await expect.poll(async () => {
      const [a, b] = [await view.boundingBox(), await filters.boundingBox()];
      return Math.abs(a!.y + a!.height / 2 - (b!.y + b!.height / 2));
    }).toBeLessThan(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("Tuc answers to what the traveller does: saving, and a new first place", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByText("Pular e ver todos").click();
  await expect(page.getByRole("button", { name: "Conversar com o Tuc" })).toBeAttached();
  await page.getByRole("button", { name: /^Quero ir: / }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "entrou no seu Quero ir" })).toBeAttached();
  await page.getByRole("combobox", { name: "Ordenar" }).selectOption("nome");
  await expect(page.getByRole("status").filter({ hasText: /Mudou o topo: agora .+ está em 1º/ })).toBeAttached();
});

test("a technical tie on a phone: named on the leader and on the card, silent without one", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let second = 86; // one point under the leader
  await page.route("**/api/rankings", (route) => {
    const row = (destinationId: string, score: number, cost: number) => ({ destinationId, score, cost, headline: "x", criteria: [] });
    return route.fulfill({ json: { matches: [row("bonito", 87, 2000), row("paraty", second, 2250)] } });
  });
  await page.goto("/viajometro/destinos");
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  const note = page.getByRole("note");
  await expect(note).toContainText("Empate técnico com Paraty");
  await expect(note).toContainText("mais caro");
  await expect(page.getByText(/Empate técnico com o nº 1/)).toBeVisible();
  expect((await note.boundingBox())!.x + (await note.boundingBox())!.width).toBeLessThanOrEqual(390);

  second = 80;
  await page.reload();
  const skip = page.getByRole("button", { name: "Pular e ver todos" });
  await expect(skip.or(page.getByRole("heading", { name: /Destinos para/ })).first()).toBeVisible();
  if (await skip.isVisible()) await skip.click();
  await expect(page.getByText(/Nº 1 em/)).toBeVisible();
  await expect(page.getByText(/Empate/)).toHaveCount(0);
});

test("grades on a phone go from 0 to 10, criteria included", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/rankings", (route) => {
    const criteria = [{ key: "orcamento", label: "Orçamento", score: 82, weight: 3, note: "Cabe com folga" }];
    const row = (destinationId: string, score: number) => ({ destinationId, score, cost: 2000, headline: "x", criteria });
    return route.fulfill({ json: { matches: [row("bonito", 87), row("paraty", 73)] } });
  });
  await page.goto("/viajometro/destinos");
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await expect(page.getByLabel("Nota 8,7")).toBeVisible();
  await page.getByText("Por que nº 2").click();
  await expect(page.getByText("Orçamento 8,2:")).toBeVisible();
  await expect(page.getByText("7,3", { exact: true })).toBeVisible();
  await expect(page.getByText(/^(87|82|73)$/)).toHaveCount(0);
});

test("the map picks a destination and zooms into its region", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await page.getByRole("button", { name: "Mapa", exact: true }).click();

  await page.getByRole("group", { name: "Aproximar uma região" }).getByRole("button", { name: "Nordeste" }).click();
  const map = page.getByRole("group", { name: "Mapa dos destinos" });
  await map.getByRole("button", { name: /^Recife, nota/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Recife" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver cidade" })).toHaveAttribute("href", "/viajometro/destino/recife");
});

test("on a phone every pin can be tapped, by finger or keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/viajometro/destinos");
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await page.getByRole("button", { name: "Mapa", exact: true }).click();

  const pins = page.getByRole("group", { name: "Mapa dos destinos" }).getByRole("button", { name: /, nota / });
  await expect(pins.first()).toBeVisible();
  const closest = () =>
    pins.evaluateAll((all) => {
      const at = all.map((el) => el.getBoundingClientRect());
      return Math.min(...at.flatMap((a, i) => at.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
    });
  await expect.poll(closest).toBeGreaterThanOrEqual(22);

  const recife = pins.and(page.getByRole("button", { name: /^Recife, nota/ }));
  await recife.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 2, name: "Recife" })).toBeVisible();
});

test("the map names the states and follows a drag", async ({ page }) => {
  await page.goto("/viajometro/destinos");
  await page.getByRole("button", { name: "Pular e ver todos" }).click();
  await page.getByRole("button", { name: "Mapa", exact: true }).click();

  const map = page.getByRole("group", { name: "Mapa dos destinos" });
  await expect(map.getByText("SP", { exact: true })).toBeVisible();
  await map.getByRole("button", { name: "Aproximar" }).click();
  await map.getByRole("button", { name: "Aproximar" }).click();
  await expect(map.getByText("São Paulo", { exact: true })).toBeVisible();

  const label = map.getByText("São Paulo", { exact: true });
  const before = (await label.boundingBox())!;
  const box = (await map.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 80, box.y + box.height / 2 - 40, { steps: 8 });
  await page.mouse.up();
  const after = (await label.boundingBox())!;
  expect(before.x - after.x).toBeGreaterThan(60);
  expect(before.y - after.y).toBeGreaterThan(30);
});
