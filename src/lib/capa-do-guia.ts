import type { Guia, MidiaDaGaleria } from "@/lib/guias-demo";
import type { EdicoesDoGuia } from "@/lib/edicoes-do-guia";

/** Tempo de cada foto na capa (troca lenta). */
export const INTERVALO_FOTOS_CAPA_MS = 10_000;

const FALLBACK_CAPA = "/imagens/jp-coqueirinho.jpg";

/** Extrai URL exibível de um item da galeria (foto ou capa de vídeo). */
function urlExibivel(midia: MidiaDaGaleria): string | null {
  if (midia.tipo === "foto") return midia.url;
  if (midia.capa) return midia.capa;
  return null;
}

/** Fotos padrão da capa: vêm da galeria do guia, até 6, sem repetir URL. */
export function fotosCapaPadrao(galeria: MidiaDaGaleria[]): string[] {
  const vistas = new Set<string>();
  const lista: string[] = [];
  for (const midia of galeria) {
    const url = urlExibivel(midia);
    if (!url || vistas.has(url)) continue;
    vistas.add(url);
    lista.push(url);
    if (lista.length >= 6) break;
  }
  return lista.length > 0 ? lista : [FALLBACK_CAPA];
}

/** Lista final da capa: edição do guia ou padrão da galeria. */
export function resolverFotosCapa(guia: Guia, edicoes: EdicoesDoGuia): string[] {
  const escolhidas = edicoes.fotosCapa?.filter((url) => url.trim().length > 0);
  if (escolhidas && escolhidas.length > 0) return escolhidas;
  return fotosCapaPadrao(guia.galeria);
}

export function ehUrlDeDados(url: string): boolean {
  return url.startsWith("data:");
}