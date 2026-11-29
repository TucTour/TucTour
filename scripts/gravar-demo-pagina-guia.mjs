/**
 * Grava ~22s da página do guia (rolagem + alguns toques) em MP4.
 * Uso: node scripts/gravar-demo-pagina-guia.mjs mobile|desktop
 */
import { mkdir, readdir, rm } from "node:fs/promises";
import { spawn } from "node:child_process";
import { join } from "node:path";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import { chromium, devices } from "playwright";

const URL = process.env.DEMO_URL ?? "http://localhost:3000/@zeno";
const modo = process.argv[2] ?? "mobile";
const duracaoAlvoMs = 22_000;
const FPS = 15;

const saidaPorModo = {
  mobile: join("public", "demos", "demo-pagina-guia-zeno-mobile.mp4"),
  desktop: join("public", "demos", "demo-pagina-guia-zeno-desktop.mp4"),
};

const viewportPorModo = {
  mobile: { width: 390, height: 844 },
  desktop: { width: 1280, height: 720 },
};

const FFMPEG = ffmpegInstaller.path;

async function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function rolarSuave(page, totalPx, duracaoMs) {
  const passos = Math.max(20, Math.floor(duracaoMs / 70));
  const porPasso = totalPx / passos;
  const intervalo = duracaoMs / passos;
  for (let i = 0; i < passos; i++) {
    await page.mouse.wheel(0, porPasso);
    await esperar(intervalo);
  }
}

async function rolarAteSeletor(page, seletor) {
  try {
    await page.locator(seletor).first().scrollIntoViewIfNeeded({ timeout: 12_000 });
    await esperar(600);
  } catch {
    await rolarSuave(page, 700, 1800);
  }
}

/** Captura JPEG em ritmo fixo até completar a duração alvo (como gravação de tela). */
async function capturarQuadrosPorTempo(page, diretorio, duracaoMs) {
  await mkdir(diretorio, { recursive: true });
  const inicio = Date.now();
  const intervaloMs = Math.round(1000 / FPS);
  let indice = 0;

  while (Date.now() - inicio < duracaoMs) {
    const arquivo = join(diretorio, `quadro-${String(indice).padStart(4, "0")}.jpg`);
    await page.screenshot({ path: arquivo, type: "jpeg", quality: 82, animations: "disabled" });
    indice += 1;
    const decorrido = Date.now() - inicio;
    const proximoQuadro = indice * intervaloMs;
    const espera = proximoQuadro - decorrido;
    if (espera > 0) await esperar(espera);
  }

  return indice;
}

async function montarMp4ComFfmpeg(pastaQuadros, arquivoSaida, viewport) {
  const arquivos = await readdir(pastaQuadros);
  const totalQuadros = arquivos.filter((nome) => nome.endsWith(".jpg")).length;
  const duracaoSegundos = duracaoAlvoMs / 1000;
  const fpsSaida = Math.max(8, Math.min(24, totalQuadros / duracaoSegundos));

  return new Promise((resolve, reject) => {
    const entrada = join(pastaQuadros, "quadro-%04d.jpg");
    const args = [
      "-y",
      "-framerate",
      String(fpsSaida.toFixed(3)),
      "-i",
      entrada,
      "-t",
      String(duracaoSegundos),
      "-vf",
      `scale=${viewport.width}:${viewport.height}:flags=lanczos`,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      arquivoSaida,
    ];

    const processo = spawn(FFMPEG, args, { stdio: "inherit" });
    processo.on("error", reject);
    processo.on("close", (codigo) => {
      if (codigo === 0) resolve();
      else reject(new Error(`ffmpeg encerrou com código ${codigo}`));
    });
  });
}

async function apenasEncodarFrames(modoEnc) {
  const pastaQuadros = join("public", "demos", `_quadros-${modoEnc}`);
  const viewport = viewportPorModo[modoEnc];
  await montarMp4ComFfmpeg(pastaQuadros, saidaPorModo[modoEnc], viewport);
  console.log(`Vídeo montado: ${saidaPorModo[modoEnc]}`);
}

async function gravar() {
  if (process.argv[2] === "encode-mobile") {
    await apenasEncodarFrames("mobile");
    return;
  }
  if (process.argv[2] === "encode-desktop") {
    await apenasEncodarFrames("desktop");
    return;
  }

  if (!saidaPorModo[modo]) {
    console.error("Modo inválido. Use: mobile ou desktop");
    process.exit(1);
  }

  const viewport = viewportPorModo[modo];
  const pastaQuadros = join("public", "demos", `_quadros-${modo}`);
  await mkdir("public/demos", { recursive: true });
  await rm(pastaQuadros, { recursive: true, force: true });

  const opcoesContexto =
    modo === "mobile"
      ? {
          viewport: viewportPorModo.mobile,
          deviceScaleFactor: 2,
          isMobile: true,
          hasTouch: true,
          userAgent: devices["iPhone 13"].userAgent,
          locale: "pt-BR",
        }
      : { viewport, locale: "pt-BR", isMobile: false };

  const browser = await chromium.launch({
    headless: true,
    channel: process.env.PW_CHANNEL ?? "msedge",
  });
  const context = await browser.newContext(opcoesContexto);
  const page = await context.newPage();

  await page.goto(URL, { waitUntil: "networkidle", timeout: 60_000 });

  const totalQuadros = await Promise.all([
    capturarQuadrosPorTempo(page, pastaQuadros, duracaoAlvoMs),
    (async () => {
      await esperar(1200);

      const botaoPausa = page.getByRole("button", { name: /Pausar troca de fotos|Retomar troca de fotos/i });
      if (await botaoPausa.isVisible().catch(() => false)) {
        await botaoPausa.click();
        await esperar(2800);
        await botaoPausa.click();
        await esperar(800);
      } else {
        await esperar(3500);
      }

      await rolarSuave(page, 900, 5200);

      await rolarAteSeletor(page, "#titulo-galeria");
      await esperar(800);
      const miniaturas = page.locator("button").filter({ hasText: /Ver foto|Ver vídeo/i });
      if ((await miniaturas.count()) >= 2) {
        await miniaturas.nth(1).click({ timeout: 5000 }).catch(() => {});
        await esperar(1200);
        await miniaturas.nth(2).click({ timeout: 5000 }).catch(() => {});
        await esperar(1000);
      }

      await rolarAteSeletor(page, "#passeios");
      await esperar(600);
      const inputData = page.getByLabel(/Escolher data da viagem/i);
      if (await inputData.count()) {
        await inputData.first().click({ force: true }).catch(() => {});
        await esperar(900);
      }

      await rolarSuave(page, 500, 4500);
      await rolarAteSeletor(page, "#planejar");
      await esperar(1000);
    })(),
  ]).then(([quadros]) => quadros);
  await page.close();
  await context.close();
  await browser.close();

  if (totalQuadros < 20) {
    console.warn(`Poucos quadros capturados (${totalQuadros}); o vídeo pode ficar curto.`);
  }

  await montarMp4ComFfmpeg(pastaQuadros, saidaPorModo[modo], viewport);
  await rm(pastaQuadros, { recursive: true, force: true });

  console.log(`Vídeo salvo: ${saidaPorModo[modo]} (${modo}, ~${duracaoAlvoMs / 1000}s)`);
}

gravar().catch((erro) => {
  console.error(erro);
  process.exit(1);
});