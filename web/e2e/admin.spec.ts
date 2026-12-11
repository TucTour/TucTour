import { expect, test, type Page } from "@playwright/test";

// The sign-in is simulated by e2e/auth-stub.mjs; a real API (E2E_API) would refuse its tokens.
test.skip(!!process.env.E2E_API, "admin e2e runs against the auth stub");
test.use({ viewport: { width: 390, height: 844 } });

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/admin/entrar");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
}

test("without a session /admin goes to the sign-in, which is not indexed", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/entrar$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await (await page.request.get("/sitemap.xml")).text()).not.toContain("/admin");
  await page.goto("/viajometro");
  await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
});

test("a wrong password and a non-admin account get the same generic message", async ({ page }) => {
  for (const [email, password] of [["admin@teste.local", "errada"], ["guia@teste.local", "senha-certa"]]) {
    await signIn(page, email, password);
    await expect(page.getByRole("main").getByRole("alert")).toHaveText("E-mail ou senha incorretos.");
    expect(await page.context().cookies()).toEqual([]);
  }
});

test("an admin signs in and out, with a session the page cannot read", async ({ page }) => {
  await signIn(page, "admin@teste.local", "senha-certa");
  await expect(page.getByRole("heading", { name: "Painel" })).toBeVisible();
  const [cookie] = await page.context().cookies();
  expect(cookie).toMatchObject({ name: "tt_admin", httpOnly: true, secure: true, sameSite: "Strict" });
  expect(await page.evaluate(() => document.cookie)).not.toContain("tt_admin");
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/admin\/entrar$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/entrar$/);
});

test("a sign-in posted from another origin is refused", async ({ page }) => {
  const posted = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/admin/entrar"));
  await signIn(page, "admin@teste.local", "errada");
  const request = await posted;
  const body = request.postDataBuffer()!.toString().replace("errada", "senha-certa");
  const headers: Record<string, string> = { ...(await request.allHeaders()), origin: "https://evil.example" };
  delete headers["content-length"];
  const response = await page.request.post(request.url(), { headers, data: Buffer.from(body), maxRedirects: 0 });
  expect(response.status()).toBeGreaterThanOrEqual(400);
  expect(response.headers()["set-cookie"] ?? "").not.toContain("tt_admin");
});

test("an admin edits a destination, sees which field is wrong, and publishes it", async ({ page }) => {
  await signIn(page, "admin@teste.local", "senha-certa");
  await page.getByRole("link", { name: "Destinos" }).click();
  await page.getByRole("link", { name: /Gramado/ }).click();
  await page.getByLabel("Nome", { exact: true }).fill("Gramado editada");
  await page.getByLabel("Região").selectOption("Nordeste");
  await page.getByLabel("Mínimo de dias").fill("0");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByLabel("Mínimo de dias")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("precisa ser maior que 0")).toBeVisible();
  await expect(page.getByLabel("Nome", { exact: true })).toHaveValue("Gramado editada"); // what was typed is still there
  await expect(page.getByLabel("Região")).toHaveValue("Nordeste");
  await page.getByLabel("Mínimo de dias").fill("4");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByRole("status")).toHaveText("Salvo.");
  await expect(page.getByRole("heading", { name: "Gramado editada" })).toBeVisible();
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByRole("button", { name: "Despublicar" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Excluir" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("an admin filters places, publishes one, holds it and credits a photo", async ({ page }) => {
  await signIn(page, "admin@teste.local", "senha-certa");
  await page.getByRole("link", { name: "Lugares" }).click();
  await page.getByRole("textbox", { name: "Nome" }).fill("nada");
  await page.getByRole("button", { name: "Filtrar" }).click();
  await expect(page.getByText("0 lugares")).toBeVisible();
  await page.getByRole("textbox", { name: "Nome" }).fill("");
  await page.getByRole("button", { name: "Filtrar" }).click();
  await page.getByRole("link", { name: /Cachoeira do Teste/ }).click();
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByRole("status")).toHaveText("Publicado");
  await page.getByRole("textbox", { name: "Motivo para reter" }).fill("fechado");
  await page.getByRole("button", { name: "Reter" }).click();
  await expect(page.getByRole("status")).toHaveText("Não publicado · retido: fechado");
  await page.getByRole("textbox", { name: "Endereço do arquivo" }).fill("https://example.org/a.jpg");
  await page.getByRole("textbox", { name: "Autor" }).fill("Autora");
  await page.getByRole("textbox", { name: "Licença" }).fill("CC BY 4.0");
  await page.getByRole("textbox", { name: "Página de origem" }).fill("https://example.org/a");
  await page.getByRole("button", { name: "Adicionar mídia" }).click();
  await expect(page.getByText("Autora · CC BY 4.0")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
