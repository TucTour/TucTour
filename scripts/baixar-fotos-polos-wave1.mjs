/**
 * Baixa fotos Unsplash (licença livre) para public/imagens/polos/
 * Crédito: fotógrafos no link images.unsplash.com — uso permitido pela licença Unsplash.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const destinoPasta = path.join(__dirname, "..", "public", "imagens", "polos");

/** slug do polo → URL Unsplash (largura 1400, qualidade 80) */
const FOTOS = {
  "gramado-canela":
    "https://images.unsplash.com/photo-1518509562904-7f2c2ee7e7da?w=1400&q=80&auto=format&fit=crop",
  "porto-de-galinhas":
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&q=80&auto=format&fit=crop",
  "maceio-litoral":
    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1400&q=80&auto=format&fit=crop",
  "porto-seguro-trancoso":
    "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=1400&q=80&auto=format&fit=crop",
  "fortaleza-jeri":
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&q=80&auto=format&fit=crop",
  "arraial-do-cabo":
    "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1400&q=80&auto=format&fit=crop",
  "salvador-litoral":
    "https://images.unsplash.com/photo-1483729558449-99ef09f8a325?w=1400&q=80&auto=format&fit=crop",
  "foz-do-iguacu":
    "https://images.unsplash.com/photo-1547036966-63b1f69028e2?w=1400&q=80&auto=format&fit=crop",
  "maragogi-japaratinga":
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&q=80&auto=format&fit=crop",
  "natal-pipa":
    "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=1400&q=80&auto=format&fit=crop",
  buzios:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&q=80&auto=format&fit=crop",
  "paraty-angra":
    "https://images.unsplash.com/photo-1483721310020-03333e577078?w=1400&q=80&auto=format&fit=crop",
  "cabo-frio":
    "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=1400&q=80&auto=format&fit=crop",
  "recife-olinda":
    "https://images.unsplash.com/photo-1548549798-2cdda8e7f333?w=1400&q=80&auto=format&fit=crop",
  "rota-do-ouro":
    "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1400&q=80&auto=format&fit=crop",
  capitolio:
    "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=1400&q=80&auto=format&fit=crop",
};

await mkdir(destinoPasta, { recursive: true });

for (const [slug, url] of Object.entries(FOTOS)) {
  const resposta = await fetch(url);
  if (!resposta.ok) {
    console.error(`Falha ${slug}: ${resposta.status}`);
    continue;
  }
  const buffer = Buffer.from(await resposta.arrayBuffer());
  const arquivo = path.join(destinoPasta, `${slug}.jpg`);
  await writeFile(arquivo, buffer);
  console.log(`OK ${slug}`);
}