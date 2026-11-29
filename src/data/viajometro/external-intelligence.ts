import type { MonthNumber, TripDurationBounds } from "./types";

export interface DhnPortCalibration {
  stationId: string;
  stationName: string;
  regime: "MACROMARE" | "MESOMARE" | "MICROMARE";
  meanSpringLowM: number;
  meanNeapLowM: number;
  meanSpringHighM: number;
  baseMorningSpringLowHour: number;
  phaseLagHours: number;
  diurnalInequalityM: number;
}

export const DHN_PORT_CALIBRATION: Record<string, DhnPortCalibration> = {
  CE_MUCURIPE: {
    stationId: "CE_MUCURIPE",
    stationName: "Porto de Mucuripe / Fortaleza",
    regime: "MESOMARE",
    meanSpringLowM: 0.05,
    meanNeapLowM: 0.85,
    meanSpringHighM: 3.1,
    baseMorningSpringLowHour: 9.4,
    phaseLagHours: 0.25,
    diurnalInequalityM: 0.09,
  },
  RN_NATAL: {
    stationId: "RN_NATAL",
    stationName: "Porto de Natal",
    regime: "MESOMARE",
    meanSpringLowM: 0.05,
    meanNeapLowM: 0.78,
    meanSpringHighM: 2.7,
    baseMorningSpringLowHour: 9.25,
    phaseLagHours: 0.15,
    diurnalInequalityM: 0.08,
  },
  PB_CABEDELO: {
    stationId: "PB_CABEDELO",
    stationName: "Porto de Cabedelo / João Pessoa",
    regime: "MESOMARE",
    meanSpringLowM: 0.05,
    meanNeapLowM: 0.75,
    meanSpringHighM: 2.6,
    baseMorningSpringLowHour: 9.15,
    phaseLagHours: 0.05,
    diurnalInequalityM: 0.08,
  },
  PE_RECIFE_SUAPE: {
    stationId: "PE_RECIFE_SUAPE",
    stationName: "Porto do Recife & Suape",
    regime: "MESOMARE",
    meanSpringLowM: 0.05,
    meanNeapLowM: 0.72,
    meanSpringHighM: 2.5,
    baseMorningSpringLowHour: 9.1,
    phaseLagHours: 0,
    diurnalInequalityM: 0.07,
  },
  AL_MACEIO: {
    stationId: "AL_MACEIO",
    stationName: "Porto de Maceió / Jaraguá",
    regime: "MESOMARE",
    meanSpringLowM: 0.0,
    meanNeapLowM: 0.7,
    meanSpringHighM: 2.45,
    baseMorningSpringLowHour: 9.05,
    phaseLagHours: -0.08,
    diurnalInequalityM: 0.07,
  },
  BA_SALVADOR: {
    stationId: "BA_SALVADOR",
    stationName: "Porto de Salvador",
    regime: "MESOMARE",
    meanSpringLowM: 0.05,
    meanNeapLowM: 0.78,
    meanSpringHighM: 2.65,
    baseMorningSpringLowHour: 9.1,
    phaseLagHours: -0.05,
    diurnalInequalityM: 0.08,
  },
  BA_ILHEUS_PORTO_SEGURO: {
    stationId: "BA_ILHEUS_PORTO_SEGURO",
    stationName: "Porto de Ilhéus / Porto Seguro",
    regime: "MESOMARE",
    meanSpringLowM: 0.05,
    meanNeapLowM: 0.72,
    meanSpringHighM: 2.35,
    baseMorningSpringLowHour: 9.0,
    phaseLagHours: -0.15,
    diurnalInequalityM: 0.07,
  },
  RJ_ARRAIAL_FORNO: {
    stationId: "RJ_ARRAIAL_FORNO",
    stationName: "Porto do Forno / Região dos Lagos",
    regime: "MICROMARE",
    meanSpringLowM: 0.1,
    meanNeapLowM: 0.48,
    meanSpringHighM: 1.3,
    baseMorningSpringLowHour: 8.85,
    phaseLagHours: -0.3,
    diurnalInequalityM: 0.11,
  },
  RJ_RIO_ANGRA: {
    stationId: "RJ_RIO_ANGRA",
    stationName: "Baía da Ilha Grande / Angra & Paraty",
    regime: "MICROMARE",
    meanSpringLowM: 0.1,
    meanNeapLowM: 0.5,
    meanSpringHighM: 1.35,
    baseMorningSpringLowHour: 9.0,
    phaseLagHours: -0.1,
    diurnalInequalityM: 0.12,
  },
};

export interface CityTideMapping {
  stationId: string;
  tideOffsetMin: number;
  attractionName: string | null;
  defaultMaxTideM: number | null;
  dependsOnLowTide: boolean;
  dependsOnFloodAlert: boolean;
}

export const CITY_TIDE_STATION_MAP: Record<string, CityTideMapping> = {
  "joao-pessoa-pb": {
    stationId: "PB_CABEDELO",
    tideOffsetMin: 12,
    attractionName: "Seixas, Picãozinho e Areia Vermelha",
    defaultMaxTideM: 0.4,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "porto-de-galinhas-pe": {
    stationId: "PE_RECIFE_SUAPE",
    tideOffsetMin: 15,
    attractionName: "Piscinas Naturais da Vila e Carneiros",
    defaultMaxTideM: 0.4,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "recife-olinda-pe": {
    stationId: "PE_RECIFE_SUAPE",
    tideOffsetMin: 0,
    attractionName: "Piscinas de Boa Viagem e Carneiros",
    defaultMaxTideM: 0.4,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "natal-pipa-rn": {
    stationId: "RN_NATAL",
    tideOffsetMin: 15,
    attractionName: "Parrachos de Maracajaú e Baía dos Golfinhos",
    defaultMaxTideM: 0.4,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "maceio-al": {
    stationId: "AL_MACEIO",
    tideOffsetMin: 5,
    attractionName: "Pajuçara e piscinas do Litoral Norte",
    defaultMaxTideM: 0.4,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "maragogi-al": {
    stationId: "AL_MACEIO",
    tideOffsetMin: 25,
    attractionName: "Galés e Caminho de Moisés",
    defaultMaxTideM: 0.35,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "salvador-ba": {
    stationId: "BA_SALVADOR",
    tideOffsetMin: 20,
    attractionName: "Piscinas da Praia do Forte",
    defaultMaxTideM: 0.4,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "porto-seguro-ba": {
    stationId: "BA_ILHEUS_PORTO_SEGURO",
    tideOffsetMin: 15,
    attractionName: "Recife de Fora e Praia do Espelho",
    defaultMaxTideM: 0.4,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "fortaleza-ce": {
    stationId: "CE_MUCURIPE",
    tideOffsetMin: 20,
    attractionName: "Piscinas de Flecheiras e Lagoinha",
    defaultMaxTideM: 0.5,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "jericoacoara-ce": {
    stationId: "CE_MUCURIPE",
    tideOffsetMin: 40,
    attractionName: "Caminhada pela praia até a Pedra Furada",
    defaultMaxTideM: 0.5,
    dependsOnLowTide: true,
    dependsOnFloodAlert: false,
  },
  "cabo-frio-rj": {
    stationId: "RJ_ARRAIAL_FORNO",
    tideOffsetMin: 5,
    attractionName: "Travessia a pé para a Ilha do Japonês",
    defaultMaxTideM: 0.5,
    dependsOnLowTide: false,
    dependsOnFloodAlert: false,
  },
  "arraial-do-cabo-rj": {
    stationId: "RJ_ARRAIAL_FORNO",
    tideOffsetMin: 0,
    attractionName: null,
    defaultMaxTideM: null,
    dependsOnLowTide: false,
    dependsOnFloodAlert: false,
  },
  "buzios-rj": {
    stationId: "RJ_ARRAIAL_FORNO",
    tideOffsetMin: -10,
    attractionName: null,
    defaultMaxTideM: null,
    dependsOnLowTide: false,
    dependsOnFloodAlert: false,
  },
  "paraty-ilha-grande-rj": {
    stationId: "RJ_RIO_ANGRA",
    tideOffsetMin: 15,
    attractionName: "Ruas de pedra do Centro Histórico",
    defaultMaxTideM: null,
    dependsOnLowTide: false,
    dependsOnFloodAlert: true,
  },
};

export interface TravelCostBaseline {
  /** Diária média de referência (casal, hotelaria padrão em média temporada) */
  baseHotelNightBRL: number;
  /** Diária diferenciada por destino e categoria (média temporada, quarto casal) */
  hotelNightByTier: {
    economico: number;
    padrao: number;
    conforto: number;
  };
  /** Média estimada de passagem aérea ida e volta (referência nacional por pessoa, compra antecipada) */
  baseFlightPerPersonBRL: number;
  /** Multiplicador próprio de demanda hoteleira/aérea quando diferente dos passeios */
  flightSeasonalityFactor?: Partial<Record<MonthNumber, number>>;
}

export function smoothHotelSeasonFactor(seasonalMultiplier: number): number {
  return Math.max(0.78, Math.min(1.32, 1 + (seasonalMultiplier - 1) * 0.62));
}

export function smoothFlightSeasonFactor(seasonalMultiplier: number): number {
  return Math.max(0.82, Math.min(1.26, 1 + (seasonalMultiplier - 1) * 0.45));
}

export function smoothToursSeasonFactor(seasonalMultiplier: number): number {
  return Math.max(0.88, Math.min(1.25, 1 + (seasonalMultiplier - 1) * 0.45));
}

export const BR_REFERENCE_4DAYS_TRIP_BRL = 4400;

export const SEASONAL_TRAVEL_COST_INDEX: Record<string, TravelCostBaseline> = {
  "joao-pessoa-pb": {
    baseHotelNightBRL: 320,
    hotelNightByTier: { economico: 190, padrao: 320, conforto: 560 },
    baseFlightPerPersonBRL: 860,
  },
  "porto-de-galinhas-pe": {
    baseHotelNightBRL: 420,
    hotelNightByTier: { economico: 250, padrao: 420, conforto: 780 },
    baseFlightPerPersonBRL: 820,
  },
  "recife-olinda-pe": {
    baseHotelNightBRL: 310,
    hotelNightByTier: { economico: 185, padrao: 310, conforto: 540 },
    baseFlightPerPersonBRL: 790,
  },
  "natal-pipa-rn": {
    baseHotelNightBRL: 350,
    hotelNightByTier: { economico: 210, padrao: 350, conforto: 640 },
    baseFlightPerPersonBRL: 890,
  },
  "maceio-al": {
    baseHotelNightBRL: 360,
    hotelNightByTier: { economico: 215, padrao: 360, conforto: 650 },
    baseFlightPerPersonBRL: 850,
  },
  "maragogi-al": {
    baseHotelNightBRL: 460,
    hotelNightByTier: { economico: 270, padrao: 460, conforto: 860 },
    baseFlightPerPersonBRL: 880,
  },
  "salvador-ba": {
    baseHotelNightBRL: 350,
    hotelNightByTier: { economico: 210, padrao: 350, conforto: 630 },
    baseFlightPerPersonBRL: 760,
  },
  "porto-seguro-ba": {
    baseHotelNightBRL: 330,
    hotelNightByTier: { economico: 195, padrao: 330, conforto: 600 },
    baseFlightPerPersonBRL: 830,
  },
  "fortaleza-ce": {
    baseHotelNightBRL: 320,
    hotelNightByTier: { economico: 190, padrao: 320, conforto: 580 },
    baseFlightPerPersonBRL: 890,
  },
  "jericoacoara-ce": {
    baseHotelNightBRL: 470,
    hotelNightByTier: { economico: 280, padrao: 470, conforto: 890 },
    baseFlightPerPersonBRL: 1080,
  },
  "arraial-do-cabo-rj": {
    baseHotelNightBRL: 350,
    hotelNightByTier: { economico: 210, padrao: 350, conforto: 610 },
    baseFlightPerPersonBRL: 620,
  },
  "buzios-rj": {
    baseHotelNightBRL: 490,
    hotelNightByTier: { economico: 290, padrao: 490, conforto: 920 },
    baseFlightPerPersonBRL: 650,
  },
  "cabo-frio-rj": {
    baseHotelNightBRL: 310,
    hotelNightByTier: { economico: 185, padrao: 310, conforto: 540 },
    baseFlightPerPersonBRL: 620,
  },
  "paraty-ilha-grande-rj": {
    baseHotelNightBRL: 410,
    hotelNightByTier: { economico: 240, padrao: 410, conforto: 760 },
    baseFlightPerPersonBRL: 600,
  },
  "gramado-canela-rs": {
    baseHotelNightBRL: 440,
    hotelNightByTier: { economico: 260, padrao: 440, conforto: 840 },
    baseFlightPerPersonBRL: 700,
    flightSeasonalityFactor: { 7: 1.24, 11: 1.18, 12: 1.28 },
  },
  "foz-do-iguacu-pr": {
    baseHotelNightBRL: 300,
    hotelNightByTier: { economico: 180, padrao: 300, conforto: 540 },
    baseFlightPerPersonBRL: 660,
  },
  "ouro-preto-tiradentes-capitolio-mg": {
    baseHotelNightBRL: 340,
    hotelNightByTier: { economico: 210, padrao: 340, conforto: 620 },
    baseFlightPerPersonBRL: 560,
  },
  "bonito-ms": {
    baseHotelNightBRL: 410,
    hotelNightByTier: { economico: 240, padrao: 410, conforto: 760 },
    baseFlightPerPersonBRL: 940,
  },
};

/**
 * Liquidez oficial de guias (Cadastur MTur 1º Sem/2026 vs. buscas Google BoraViajar)
 * espelhando `src/data/polos-receptivos-wave1.json`.
 */
export const SCARCITY_OVERRIDE_BY_SLUG: Record<string, number> = {
  "arraial-do-cabo-rj": 833.3,
  "porto-de-galinhas-pe": 747.5,
  "maragogi-al": 701.8,
  "gramado-canela-rs": 639.2,
  "porto-seguro-ba": 565.4,
  "buzios-rj": 368.0,
  "cabo-frio-rj": 360.6,
  "paraty-ilha-grande-rj": 357.3,
  "fortaleza-ce": 293.5,
  "salvador-ba": 270.0,
  "recife-olinda-pe": 268.1,
  "foz-do-iguacu-pr": 168.8,
  "natal-pipa-rn": 147.7,
  "joao-pessoa-pb": 111.3,
  "maceio-al": 58.2,
};

export const TRIP_DURATION_BOUNDS_MAP: Record<string, TripDurationBounds> = {
  "joao-pessoa-pb": { minViableDays: 3, idealMinDays: 4, idealMaxDays: 6 },
  "porto-de-galinhas-pe": { minViableDays: 3, idealMinDays: 4, idealMaxDays: 5 },
  "recife-olinda-pe": { minViableDays: 3, idealMinDays: 3, idealMaxDays: 5 },
  "natal-pipa-rn": { minViableDays: 4, idealMinDays: 5, idealMaxDays: 7 },
  "maceio-al": { minViableDays: 4, idealMinDays: 5, idealMaxDays: 7 },
  "maragogi-al": { minViableDays: 3, idealMinDays: 3, idealMaxDays: 5 },
  "salvador-ba": { minViableDays: 3, idealMinDays: 4, idealMaxDays: 6 },
  "porto-seguro-ba": { minViableDays: 4, idealMinDays: 5, idealMaxDays: 7 },
  "fortaleza-ce": { minViableDays: 3, idealMinDays: 4, idealMaxDays: 6 },
  "jericoacoara-ce": { minViableDays: 4, idealMinDays: 4, idealMaxDays: 5 },
  "arraial-do-cabo-rj": { minViableDays: 2, idealMinDays: 3, idealMaxDays: 4 },
  "buzios-rj": { minViableDays: 3, idealMinDays: 3, idealMaxDays: 5 },
  "cabo-frio-rj": { minViableDays: 3, idealMinDays: 3, idealMaxDays: 5 },
  "paraty-ilha-grande-rj": { minViableDays: 3, idealMinDays: 4, idealMaxDays: 6 },
  "gramado-canela-rs": { minViableDays: 3, idealMinDays: 4, idealMaxDays: 6 },
  "foz-do-iguacu-pr": { minViableDays: 3, idealMinDays: 3, idealMaxDays: 5 },
  "ouro-preto-tiradentes-capitolio-mg": {
    minViableDays: 4,
    idealMinDays: 4,
    idealMaxDays: 7,
  },
  "bonito-ms": { minViableDays: 4, idealMinDays: 5, idealMaxDays: 7 },
};

/**
 * Mapeamento oficial entre slugs do Viajômetro (Onda 1) e slugs do `/planejador-inteligente`.
 */
export const PLANNER_SLUG_BY_VIAJOMETRO_SLUG: Record<string, string> = {
  "joao-pessoa-pb": "joao-pessoa-pb",
  "porto-de-galinhas-pe": "ipojuca-pe",
  "recife-olinda-pe": "recife-pe",
  "natal-pipa-rn": "natal-rn",
  "maceio-al": "maceio-al",
  "maragogi-al": "maragogi-al",
  "salvador-ba": "salvador-ba",
  "porto-seguro-ba": "porto-seguro-ba",
  "fortaleza-ce": "fortaleza-ce",
  "jericoacoara-ce": "jericoacoara-ce",
  "arraial-do-cabo-rj": "arraial-do-cabo-rj",
  "buzios-rj": "armacao-dos-buzios-rj",
  "cabo-frio-rj": "cabo-frio-rj",
  "paraty-ilha-grande-rj": "paraty-rj",
  "gramado-canela-rs": "gramado-rs",
  "foz-do-iguacu-pr": "foz-do-iguacu-pr",
  "ouro-preto-tiradentes-capitolio-mg": "ouro-preto-mg",
  "bonito-ms": "bonito-ms",
};

/** Feriados da Argentina e Paraguai que impactam Foz do Iguaçu (MM-DD) */
export const ARGENTINA_FIXED_HOLIDAYS: Record<string, string> = {
  "03-24": "Dia da Memória (Argentina)",
  "04-02": "Dia das Malvinas (Argentina)",
  "05-01": "Dia do Trabalho (AR/PY)",
  "05-25": "Revolução de Maio (Argentina)",
  "06-20": "Dia da Bandeira (Argentina)",
  "07-09": "Independência da Argentina",
  "08-17": "San Martín (Argentina)",
  "10-12": "Diversidade Cultural (Argentina)",
  "12-08": "Imaculada Conceição (AR/PY)",
};

export const PARAGUAY_FIXED_HOLIDAYS: Record<string, string> = {
  "05-14": "Independência do Paraguai",
  "05-15": "Dia da Pátria (Paraguai)",
  "06-12": "Paz do Chaco (Paraguai)",
  "08-15": "Fundação de Assunção (Paraguai)",
};

/** Feriados estaduais/municipais com impacto turístico comprovado por destino (MM-DD) */
export const CITY_REGIONAL_HOLIDAYS: Record<string, Record<string, string>> = {
  "joao-pessoa-pb": { "08-05": "Festa das Neves & Fundação da Paraíba" },
  "porto-de-galinhas-pe": { "03-06": "Data Magna de Pernambuco" },
  "recife-olinda-pe": {
    "03-06": "Data Magna de Pernambuco",
    "03-12": "Aniversário de Recife e Olinda",
  },
  "natal-pipa-rn": {
    "10-03": "Mártires de Cunhaú e Uruaçu (RN)",
    "11-21": "Padroeira de Natal",
  },
  "maceio-al": {
    "08-27": "Padroeira de Maceió",
    "09-16": "Emancipação Política de Alagoas",
  },
  "maragogi-al": {
    "04-24": "Emancipação de Maragogi",
    "09-16": "Emancipação Política de Alagoas",
  },
  "salvador-ba": {
    "02-02": "Festa de Iemanjá",
    "07-02": "Independência da Bahia",
  },
  "porto-seguro-ba": {
    "04-22": "Descobrimento do Brasil",
    "07-02": "Independência da Bahia",
  },
  "fortaleza-ce": {
    "03-19": "Dia de São José (CE)",
    "03-25": "Data Magna do Ceará",
    "08-15": "Padroeira de Fortaleza",
  },
  "jericoacoara-ce": {
    "03-19": "Dia de São José (CE)",
    "03-25": "Data Magna do Ceará",
  },
  "arraial-do-cabo-rj": {
    "01-20": "São Sebastião (feriado no RJ)",
    "04-23": "São Jorge (feriado no RJ)",
    "05-13": "Aniversário de Arraial do Cabo",
  },
  "buzios-rj": {
    "01-20": "São Sebastião (feriado no RJ)",
    "04-23": "São Jorge (feriado no RJ)",
  },
  "cabo-frio-rj": {
    "01-20": "São Sebastião (feriado no RJ)",
    "04-23": "São Jorge (feriado no RJ)",
    "08-15": "Festa da Padroeira de Cabo Frio",
    "11-13": "Aniversário de Cabo Frio",
  },
  "paraty-ilha-grande-rj": {
    "01-20": "São Sebastião (feriado no RJ)",
    "04-23": "São Jorge (feriado no RJ)",
  },
};

export const CRUISE_SEASON_PORTS: Record<string, MonthNumber[]> = {
  "buzios-rj": [11, 12, 1, 2, 3, 4],
  "salvador-ba": [11, 12, 1, 2, 3, 4],
  "maceio-al": [11, 12, 1, 2, 3, 4],
  "recife-olinda-pe": [11, 12, 1, 2, 3, 4],
  "paraty-ilha-grande-rj": [11, 12, 1, 2, 3, 4],
};
