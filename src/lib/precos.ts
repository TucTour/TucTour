import { JOAO_PESSOA_MASTER_CONFIG } from "@/data/cities/joao-pessoa-pb.seed";

/*
  REGRAS FINANCEIRAS (SPEC.md, Seção 3.1) - INVIOLÁVEIS

  1) O guia SEMPRE recebe 100% do valor líquido da temporada.
  2) Quem paga a taxa é o turista:
     - Portal principal:                       valor líquido x 1,22  (+22%)
     - Link da Bio, dia executado pelo próprio
       Guia Anfitrião (dono do link):           valor líquido x 1,12  (+12%)
     - Link da Bio, dia executado por Parceiro
       Complementar:                            +22% pagos pelo turista, divididos assim:
         100% do líquido -> Guia Parceiro Executor
         8% do líquido   -> Guia Anfitrião (comissão passiva de indicação)
         14% do líquido  -> caixa da plataforma Bora Viajar!
*/

export const TAXA_PORTAL = 0.22;
export const TAXA_LINK_DA_BIO_PROPRIO = 0.12;
export const COMISSAO_ANFITRIAO = 0.08;

/** Arredonda para centavos. */
export function arredondarCentavos(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/** Ex.: 1207.8 -> "R$ 1.207,80". */
export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

/** Preço final para o turista, a partir do valor líquido do guia e da taxa aplicada. */
export function calcularPrecoFinal(valorLiquido: number, taxa: number): number {
  return arredondarCentavos(valorLiquido * (1 + taxa));
}

export type DivisaoFinanceira = {
  valorLiquidoGuia: number;
  /** Taxa total paga pelo turista (já embutida no preço). */
  taxaTotalPaga: number;
  /** Parte da taxa que vai para o Guia Anfitrião (8% nos dias de parceiros). */
  comissaoAnfitriao: number;
  /** Parte da taxa que fica no caixa da plataforma. */
  taxaPlataforma: number;
  /** Valor total pago pelo turista por este dia. */
  totalPagoTurista: number;
};

/**
 * Calcula quanto cada um recebe em um dia do roteiro.
 * - `diaDoAnfitriao`: o dia é executado pelo dono do Link da Bio?
 * - `viaLinkDaBio`: o turista entrou por um Link da Bio?
 */
export function calcularDivisaoDoDia(
  valorLiquidoGuia: number,
  opcoes: { viaLinkDaBio: boolean; diaDoAnfitriao: boolean },
): DivisaoFinanceira {
  const { viaLinkDaBio, diaDoAnfitriao } = opcoes;

  // Dia do próprio anfitrião no link da bio: taxa reduzida de 12%, toda para a plataforma.
  if (viaLinkDaBio && diaDoAnfitriao) {
    const taxa = arredondarCentavos(valorLiquidoGuia * TAXA_LINK_DA_BIO_PROPRIO);
    return {
      valorLiquidoGuia,
      taxaTotalPaga: taxa,
      comissaoAnfitriao: 0,
      taxaPlataforma: taxa,
      totalPagoTurista: arredondarCentavos(valorLiquidoGuia + taxa),
    };
  }

  const taxaTotal = arredondarCentavos(valorLiquidoGuia * TAXA_PORTAL);

  // Dia de parceiro dentro do link da bio: 8% para o anfitrião e 14% para a plataforma.
  if (viaLinkDaBio) {
    const comissao = arredondarCentavos(valorLiquidoGuia * COMISSAO_ANFITRIAO);
    return {
      valorLiquidoGuia,
      taxaTotalPaga: taxaTotal,
      comissaoAnfitriao: comissao,
      taxaPlataforma: arredondarCentavos(taxaTotal - comissao),
      totalPagoTurista: arredondarCentavos(valorLiquidoGuia + taxaTotal),
    };
  }

  // Portal principal: 22% inteiros para a plataforma.
  return {
    valorLiquidoGuia,
    taxaTotalPaga: taxaTotal,
    comissaoAnfitriao: 0,
    taxaPlataforma: taxaTotal,
    totalPagoTurista: arredondarCentavos(valorLiquidoGuia + taxaTotal),
  };
}

/* ------------------------------------------------------------------------------------------
  PACOTE COMPLETO EM DOIS CANAIS (SPEC.md, Seção 3.1, item 3)

  O líquido de cada guia é o mesmo nos dois canais. Só muda a taxa que o turista paga:
  - Portal Público: +22% em todos os dias.
  - Link da Bio: +12% no dia do próprio anfitrião e +22% nos dias dos parceiros.
  Estas funções NÃO têm taxa própria: elas só chamam `calcularDivisaoDoDia` dia a dia e somam.
------------------------------------------------------------------------------------------ */

/** Um dia de passeio, só com o que a conta precisa. */
export type DiaParaComparar = {
  /** Valor líquido do guia neste dia (o que ele recebe, 100%). */
  valorLiquido: number;
  /** O dia é executado pelo dono do Link da Bio? (Só faz diferença quando a venda vem do Link da Bio.) */
  ehDoAnfitriao: boolean;
};

export type TotaisDoPacote = {
  valorLiquidoGuias: number;
  /** Sinal/taxa total que o turista paga por cima do líquido. */
  taxaTotalPaga: number;
  /** Soma das comissões de 8% do anfitrião. */
  comissaoAnfitriao: number;
  /** Soma do que fica com a plataforma. */
  taxaPlataforma: number;
  /** Total que o casal paga. */
  totalPagoTurista: number;
};

/** Soma os dias de um pacote, um a um, pelas regras reais do dia. */
export function somarPacote(dias: DiaParaComparar[], viaLinkDaBio: boolean): TotaisDoPacote {
  const vazio: TotaisDoPacote = {
    valorLiquidoGuias: 0,
    taxaTotalPaga: 0,
    comissaoAnfitriao: 0,
    taxaPlataforma: 0,
    totalPagoTurista: 0,
  };
  return dias.reduce<TotaisDoPacote>((soma, dia) => {
    const divisao = calcularDivisaoDoDia(dia.valorLiquido, {
      viaLinkDaBio,
      diaDoAnfitriao: viaLinkDaBio && dia.ehDoAnfitriao,
    });
    return {
      valorLiquidoGuias: arredondarCentavos(soma.valorLiquidoGuias + divisao.valorLiquidoGuia),
      taxaTotalPaga: arredondarCentavos(soma.taxaTotalPaga + divisao.taxaTotalPaga),
      comissaoAnfitriao: arredondarCentavos(soma.comissaoAnfitriao + divisao.comissaoAnfitriao),
      taxaPlataforma: arredondarCentavos(soma.taxaPlataforma + divisao.taxaPlataforma),
      totalPagoTurista: arredondarCentavos(soma.totalPagoTurista + divisao.totalPagoTurista),
    };
  }, vazio);
}

export type ComparacaoDeCanais = {
  portal: TotaisDoPacote;
  linkDaBio: TotaisDoPacote;
  /** Quanto o turista economiza ao comprar pelo Link da Bio em vez do portal. */
  vantagemDoLinkDaBio: number;
};

/** O mesmo pacote calculado nos dois canais, lado a lado. */
export function compararCanais(dias: DiaParaComparar[]): ComparacaoDeCanais {
  const portal = somarPacote(dias, false);
  const linkDaBio = somarPacote(dias, true);
  return {
    portal,
    linkDaBio,
    vantagemDoLinkDaBio: arredondarCentavos(portal.totalPagoTurista - linkDaBio.totalPagoTurista),
  };
}

function obterDiasPacoteCompactoDoSeed(): DiaParaComparar[] {
  const { tourIdsIncluded } = JOAO_PESSOA_MASTER_CONFIG.decoyBundleBenchmark4Days;
  return tourIdsIncluded.map((id, indice) => {
    const tour = JOAO_PESSOA_MASTER_CONFIG.toursCatalog.find((item) => item.id === id);
    if (!tour) {
      throw new Error(`Passeio ${id} não encontrado no seed de João Pessoa.`);
    }
    return {
      valorLiquido: tour.pricingCoupleBRL.guideNetMediumSeason,
      ehDoAnfitriao: indice === 0,
    };
  });
}

/**
 * Exemplo oficial do pacote compacto de 4 dias (SPEC §3.1 + seed João Pessoa).
 * Líquidos vêm de `joao-pessoa-pb.seed.ts` — não editar à mão neste arquivo.
 */
export function obterDiasDoPacoteCompactoExemplo(): DiaParaComparar[] {
  return obterDiasPacoteCompactoDoSeed();
}

/** @deprecated Use `obterDiasDoPacoteCompactoExemplo()` — mantido para imports antigos. */
export const DIAS_DO_PACOTE_COMPACTO_EXEMPLO: DiaParaComparar[] = obterDiasPacoteCompactoDoSeed();

/** Monta o exemplo oficial chamando as regras reais (nenhum total é digitado à mão). */
export function montarExemploDoPacoteCompacto(): ComparacaoDeCanais {
  return compararCanais(obterDiasPacoteCompactoDoSeed());
}
