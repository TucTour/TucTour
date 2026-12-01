import {
  classificarDegrauTarifario,
  montarExibicaoDuploCorteJp,
  montarPrecoExibicaoPasseioJp,
  rotuloDegrauTarifario,
  cidadeUsaSeedTarifarioJp,
  type DegrauTarifario,
} from "@/lib/engenharia-tarifaria-jp";
import { somarTotalJpPorDegrau } from "@/lib/jp-somar-roteiro";
import { gerarRoteiro, type EntradaDoRoteiro } from "@/lib/motor-roteiro";

export {
  LIMITE_PASSEIOS_ROTEIRO,
  filtrarIdsPasseiosDoPolo,
  ordenarIdsPasseios,
  validarPasseiosNoPolo,
} from "@/lib/compositor-passeios-util";

export function resumoEconomiaCompositor(opcoes: {
  poloId: string;
  quantidadePasseios: number;
  viaLinkDaBio: boolean;
  passeioIds: string[];
  totalMotor?: number;
  entrada?: EntradaDoRoteiro | null;
}) {
  const usaJp = cidadeUsaSeedTarifarioJp(null, opcoes.poloId);
  const quantidade = Math.max(1, Math.min(opcoes.quantidadePasseios, opcoes.passeioIds.length || opcoes.quantidadePasseios));
  const degrau = classificarDegrauTarifario(Math.max(quantidade, opcoes.passeioIds.length));

  const qtd = Math.max(quantidade, opcoes.passeioIds.length);
  const referenciaAvulsoMotor =
    opcoes.entrada && opcoes.passeioIds.length > 0
      ? somarTotalJpPorDegrau(opcoes.entrada, opcoes.passeioIds, 1)
      : undefined;
  const referenciaComboMotor =
    opcoes.entrada && opcoes.passeioIds.length >= 2
      ? somarTotalJpPorDegrau(opcoes.entrada, opcoes.passeioIds, 2)
      : undefined;

  const exibicao = usaJp
    ? montarExibicaoDuploCorteJp({
        quantidadePasseios: qtd,
        viaLinkDaBio: opcoes.viaLinkDaBio,
        totalMotorAtivo: opcoes.totalMotor,
        passeioIdsRoteiro: opcoes.passeioIds.length > 0 ? opcoes.passeioIds : undefined,
        referenciaAvulsoMotor: referenciaAvulsoMotor ?? undefined,
        referenciaComboMotor: referenciaComboMotor ?? undefined,
      })
    : null;

  return {
    usaJp,
    degrau,
    rotuloDegrau: rotuloDegrauTarifario(degrau),
    exibicao,
  };
}

/** Preços de “dor” no cartão — mesma fonte do motor (catálogo JP por degrau). */
export function precosDeDorDoPasseio(
  passeioId: string,
  opcoes: {
    viaLinkDaBio: boolean;
    degrau: DegrauTarifario;
    ehDoAnfitriao: boolean;
  },
) {
  return montarPrecoExibicaoPasseioJp({
    passeioId,
    degrau: opcoes.degrau,
    viaLinkDaBio: opcoes.viaLinkDaBio,
    ehDoAnfitriao: opcoes.ehDoAnfitriao,
    temporada: "media",
    multiplicador: 1,
  });
}

export function simularTotalDoRoteiro(entrada: EntradaDoRoteiro, passeioIds: string[]): number | null {
  try {
    const roteiro = gerarRoteiro({
      ...entrada,
      passeioIdsPreferidos: passeioIds,
    });
    return roteiro.totais.totalPagoTurista;
  } catch {
    return null;
  }
}