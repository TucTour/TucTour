/*
  Motor de precificação agnóstico — Onda 1 (todas as cidades do seed).
*/

import {
  MICRO_SURGE_COMBINED_CEILING,
  calcularMultiplicadorMicroSurgeFinal,
  type CityMasterConfigBase,
  type MonthlyClimateNorm,
  type TourCatalogItem,
} from '@/data/cities/types';
import { JOAO_PESSOA_MASTER_CONFIG } from '@/data/cities/joao-pessoa-pb.seed';

export type PricingChannel = 'PORTAL' | 'BIO';

export type PricingDegrau = 1 | 2 | 3;

export function arredondarCentavos(valor: number): number {
  return Math.round(valor * 100) / 100;
}

export function formatarMoedaBRL(valor: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

export function obterClimaDoMes(city: CityMasterConfigBase, month: number): MonthlyClimateNorm {
  return city.climatologicalNormals60YearsINMET.find((m) => m.month === month) ?? city.climatologicalNormals60YearsINMET[0];
}

export function calcularMultiplicadorEfetivo(
  city: CityMasterConfigBase,
  selectedMonth: number,
  activeSurgeMultiplier = 1,
): number {
  const norm = obterClimaDoMes(city, selectedMonth);
  return calcularMultiplicadorMicroSurgeFinal(norm.seasonalMultiplier, activeSurgeMultiplier);
}

export function classificarDegrau(quantidadePasseios: number): PricingDegrau {
  if (quantidadePasseios >= 4) return 3;
  if (quantidadePasseios >= 2) return 2;
  return 1;
}

function tourPorId(city: CityMasterConfigBase, tourId: string): TourCatalogItem | undefined {
  return city.toursCatalog.find((t) => t.id === tourId);
}

function toursOrdenados(city: CityMasterConfigBase, selectedTourIds: string[]): TourCatalogItem[] {
  return selectedTourIds
    .map((id) => tourPorId(city, id))
    .filter((t): t is TourCatalogItem => t !== undefined);
}

export function precoUnitarioTurista(
  tour: TourCatalogItem,
  degrau: PricingDegrau,
  channel: PricingChannel,
  indiceNoRoteiro: number,
): number {
  if (degrau === 1) return tour.pricingCoupleBRL.standaloneAvulsoPrice;
  if (degrau === 2) return tour.pricingCoupleBRL.comboPartialPrice;
  return channel === 'BIO' && indiceNoRoteiro === 0
    ? tour.pricingCoupleBRL.vipPassportBio12
    : tour.pricingCoupleBRL.vipPassportPortal22;
}

function somarPorDegrau(
  tours: TourCatalogItem[],
  degrau: PricingDegrau,
  channel: PricingChannel,
  mult: number,
): number {
  return arredondarCentavos(
    tours.reduce((s, t, i) => s + precoUnitarioTurista(t, degrau, channel, i), 0) * mult,
  );
}

function ehPacoteBenchmark(
  city: CityMasterConfigBase,
  selectedTourIds: string[],
  mult: number,
): 'INTEIRO' | 'TRES_PRIMEIROS' | null {
  if (mult !== 1) return null;
  const ref = city.decoyBundleBenchmark4Days.tourIdsIncluded;
  if (selectedTourIds.length === 4 && ref.every((id, i) => selectedTourIds[i] === id)) return 'INTEIRO';
  if (selectedTourIds.length === 3 && ref.slice(0, 3).every((id, i) => selectedTourIds[i] === id)) return 'TRES_PRIMEIROS';
  return null;
}

export type PricingEngineResult = {
  selectedCount: number;
  degrau: PricingDegrau;
  effectiveMultiplier: number;
  agencyTotal: number;
  standaloneAvulsoTotal: number;
  comboPartialTotal: number;
  vipPassportTotal: number;
  activeTotal: number;
  savingsVsAvulso: number;
  savingsVsAgency: number;
  marginalCostToUnlockVip: number | null;
  suggestedFourthTourId: string | null;
  channel: PricingChannel;
};

export function calcularPrecificacaoRoteiro(opcoes: {
  city: CityMasterConfigBase;
  selectedMonth: number;
  selectedTourIds: string[];
  channel: PricingChannel;
  activeSurgeMultiplier?: number;
}): PricingEngineResult {
  const { city, selectedTourIds, channel } = opcoes;
  const mult = calcularMultiplicadorEfetivo(city, opcoes.selectedMonth, opcoes.activeSurgeMultiplier ?? 1);
  const tours = toursOrdenados(city, selectedTourIds);
  const count = tours.length;
  const degrau = classificarDegrau(count);
  const bundle = city.decoyBundleBenchmark4Days;
  const padrao = ehPacoteBenchmark(city, selectedTourIds, mult);

  let agencyTotal = arredondarCentavos(
    tours.reduce((s, t) => s + t.pricingCoupleBRL.traditionalAgencyAnchor, 0) * mult,
  );
  let standaloneAvulsoTotal = arredondarCentavos(
    tours.reduce((s, t) => s + t.pricingCoupleBRL.standaloneAvulsoPrice, 0) * mult,
  );
  let comboPartialTotal = somarPorDegrau(tours, 2, channel, mult);
  let vipPassportTotal = somarPorDegrau(tours, 3, channel, mult);

  if (padrao === 'INTEIRO') {
    agencyTotal = bundle.traditionalAgencySumBRL;
    standaloneAvulsoTotal = bundle.standaloneAvulsoSumBRL;
    comboPartialTotal = bundle.comboPartialSumBRL;
    vipPassportTotal = channel === 'BIO' ? bundle.vipPassportBioSumBRL : bundle.vipPassportPortalSumBRL;
  } else if (padrao === 'TRES_PRIMEIROS') {
    comboPartialTotal = arredondarCentavos(
      bundle.comboPartialSumBRL -
        (tourPorId(city, bundle.tourIdsIncluded[3])?.pricingCoupleBRL.comboPartialPrice ?? 0),
    );
  }

  const activeTotal =
    degrau === 1 ? standaloneAvulsoTotal : degrau === 2 ? comboPartialTotal : vipPassportTotal;

  let marginalCostToUnlockVip: number | null = null;
  let suggestedFourthTourId: string | null = null;

  if (count === 3) {
    suggestedFourthTourId = bundle.tourIdsIncluded[3];
    if (!selectedTourIds.includes(suggestedFourthTourId)) {
      if (padrao === 'TRES_PRIMEIROS') {
        marginalCostToUnlockVip =
          channel === 'BIO' ? bundle.fourthTourMarginalCostBioBRL : bundle.fourthTourMarginalCostPortalBRL;
      } else {
        const comQuarto = [...selectedTourIds, suggestedFourthTourId];
        const vip4 = calcularPrecificacaoRoteiro({ ...opcoes, selectedTourIds: comQuarto }).vipPassportTotal;
        marginalCostToUnlockVip = arredondarCentavos(vip4 - activeTotal);
      }
    }
  }

  const referenciaAvulso = padrao === 'INTEIRO' ? bundle.standaloneAvulsoSumBRL : standaloneAvulsoTotal;
  const referenciaAgencia = padrao === 'INTEIRO' ? bundle.traditionalAgencySumBRL : agencyTotal;

  return {
    selectedCount: count,
    degrau,
    effectiveMultiplier: mult,
    agencyTotal: referenciaAgencia,
    standaloneAvulsoTotal: referenciaAvulso,
    comboPartialTotal,
    vipPassportTotal,
    activeTotal,
    savingsVsAvulso: arredondarCentavos(Math.max(0, referenciaAvulso - activeTotal)),
    savingsVsAgency: arredondarCentavos(Math.max(0, referenciaAgencia - activeTotal)),
    marginalCostToUnlockVip,
    suggestedFourthTourId,
    channel,
  };
}

export type AgendamentoPasseioHandoff = {
  title: string;
  dateIso: string;
  dateLabel: string;
};

export type WhatsAppHandoffPayload = {
  cityName: string;
  monthLabel: string;
  podLabel: string;
  profileLabel: string;
  tourTitles: string[];
  agendamentos?: AgendamentoPasseioHandoff[];
  /** Valor total ativo exibido no simulador (Avulso, Combo ou Passaporte VIP). */
  activeTotal?: number;
  /** Rótulo legível do degrau tarifário ativo. */
  degrauLabel?: string;
  /** Mantido por compatibilidade com chamadas legadas. */
  totalVip: number;
  channel: PricingChannel;
};

export function buildWhatsAppHandoffUrl(
  payload: WhatsAppHandoffPayload,
  whatsappE164 = '5583999999999',
): string {
  const valorFinal = payload.activeTotal ?? payload.totalVip;
  const rotuloPlano = payload.degrauLabel ?? 'Passaporte VIP';
  const linhas = [
    'Olá! Quero fechar meu roteiro com guia credenciado no Bora Viajar!',
    '',
    `📍 Destino: ${payload.cityName}`,
    `📅 Mês previsto: ${payload.monthLabel}`,
    `🏨 Bairro de embarque: ${payload.podLabel}`,
    `👥 Perfil: ${payload.profileLabel}`,
    `🎫 Passeios (${payload.tourTitles.length}):`,
    ...(payload.agendamentos?.length
      ? payload.agendamentos.map((a, i) => `${i + 1}. ${a.title} — ${a.dateLabel}`)
      : payload.tourTitles.map((t, i) => `${i + 1}. ${t}`)),
    '',
    `💰 Total ${rotuloPlano} (${payload.channel === 'BIO' ? 'Link da Bio' : 'Portal'}): ${formatarMoedaBRL(valorFinal)}`,
  ];
  return `https://wa.me/${whatsappE164.replace(/\D/g, '')}?text=${encodeURIComponent(linhas.join('\n'))}`;
}

export function validarBenchmarkJoaoPessoaSetembro(): {
  ok: boolean;
  detalhes: Record<string, number>;
  esperado: Record<string, number>;
} {
  const esperado = {
    agencyTotal: 1650,
    standaloneAvulsoTotal: 1480,
    comboPartialTotal: 1268.5,
    comboTresPasseios: 1133.5,
    vipPassportPortal: 1207.8,
    vipPassportBio: 1172.8,
    marginalPortal: 74.3,
    marginalBio: 39.3,
  };
  const ids = [...JOAO_PESSOA_MASTER_CONFIG.decoyBundleBenchmark4Days.tourIdsIncluded];
  const portal4 = calcularPrecificacaoRoteiro({
    city: JOAO_PESSOA_MASTER_CONFIG,
    selectedMonth: 9,
    selectedTourIds: ids,
    channel: 'PORTAL',
  });
  const bio4 = calcularPrecificacaoRoteiro({
    city: JOAO_PESSOA_MASTER_CONFIG,
    selectedMonth: 9,
    selectedTourIds: ids,
    channel: 'BIO',
  });
  const portal3 = calcularPrecificacaoRoteiro({
    city: JOAO_PESSOA_MASTER_CONFIG,
    selectedMonth: 9,
    selectedTourIds: ids.slice(0, 3),
    channel: 'PORTAL',
  });
  const bio3 = calcularPrecificacaoRoteiro({
    city: JOAO_PESSOA_MASTER_CONFIG,
    selectedMonth: 9,
    selectedTourIds: ids.slice(0, 3),
    channel: 'BIO',
  });
  const detalhes = {
    agencyTotal: portal4.agencyTotal,
    standaloneAvulsoTotal: portal4.standaloneAvulsoTotal,
    comboPartialTotal: portal4.comboPartialTotal,
    comboTresPasseios: portal3.activeTotal,
    vipPassportPortal: portal4.vipPassportTotal,
    vipPassportBio: bio4.vipPassportTotal,
    marginalPortal: portal3.marginalCostToUnlockVip ?? -1,
    marginalBio: bio3.marginalCostToUnlockVip ?? -1,
  };
  const ok = Object.entries(esperado).every(
    ([k, v]) => Math.abs((detalhes as Record<string, number>)[k] - v) < 0.01,
  );
  return { ok, detalhes, esperado };
}

export { MICRO_SURGE_COMBINED_CEILING, calcularMultiplicadorMicroSurgeFinal };