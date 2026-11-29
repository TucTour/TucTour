import dadosMercado from "@/data/polos-receptivos-wave1.json";
import type { Polo } from "@/lib/polos-tipos";

type PoloMercado = (typeof dadosMercado.polosReceptivos)[number];

const MERCADO_POR_ID = new Map<string, PoloMercado>(
  dadosMercado.polosReceptivos.map((p) => [p.id, p]),
);

/**
 * Bônus de temporada por mês civil (1–12): polos que ganham prioridade na capa da home.
 * Calibrado depois com INMET + fundador; hoje é regra editorial inicial.
 */
const BONUS_TEMPORADA_POR_MES: Record<number, string[]> = {
  1: ["joao-pessoa", "natal-pipa", "maragogi-japaratinga"],
  2: ["joao-pessoa", "gramado-canela", "porto-de-galinhas"],
  3: ["joao-pessoa", "gramado-canela", "salvador-litoral"],
  4: ["joao-pessoa", "porto-de-galinhas", "arraial-do-cabo"],
  5: ["joao-pessoa", "fortaleza-jeri", "porto-seguro-trancoso"],
  6: ["joao-pessoa", "maceio-litoral", "maragogi-japaratinga"],
  7: ["gramado-canela", "foz-do-iguacu", "joao-pessoa"],
  8: ["gramado-canela", "joao-pessoa", "natal-pipa"],
  9: ["joao-pessoa", "porto-de-galinhas", "buzios"],
  10: ["gramado-canela", "rota-do-ouro", "capitolio"],
  11: ["joao-pessoa", "salvador-litoral", "recife-olinda"],
  12: ["gramado-canela", "joao-pessoa", "natal-pipa"],
};

function pontuacaoDoPolo(poloId: string, mesAtual: number): number {
  const mercado = MERCADO_POR_ID.get(poloId);
  const buscas = mercado?.buscasMensais ?? 0;
  const escassez = mercado?.prioridadeEscassez ?? 99;
  const bonusEscassez = Math.max(0, 10 - escassez) * 5000;
  const listaTemporada = BONUS_TEMPORADA_POR_MES[mesAtual] ?? [];
  const indiceTemporada = listaTemporada.indexOf(poloId);
  const bonusTemporada =
    indiceTemporada === 0 ? 120_000 : indiceTemporada === 1 ? 70_000 : indiceTemporada === 2 ? 35_000 : 0;
  const bonusPiloto = poloId === "joao-pessoa" ? 25_000 : 0;
  return buscas + bonusEscassez + bonusTemporada + bonusPiloto;
}

/** Ordem da capa (carrossel de fotos): maior demanda + temporada do mês + piloto PB. */
export function ordenarPolosParaCapa(polos: Polo[], mesAtual: number): Polo[] {
  const mes = Math.min(12, Math.max(1, Math.round(mesAtual)));
  return [...polos].sort(
    (a, b) => pontuacaoDoPolo(b.id, mes) - pontuacaoDoPolo(a.id, mes),
  );
}