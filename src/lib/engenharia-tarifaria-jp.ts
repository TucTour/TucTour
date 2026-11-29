/*
  Engenharia tarifária de João Pessoa (SPEC §3.7 + seed oficial).
  Fonte única: src/data/cities/joao-pessoa-pb.seed.ts
*/

import { JOAO_PESSOA_MASTER_CONFIG, type TourCatalogItem } from "@/data/cities/joao-pessoa-pb.seed";
import {
  arredondarCentavos,
  calcularDivisaoDoDia,
  type DiaParaComparar,
  type DivisaoFinanceira,
  COMISSAO_ANFITRIAO,
} from "@/lib/precos";
import {
  IDS_PASSEIOS_PACOTE_OFICIAL_4D,
  MAPEAMENTO_PASSEIO_PARA_TOUR_SEED,
  obterTourSeedPorPasseio,
} from "@/lib/passeios-joao-pessoa-catalogo";
import type { Temporada } from "@/lib/temporadas";

export const SEED_JP = JOAO_PESSOA_MASTER_CONFIG;

export const PACOTE_DEMONSTRACAO_4_DIAS = SEED_JP.decoyBundleBenchmark4Days;

/** Passeios do pacote oficial de 4 dias (ordem Quinta → Domingo). */
export function obterPasseiosPacoteDemonstracaoJp(): TourCatalogItem[] {
  const { tourIdsIncluded } = PACOTE_DEMONSTRACAO_4_DIAS;
  return tourIdsIncluded.map((id) => {
    const tour = SEED_JP.toursCatalog.find((item) => item.id === id);
    if (!tour) throw new Error(`Passeio ${id} não encontrado no seed de João Pessoa.`);
    return tour;
  });
}

/** Líquidos na temporada média, para comparar Portal × Bio (SPEC §3.1 + seed). */
export function obterDiasPacoteCompactoJoaoPessoa(): DiaParaComparar[] {
  const passeios = obterPasseiosPacoteDemonstracaoJp();
  return passeios.map((passeio, indice) => ({
    valorLiquido: passeio.pricingCoupleBRL.guideNetMediumSeason,
    ehDoAnfitriao: indice === 0,
  }));
}

export type ExibicaoDuploCorteJp = {
  quantidadePasseios: number;
  viaLinkDaBio: boolean;
  /** Valor riscado do Degrau 1 (só quando faz sentido na escada). */
  tarifaAvulsaRiscada: number | null;
  /** Valor riscado do Degrau 2. */
  tarifaComboRiscada: number | null;
  /** Total ativo (Degrau 1, 2 ou 3 conforme quantidade). */
  totalExibido: number;
  tarifaAgenciasReferencia: number;
  economiaSobreAvulso: number;
  economiaSobreAgencias: number;
  /** Com 3 passeios no carrinho oficial. */
  mostrarGatilhoQuartoPasseio: boolean;
  margemPortalQuartoPasseio: number;
  margemBioQuartoPasseio: number;
  catamaraAvulsoReferencia: number;
};

/** Tours do seed na ordem dos IDs de passeio demo; ignora IDs sem vínculo no catálogo. */
export function toursDoRoteiroJp(passeioIds: string[]): TourCatalogItem[] {
  return passeioIds
    .map((passeioId) => obterTourSeedPorPasseio(passeioId))
    .filter((tour): tour is TourCatalogItem => tour !== null);
}

function toursParaEscadaTarifaria(quantidade: number, passeioIdsRoteiro?: string[]): TourCatalogItem[] {
  const limite = Math.max(1, Math.min(quantidade, 5));
  if (passeioIdsRoteiro && passeioIdsRoteiro.length > 0) {
    return toursDoRoteiroJp(passeioIdsRoteiro).slice(0, limite);
  }
  return obterPasseiosPacoteDemonstracaoJp().slice(0, Math.min(limite, 4));
}

/** Soma avulso do catálogo para os passeios do roteiro (ou recorte do pacote benchmark). */
export function somarTarifaAvulsaParcialJp(quantidade: number, passeioIdsRoteiro?: string[]): number {
  const passeios = toursParaEscadaTarifaria(quantidade, passeioIdsRoteiro);
  return arredondarCentavos(
    passeios.reduce((soma, passeio) => soma + passeio.pricingCoupleBRL.standaloneAvulsoPrice, 0),
  );
}

/** Soma combo parcial do catálogo (Degrau 2). */
export function somarTarifaComboParcialJp(quantidade: number, passeioIdsRoteiro?: string[]): number {
  if (quantidade >= 4 && !passeioIdsRoteiro?.length) {
    return PACOTE_DEMONSTRACAO_4_DIAS.comboPartialSumBRL;
  }
  const passeios = toursParaEscadaTarifaria(quantidade, passeioIdsRoteiro);
  return arredondarCentavos(
    passeios.reduce((soma, passeio) => soma + passeio.pricingCoupleBRL.comboPartialPrice, 0),
  );
}

function somarReferenciaAgenciasJp(quantidade: number, passeioIdsRoteiro?: string[]): number {
  const passeios = toursParaEscadaTarifaria(quantidade, passeioIdsRoteiro);
  return arredondarCentavos(
    passeios.reduce((soma, passeio) => soma + passeio.pricingCoupleBRL.traditionalAgencyAnchor, 0),
  );
}

function roteiroCoincidePacoteOficialParcial(passeioIds: string[], quantidade: number): boolean {
  const referencia = IDS_PASSEIOS_PACOTE_OFICIAL_4D.slice(0, quantidade);
  return referencia.length === quantidade && referencia.every((id, indice) => passeioIds[indice] === id);
}

/** Sugere o 4º passeio para destravar o Passaporte VIP quando o turista tem 3 dias no carrinho. */
export function sugerirQuartoDiaPassaporteJp(passeioIds: string[]): {
  passeioDemoId: string;
  tour: TourCatalogItem;
  avulso: number;
} | null {
  if (passeioIds.length !== 3) return null;
  const jaNoRoteiro = new Set(passeioIds);
  const filaCandidatos = [
    ...IDS_PASSEIOS_PACOTE_OFICIAL_4D,
    ...Object.keys(MAPEAMENTO_PASSEIO_PARA_TOUR_SEED),
  ];
  const vistos = new Set<string>();
  for (const demoId of filaCandidatos) {
    if (vistos.has(demoId) || jaNoRoteiro.has(demoId)) continue;
    vistos.add(demoId);
    const tour = obterTourSeedPorPasseio(demoId);
    if (tour) {
      return { passeioDemoId: demoId, tour, avulso: tour.pricingCoupleBRL.standaloneAvulsoPrice };
    }
  }
  return null;
}

/** Passeios do catálogo oficial com preços avulso/combo/VIP (âncora e planejador). */
export function listarToursCatalogoTarifarioJp(): TourCatalogItem[] {
  const tourIdsLigadosAoApp = new Set(Object.values(MAPEAMENTO_PASSEIO_PARA_TOUR_SEED));
  const ordemPacote = PACOTE_DEMONSTRACAO_4_DIAS.tourIdsIncluded;
  const porId = new Map(SEED_JP.toursCatalog.map((item) => [item.id, item]));
  const ordenados: TourCatalogItem[] = [];
  for (const id of ordemPacote) {
    const tour = porId.get(id);
    if (tour) ordenados.push(tour);
  }
  const idsPacoteBenchmark = new Set<string>(ordemPacote);
  for (const id of tourIdsLigadosAoApp) {
    if (!idsPacoteBenchmark.has(id)) {
      const tour = porId.get(id);
      if (tour) ordenados.push(tour);
    }
  }
  return ordenados;
}

/**
 * Monta os valores de exibição do duplo corte (SPEC §3.7.3 / Regra C4).
 * Com `passeioIdsRoteiro`, os valores riscados somam o catálogo real (não só o pacote benchmark).
 * Com `totalMotorAtivo`, o valor em destaque é o que o motor calculou (avulso, combo ou VIP).
 */
export function montarExibicaoDuploCorteJp(opcoes: {
  quantidadePasseios: number;
  viaLinkDaBio: boolean;
  /** @deprecated use totalMotorAtivo — mantido para a âncora (benchmark 4 dias). */
  totalMotorPassaporteVip?: number;
  totalMotorAtivo?: number;
  passeioIdsRoteiro?: string[];
  /** Soma “se comprasse avulso” com temporada real (evita riscado menor que o total). */
  referenciaAvulsoMotor?: number;
  /** Soma “se comprasse combo” com temporada real. */
  referenciaComboMotor?: number;
}): ExibicaoDuploCorteJp {
  const quantidade = Math.max(1, Math.min(opcoes.quantidadePasseios, 5));
  const { standaloneAvulsoSumBRL, comboPartialSumBRL, vipPassportPortalSumBRL, vipPassportBioSumBRL } =
    PACOTE_DEMONSTRACAO_4_DIAS;

  const avulsoSeed = somarTarifaAvulsaParcialJp(quantidade, opcoes.passeioIdsRoteiro);
  const comboSeed = somarTarifaComboParcialJp(quantidade, opcoes.passeioIdsRoteiro);
  const avulsoParcial = Math.max(avulsoSeed, opcoes.referenciaAvulsoMotor ?? 0);
  const comboParcial = Math.max(comboSeed, opcoes.referenciaComboMotor ?? 0);
  const agenciasParcial = somarReferenciaAgenciasJp(quantidade, opcoes.passeioIdsRoteiro);
  const agenciasReferencia =
    quantidade >= 4 && !opcoes.passeioIdsRoteiro?.length
      ? PACOTE_DEMONSTRACAO_4_DIAS.traditionalAgencySumBRL
      : agenciasParcial;

  const totalDoMotor =
    opcoes.totalMotorAtivo ?? (quantidade >= 4 ? opcoes.totalMotorPassaporteVip : undefined);

  let totalExibido = avulsoParcial;
  let tarifaAvulsaRiscada: number | null = null;
  let tarifaComboRiscada: number | null = null;

  if (quantidade >= 4) {
    totalExibido =
      totalDoMotor ?? (opcoes.viaLinkDaBio ? vipPassportBioSumBRL : vipPassportPortalSumBRL);
    tarifaAvulsaRiscada = opcoes.passeioIdsRoteiro?.length ? avulsoParcial : standaloneAvulsoSumBRL;
    tarifaComboRiscada = opcoes.passeioIdsRoteiro?.length ? comboParcial : comboPartialSumBRL;
    if (tarifaAvulsaRiscada != null && tarifaAvulsaRiscada < totalExibido) {
      tarifaAvulsaRiscada = avulsoParcial > totalExibido ? avulsoParcial : null;
    }
    if (tarifaComboRiscada != null && tarifaComboRiscada < totalExibido) {
      tarifaComboRiscada = null;
    }
  } else if (quantidade >= 2) {
    totalExibido = totalDoMotor ?? comboParcial;
    tarifaAvulsaRiscada = avulsoParcial > totalExibido ? avulsoParcial : null;
    tarifaComboRiscada = null;
  } else {
    totalExibido = totalDoMotor ?? avulsoParcial;
  if (agenciasParcial > totalExibido) {
      tarifaAvulsaRiscada = agenciasParcial;
    } else {
      tarifaAvulsaRiscada = null;
    }
    tarifaComboRiscada = null;
  }

  const referenciaAvulso =
    quantidade >= 4 && !opcoes.passeioIdsRoteiro?.length ? standaloneAvulsoSumBRL : avulsoParcial;

  const toursRoteiro = toursParaEscadaTarifaria(quantidade, opcoes.passeioIdsRoteiro);
  const ultimoTour = toursRoteiro[toursRoteiro.length - 1];
  const sugestaoQuarto = quantidade === 3 ? sugerirQuartoDiaPassaporteJp(opcoes.passeioIdsRoteiro ?? []) : null;

  const pacoteOficialTresDias =
    opcoes.passeioIdsRoteiro && roteiroCoincidePacoteOficialParcial(opcoes.passeioIdsRoteiro, 3);

  let margemPortal: number = PACOTE_DEMONSTRACAO_4_DIAS.fourthTourMarginalCostPortalBRL;
  let margemBio: number = PACOTE_DEMONSTRACAO_4_DIAS.fourthTourMarginalCostBioBRL;
  if (quantidade === 3 && totalDoMotor != null && sugestaoQuarto && !pacoteOficialTresDias) {
    const vipQuarto = opcoes.viaLinkDaBio
      ? sugestaoQuarto.tour.pricingCoupleBRL.vipPassportBio12
      : sugestaoQuarto.tour.pricingCoupleBRL.vipPassportPortal22;
    const margemEstimada = arredondarCentavos(vipQuarto);
    margemPortal = margemEstimada;
    margemBio = margemEstimada;
  }

  return {
    quantidadePasseios: quantidade,
    viaLinkDaBio: opcoes.viaLinkDaBio,
    tarifaAvulsaRiscada,
    tarifaComboRiscada,
    totalExibido: arredondarCentavos(totalExibido),
    tarifaAgenciasReferencia: agenciasReferencia,
    economiaSobreAvulso: arredondarCentavos(referenciaAvulso - totalExibido),
    economiaSobreAgencias: arredondarCentavos(agenciasReferencia - totalExibido),
    mostrarGatilhoQuartoPasseio: quantidade === 3,
    margemPortalQuartoPasseio: margemPortal,
    margemBioQuartoPasseio: margemBio,
    catamaraAvulsoReferencia:
      sugestaoQuarto?.avulso ??
      ultimoTour?.pricingCoupleBRL.standaloneAvulsoPrice ??
      obterPasseiosPacoteDemonstracaoJp()[3].pricingCoupleBRL.standaloneAvulsoPrice,
  };
}

/** Índice histórico de água cristalina (Regra C5) para o mês 1–12. */
export function obterIndiceClimaAguaJoaoPessoa(mes: number) {
  const registro = SEED_JP.climatologicalNormals60YearsINMET.find((item) => item.month === mes);
  return registro ?? SEED_JP.climatologicalNormals60YearsINMET[9];
}

export function cidadeUsaSeedTarifarioJp(slugCidade: string | null | undefined, poloId: string | null | undefined): boolean {
  return slugCidade === "joao-pessoa-pb" || poloId === "joao-pessoa" || poloId === "joao-pessoa-pb";
}

export type DegrauTarifario = 1 | 2 | 3;

export function classificarDegrauTarifario(quantidadeDiasPasseio: number): DegrauTarifario {
  if (quantidadeDiasPasseio >= 4) return 3;
  if (quantidadeDiasPasseio >= 2) return 2;
  return 1;
}

export function rotuloDegrauTarifario(degrau: DegrauTarifario): string {
  if (degrau === 3) return "Passaporte VIP Férias Completas";
  if (degrau === 2) return "Tarifa Combo Parcial";
  return "Tarifa Avulsa";
}

/** Preço unitário do casal no catálogo (degraus 1 e 2). No VIP (3) use `calcularDivisaoDiaJoaoPessoa`. */
export function precoTuristaUnitarioCatalogoJp(
  passeioId: string,
  degrau: DegrauTarifario,
  viaLinkDaBio: boolean,
  ehDoAnfitriao: boolean,
): number | null {
  const tour = obterTourSeedPorPasseio(passeioId);
  if (!tour) return null;
  return totalTuristaPorDegrau(tour, degrau, viaLinkDaBio, ehDoAnfitriao);
}

export type PrecoExibicaoPasseioJp = {
  pagoUnitario: number;
  agenciaUnitario: number;
  avulsoUnitario: number;
  comboUnitario: number;
  riscarAvulso: boolean;
  riscarCombo: boolean;
};

/**
 * Valores coerentes com o motor: o preço em destaque é o que entra no roteiro;
 * referências riscadas são sempre maiores (agência, depois avulso/combo da escada).
 */
export function montarPrecoExibicaoPasseioJp(opcoes: {
  passeioId: string;
  degrau: DegrauTarifario;
  viaLinkDaBio: boolean;
  ehDoAnfitriao: boolean;
  temporada?: import("@/lib/temporadas").Temporada;
  multiplicador?: number;
}): PrecoExibicaoPasseioJp | null {
  const tour = obterTourSeedPorPasseio(opcoes.passeioId);
  if (!tour) return null;

  const temporada = opcoes.temporada ?? "media";
  const multiplicador = opcoes.multiplicador ?? 1;

  const divisao = calcularDivisaoDiaJoaoPessoa({
    passeioId: opcoes.passeioId,
    degrau: opcoes.degrau,
    viaLinkDaBio: opcoes.viaLinkDaBio,
    ehDoAnfitriao: opcoes.ehDoAnfitriao,
    temporada,
    multiplicador,
  });
  if (!divisao) return null;

  const pagoUnitario = arredondarCentavos(divisao.totalPagoTurista);
  const agenciaUnitario = arredondarCentavos(tour.pricingCoupleBRL.traditionalAgencyAnchor * multiplicador);
  const avulsoUnitario = arredondarCentavos(tour.pricingCoupleBRL.standaloneAvulsoPrice * multiplicador);
  const comboUnitario = arredondarCentavos(tour.pricingCoupleBRL.comboPartialPrice * multiplicador);

  const riscarAvulso = opcoes.degrau >= 2 && avulsoUnitario > pagoUnitario;
  const riscarCombo = opcoes.degrau >= 3 && comboUnitario > pagoUnitario;

  return {
    pagoUnitario,
    agenciaUnitario,
    avulsoUnitario,
    comboUnitario,
    riscarAvulso,
    riscarCombo,
  };
}

function liquidoSazonalTour(tour: TourCatalogItem, temporada: Temporada): number {
  if (temporada === "alta") return tour.pricingCoupleBRL.guideNetHighSeason;
  if (temporada === "baixa") return tour.pricingCoupleBRL.guideNetLowSeason;
  return tour.pricingCoupleBRL.guideNetMediumSeason;
}

function totalTuristaPorDegrau(
  tour: TourCatalogItem,
  degrau: DegrauTarifario,
  viaLinkDaBio: boolean,
  ehDoAnfitriao: boolean,
): number {
  if (degrau === 1) return tour.pricingCoupleBRL.standaloneAvulsoPrice;
  if (degrau === 2) return tour.pricingCoupleBRL.comboPartialPrice;
  if (viaLinkDaBio && ehDoAnfitriao) return tour.pricingCoupleBRL.vipPassportBio12;
  return tour.pricingCoupleBRL.vipPassportPortal22;
}

/**
 * Calcula a divisão financeira de um dia em João Pessoa conforme o degrau (avulso / combo / VIP).
 * O guia recebe 100% do líquido sazonal; o turista paga conforme os preços do seed naquele degrau.
 */
export function calcularDivisaoDiaJoaoPessoa(opcoes: {
  passeioId: string;
  degrau: DegrauTarifario;
  viaLinkDaBio: boolean;
  ehDoAnfitriao: boolean;
  temporada: Temporada;
  multiplicador: number;
}): DivisaoFinanceira | null {
  const tour = obterTourSeedPorPasseio(opcoes.passeioId);
  if (!tour) return null;

  const valorLiquidoGuia = arredondarCentavos(liquidoSazonalTour(tour, opcoes.temporada) * opcoes.multiplicador);

  if (opcoes.degrau === 3) {
    return calcularDivisaoDoDia(valorLiquidoGuia, {
      viaLinkDaBio: opcoes.viaLinkDaBio,
      diaDoAnfitriao: opcoes.viaLinkDaBio && opcoes.ehDoAnfitriao,
    });
  }

  const totalUnitario = totalTuristaPorDegrau(tour, opcoes.degrau, opcoes.viaLinkDaBio, opcoes.ehDoAnfitriao);
  const totalPagoTurista = arredondarCentavos(totalUnitario * opcoes.multiplicador);
  const taxaTotalPaga = arredondarCentavos(Math.max(0, totalPagoTurista - valorLiquidoGuia));

  let comissaoAnfitriao = 0;
  let taxaPlataforma = taxaTotalPaga;
  if (opcoes.viaLinkDaBio && !opcoes.ehDoAnfitriao) {
    comissaoAnfitriao = arredondarCentavos(valorLiquidoGuia * COMISSAO_ANFITRIAO);
    taxaPlataforma = arredondarCentavos(Math.max(0, taxaTotalPaga - comissaoAnfitriao));
  }

  return {
    valorLiquidoGuia,
    taxaTotalPaga,
    comissaoAnfitriao,
    taxaPlataforma,
    totalPagoTurista,
  };
}

export type MetadadosEngenhariaTarifariaJp = {
  degrau: DegrauTarifario;
  rotuloDegrau: string;
  usaSeed: true;
};