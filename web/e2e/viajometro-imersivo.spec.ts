import { expect, test, type Page } from "@playwright/test";
import { WORLDS } from "../src/data/immersive/worlds";

const URL = "/viajometro/imersivo";
const suggestions = (page: Page) => page.getByRole("group", { name: "Sugestões" });

test.use({ viewport: { width: 390, height: 740 } });

test("conversation reveals a place, exploring resumes where it stopped and context survives", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(URL);

  await suggestions(page).getByRole("button", { name: "Quero um passeio na natureza" }).click();
  await suggestions(page).getByRole("button", { name: "Águas cristalinas" }).click();
  // The first discovery opens by itself.
  await expect(page).toHaveURL(/#explorar\/bonito\/chegada/, { timeout: 10_000 });

  await page.getByRole("button", { name: "Mapa das experiências" }).click();
  await page.getByRole("button", { name: "Ir até: Ver as araras no buraco" }).click();
  await expect(page.getByText("Minhas primas barulhentas!")).toBeVisible();
  await page.getByRole("button", { name: "Perguntar ao Tuc" }).click();
  await expect(page).toHaveURL(/#conversa/);

  await suggestions(page).getByRole("button", { name: "Parece caro. Tem alternativa?" }).click();
  await expect(page.getByRole("log")).toContainText("continuo lembrando que você quer águas cristalinas");

  await page.getByRole("button", { name: "← Voltar para Bonito" }).click();
  await expect(page.getByRole("heading", { name: "Ver as araras no buraco" })).toBeInViewport();

  await page.getByRole("button", { name: "← Conversa" }).click();
  await expect(page.getByRole("log")).toContainText("Parece caro. Tem alternativa?");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Ver as araras no buraco" })).toBeInViewport();
  expect(errors).toEqual([]);
});

test("every destination opens without broken media or sideways scroll", async ({ page }) => {
  const broken: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) broken.push(`${r.status()} ${r.url()}`);
  });
  await page.goto(URL);
  for (const world of WORLDS) {
    await page.goto(`${URL}#explorar/${world.id}/chegada`);
    await expect(page.locator(".im-world")).toBeVisible();
    for (const scene of world.scenes) {
      await page.getByRole("navigation", { name: "Momentos da visita" }).getByRole("button", { name: scene.title }).click();
      await expect(page.getByRole("heading", { name: scene.title })).toBeInViewport();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
  expect(broken).toEqual([]);
});

test("asking while Tuc is still thinking keeps both messages", async ({ page }) => {
  await page.clock.install();
  await page.goto(URL);
  await suggestions(page).getByRole("button", { name: "Praia e mar" }).click();
  await page.clock.runFor(1000);
  await suggestions(page).getByRole("button", { name: "Entrar em Florianópolis" }).click();
  await page.getByRole("button", { name: "← Conversa" }).click();

  await page.clock.pauseAt(new Date(Date.now() + 60_000));
  await suggestions(page).getByRole("button", { name: "Onde comer?" }).click();
  await page.getByRole("button", { name: "← Voltar para Florianópolis" }).click();
  await page.getByRole("button", { name: "Perguntar ao Tuc" }).click();
  await page.clock.runFor(1500);

  await expect(page.getByRole("log")).toContainText("Estamos em Florianópolis");
  await expect(page.getByRole("log")).toContainText("Onde comer?");
});
