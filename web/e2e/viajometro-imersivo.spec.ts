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
  await page.getByRole("button", { name: "Ouvir o Tuc" }).click();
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
  await page.getByRole("button", { name: "Ouvir o Tuc" }).click();
  await page.getByRole("button", { name: "Perguntar ao Tuc" }).click();
  await page.clock.runFor(1500);

  await expect(page.getByRole("log")).toContainText("Estamos em Florianópolis");
  await expect(page.getByRole("log")).toContainText("Onde comer?");
});

test("with the conversation closed, Tuc does not speak unasked", async ({ page }) => {
  await page.goto(`${URL}#explorar/bonito/chegada`);
  // Wait for the page to be live, or the greeting would count as a new message.
  await expect(page.getByRole("button", { name: "Ouvir o Tuc" })).toBeVisible();
  const messages = page.locator(".im-grove [data-from]");
  await expect(messages).toHaveCount(1);
  const before = await messages.count();
  for (const moment of ["Ver as araras no buraco", "Mapa", "História"]) {
    await page.getByRole("navigation", { name: "Momentos da visita" }).getByRole("button", { name: moment }).click();
    await expect(page.getByRole("button", { name: "Ouvir o Tuc" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Perguntar ao Tuc" })).toBeHidden();
  }
  expect(await messages.count()).toBe(before);
});

test("Tuc turns to the pointer and the notes can be corrected", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(URL);
  const tuc = page.getByRole("button", { name: "Fazer carinho no Tuc" });
  const rig = tuc.locator("tuc-rig");
  const mirror = tuc.locator(".im-flip");
  // The puppet script upgraded the element and its artwork loaded.
  await expect.poll(() => rig.evaluate((el) => el.shadowRoot?.querySelector("img")?.naturalWidth ?? 0)).toBeGreaterThan(0);
  // The artwork faces right, so only a pointer on the left mirrors it.
  await page.mouse.move(20, 500);
  await expect(tuc).toHaveAttribute("data-facing", "left");
  await expect(mirror).toHaveAttribute("style", /scaleX\(-1\)/);
  await page.mouse.move(1100, 500);
  await expect(tuc).toHaveAttribute("data-facing", "right");
  await expect(mirror).not.toHaveAttribute("style", /scaleX/);
  await expect(rig).toHaveAttribute("gaze", /^1,/);

  await page.getByLabel("Duração da viagem").selectOption("7");
  await expect(page.getByRole("log")).toContainText("7 dias");
  await expect(page.getByLabel("Duração da viagem")).toHaveValue("7");
});

test("the chat can be widened up to a limit and back to its default", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(URL);
  const handle = page.getByRole("separator", { name: "Largura da conversa" });
  const width = () => handle.evaluate((el) => el.parentElement!.offsetWidth);
  expect(await width()).toBe(420);

  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, 400);
  await page.mouse.down();
  await page.mouse.move(100, 400, { steps: 4 });
  await page.mouse.up();
  expect(await width()).toBe(640);

  // A narrower window lowers the limit so Tuc keeps his side.
  await page.setViewportSize({ width: 960, height: 800 });
  expect(await width()).toBe(540);

  await handle.focus();
  for (let i = 0; i < 10; i++) await handle.press("ArrowRight");
  expect(await width()).toBe(420);
});

test("Tuc reacts to the traveller and then goes back to his own life", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(URL);
  const tuc = page.getByRole("button", { name: "Fazer carinho no Tuc" });
  const rig = tuc.locator("tuc-rig");
  await expect(rig).toHaveAttribute("behavior", "bow");
  await expect(rig).toHaveAttribute("behavior", "auto", { timeout: 8000 });

  await page.getByLabel("Escreva para o Tuc").pressSequentially("oi");
  await expect(rig).toHaveAttribute("behavior", "look");

  await tuc.click();
  await expect(rig).toHaveAttribute("behavior", "dance");
  await tuc.click();
  await expect(rig).toHaveAttribute("behavior", "shake");
});

test("Tuc moves even when the system asks for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(URL);
  const rig = page.getByRole("button", { name: "Fazer carinho no Tuc" }).locator("tuc-rig");
  // The head only gets a transform once the animation loop is running.
  await expect.poll(() => rig.evaluate((el) => (el as unknown as { head?: HTMLElement }).head?.style.transform ?? "")).not.toBe("");
});
