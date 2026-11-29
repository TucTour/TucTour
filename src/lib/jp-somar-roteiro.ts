/*
  Soma o que o turista pagaria no catálogo JP por degrau forçado,
  com temporada real de cada dia (mesma lógica do motor).
*/

import {
  calcularDivisaoDiaJoaoPessoa,
  type DegrauTarifario,
} from "@/lib/engenharia-tarifaria-jp";
import { buscarPasseioPorId } from "@/lib/guias-demo";
import type { EntradaDoRoteiro } from "@/lib/motor-roteiro";
import { arredondarCentavos } from "@/lib/precos";
import { descobrirTemporada } from "@/lib/temporadas";

function somarDias(data: Date, dias: number): Date {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() + dias);
}

function multiplicadorDoPasseio(passeio: NonNullable<ReturnType<typeof buscarPasseioPorId>>, entrada: EntradaDoRoteiro) {
  if (passeio.modalidade === "privativo") {
    return Math.max(1, Math.ceil(entrada.pessoas / passeio.capacidade));
  }
  return entrada.pessoas;
}

export function somarTotalJpPorDegrau(
  entrada: EntradaDoRoteiro,
  passeioIds: string[],
  degrau: DegrauTarifario,
): number | null {
  if (entrada.polo.id !== "joao-pessoa" || passeioIds.length === 0) return null;

  const viaLinkDaBio = Boolean(entrada.anfitriao);
  let total = 0;

  for (let indice = 0; indice < passeioIds.length; indice++) {
    const passeioId = passeioIds[indice];
    const passeio = buscarPasseioPorId(passeioId);
    if (!passeio) continue;

    const data = somarDias(entrada.entrada, indice);
    const temporada = descobrirTemporada(data, entrada.polo.uf);
    const multiplicador = multiplicadorDoPasseio(passeio, entrada);
    const ehDoAnfitriao = viaLinkDaBio && passeio.guiaId === entrada.anfitriao?.id;

    const divisao = calcularDivisaoDiaJoaoPessoa({
      passeioId,
      degrau,
      viaLinkDaBio,
      ehDoAnfitriao,
      temporada,
      multiplicador,
    });
    if (!divisao) return null;
    total += divisao.totalPagoTurista;
  }

  return arredondarCentavos(total);
}