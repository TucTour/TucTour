import type { CityMasterConfigBase, MonthlyClimateNorm } from '@/data/cities/types';

export type BiomaDestino =
  | 'LITORAL_CORAL'
  | 'COSTA_ABERTA'
  | 'SERRA_CANIONS'
  | 'FRONTEIRA_HIDRO'
  | 'MONTANHA_NEBLINA'
  | 'SUBPOLOS_SERRA';

export type SeloViajometro =
  | 'Janela Diamante'
  | 'Janela Ouro'
  | 'Melhor Custo-Benefício'
  | 'Menor Tarifa c/ Escudo Climático';

export type ViajometroMes = {
  month: number;
  index0to100: number;
  primaryConditionPct: number;
  selo: SeloViajometro;
};

export type ViajometroSnapshot = {
  bioma: BiomaDestino;
  subtitle: string;
  primaryConditionLabel: string;
  sourceCitation: string;
  month: MonthlyClimateNorm;
  index0to100: number;
  selo: SeloViajometro;
  atalhoMelhorClima: number;
  atalhoMelhorCustoBeneficio: number;
  atalhoMenorTarifa: number;
  todosMeses: ViajometroMes[];
};

function detectarBioma(city: CityMasterConfigBase): BiomaDestino {
  if (city.safetyAndLogisticsReference || city.geotechnicalCanyonSafetyProtocol) return 'SUBPOLOS_SERRA';
  if (city.borderAndHydrologyReference) return 'FRONTEIRA_HIDRO';
  const amostra = city.climatologicalNormals60YearsINMET[0];
  if (amostra.fullCataractsProbabilityPct != null) return 'FRONTEIRA_HIDRO';
  if (amostra.canyonVisibilityProbabilityPct != null) return 'SERRA_CANIONS';
  if (city.tideStationReference) return 'LITORAL_CORAL';
  if (amostra.openSeaProbabilityPct != null) return 'COSTA_ABERTA';
  if (amostra.shelteredSeaProbabilityPct != null) return 'COSTA_ABERTA';
  return 'LITORAL_CORAL';
}

export function rotuloCondicaoPrimaria(bioma: BiomaDestino): string {
  switch (bioma) {
    case 'LITORAL_CORAL':
      return 'Água Cristalina & Sol';
    case 'COSTA_ABERTA':
      return 'Mar Navegável & Barra Aberta';
    case 'SERRA_CANIONS':
      return 'Visibilidade nos Cânions & Clima';
    case 'FRONTEIRA_HIDRO':
      return 'Cataratas Plenas & Vazão';
    case 'MONTANHA_NEBLINA':
      return 'Visibilidade nos Cânions & Clima';
    case 'SUBPOLOS_SERRA':
      return 'Segurança em Cânions & Tempo Seco';
    default:
      return 'Condição Ideal do Destino';
  }
}

function condicaoPrimariaDoMes(norm: MonthlyClimateNorm, bioma: BiomaDestino): number {
  if (bioma === 'FRONTEIRA_HIDRO' && norm.fullCataractsProbabilityPct != null) {
    return norm.fullCataractsProbabilityPct;
  }
  if (norm.canyonSafetyProbabilityPct != null) return norm.canyonSafetyProbabilityPct;
  if (norm.canyonVisibilityProbabilityPct != null) return norm.canyonVisibilityProbabilityPct;
  if (norm.barOpenProbabilityPct != null) return norm.barOpenProbabilityPct;
  if (norm.openSeaProbabilityPct != null) return norm.openSeaProbabilityPct;
  if (norm.shelteredSeaProbabilityPct != null) return norm.shelteredSeaProbabilityPct;
  if (norm.safeClimateProbabilityPct != null) return norm.safeClimateProbabilityPct;
  return norm.clearWaterProbabilityPct;
}

function calcularIndiceViajometro(norm: MonthlyClimateNorm, condicao: number): number {
  const solarScore = Math.min(100, (norm.solarHours / 280) * 100);
  const chuvaScore = Math.max(0, 100 - Math.min(100, norm.precipitationMm / 4));
  return Math.round(condicao * 0.55 + solarScore * 0.25 + chuvaScore * 0.2);
}

function seloDoMes(norm: MonthlyClimateNorm, index: number): SeloViajometro {
  if (norm.seasonTier === 'BAIXA') return 'Menor Tarifa c/ Escudo Climático';
  if (norm.seasonTier === 'MEDIA' && index >= 82) return 'Melhor Custo-Benefício';
  if (index >= 94) return 'Janela Diamante';
  if (index >= 85) return 'Janela Ouro';
  if (norm.seasonTier === 'MEDIA') return 'Melhor Custo-Benefício';
  return 'Janela Ouro';
}

function citacaoFonte(city: CityMasterConfigBase, bioma: BiomaDestino): string {
  if (city.tideStationReference) {
    return `INMET Série Histórica + ${city.tideStationReference.stationName}`;
  }
  if (city.borderAndHydrologyReference) {
    return `INMET + ${city.borderAndHydrologyReference.hydrologySource}`;
  }
  if (city.mountainWeatherReference) {
    return `INMET + ${city.mountainWeatherReference.stationName}`;
  }
  if (city.safetyAndLogisticsReference) {
    return `INMET + ${city.safetyAndLogisticsReference.marineAuthorityFurnas.split('—')[0]?.trim() ?? 'autoridades locais'}`;
  }
  return 'INMET Série Histórica (normais 60 anos)';
}

function subtituloViajometro(bioma: BiomaDestino, city: CityMasterConfigBase): string {
  const estacao =
    city.tideStationReference?.stationName ??
    city.borderAndHydrologyReference?.hydrologySource ??
    'dados oficiais';
  const mapa: Record<BiomaDestino, string> = {
    LITORAL_CORAL: `Sol, Maré & Tarifa Mês a Mês — INMET + ${estacao}`,
    COSTA_ABERTA: `Mar, Barra & Tarifa Mês a Mês — INMET + dados costeiros`,
    SERRA_CANIONS: `Clima, Visibilidade & Tarifa — INMET + sensores de serra`,
    FRONTEIRA_HIDRO: `Vazão, Clima & Tarifa — INMET + monitoramento hídrico`,
    MONTANHA_NEBLINA: `Neblina, Cânions & Tarifa — INMET + estações de altitude`,
    SUBPOLOS_SERRA: `Seca, Cânions & Tarifa — INMET + protocolos geotécnicos`,
  };
  return mapa[bioma];
}

export function montarViajometro(city: CityMasterConfigBase, selectedMonth: number): ViajometroSnapshot {
  const bioma = detectarBioma(city);
  const primaryConditionLabel = rotuloCondicaoPrimaria(bioma);
  const todosMeses: ViajometroMes[] = city.climatologicalNormals60YearsINMET.map((norm) => {
    const cond = condicaoPrimariaDoMes(norm, bioma);
    const index = calcularIndiceViajometro(norm, cond);
    return { month: norm.month, index0to100: index, primaryConditionPct: cond, selo: seloDoMes(norm, index) };
  });

  const month =
    city.climatologicalNormals60YearsINMET.find((m) => m.month === selectedMonth) ??
    city.climatologicalNormals60YearsINMET[0];
  const cond = condicaoPrimariaDoMes(month, bioma);
  const index0to100 = calcularIndiceViajometro(month, cond);

  const atalhoMelhorClima = [...todosMeses].sort((a, b) => b.primaryConditionPct - a.primaryConditionPct)[0]!.month;
  const mediaCandidatos = todosMeses.filter((m) => {
    const norm = city.climatologicalNormals60YearsINMET.find((x) => x.month === m.month)!;
    return norm.seasonTier === 'MEDIA';
  });
  const atalhoMelhorCustoBeneficio =
    [...mediaCandidatos].sort((a, b) => b.index0to100 - a.index0to100)[0]?.month ?? atalhoMelhorClima;
  const baixa = todosMeses.filter((m) => {
    const norm = city.climatologicalNormals60YearsINMET.find((x) => x.month === m.month)!;
    return norm.seasonTier === 'BAIXA';
  });
  const atalhoMenorTarifa = baixa.sort((a, b) => a.index0to100 - b.index0to100)[0]?.month ?? 5;

  return {
    bioma,
    subtitle: subtituloViajometro(bioma, city),
    primaryConditionLabel,
    sourceCitation: citacaoFonte(city, bioma),
    month,
    index0to100,
    selo: seloDoMes(month, index0to100),
    atalhoMelhorClima,
    atalhoMelhorCustoBeneficio,
    atalhoMenorTarifa,
    todosMeses,
  };
}