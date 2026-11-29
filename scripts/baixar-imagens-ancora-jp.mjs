/**
 * Baixa imagens públicas para a página âncora João Pessoa (Wikimedia Special:FilePath).
 */
import { mkdir, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pasta = path.join(__dirname, "..", "public", "imagens", "ancora-jp");

const FONTES = {
  "coqueirinho.jpg":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Praia_de_Coqueirinho_-_Conde%2C_Para%C3%ADba.jpg?width=1600",
  "centro-sao-francisco.jpg":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Igreja_de_Sao_Francisco_%28Joao_Pessoa%29_-_Exterior.jpg?width=1600",
  "jacare-por-do-sol.jpg":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Sunset_in_Cabedelo.JPG?width=1600",
  "ponta-seixas.jpg":
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80&auto=format&fit=crop",
};

await mkdir(pasta, { recursive: true });

for (const [nome, url] of Object.entries(FONTES)) {
  try {
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) {
      console.error(`Falha ${nome}: ${res.status}`);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(path.join(pasta, nome), buf);
    console.log(`OK ${nome}`);
  } catch (e) {
    console.error(`Erro ${nome}`, e);
  }
}

const buggyOrigem = path.join(__dirname, "..", "public", "imagens", "jp-dunas-buggy.jpg");
const buggyDestino = path.join(pasta, "buggy-litoral.jpg");
try {
  await copyFile(buggyOrigem, buggyDestino);
  console.log("OK buggy-litoral.jpg (cópia local)");
} catch {
  console.error("Falha copiar buggy");
}