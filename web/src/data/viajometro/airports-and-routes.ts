import type { BudgetTier, MonthNumber, ViajometroCityModel } from "@/data/viajometro/types";
import {
  SEASONAL_TRAVEL_COST_INDEX,
  smoothFlightSeasonFactor,
  smoothHotelSeasonFactor,
  smoothToursSeasonFactor,
} from "./external-intelligence";

export const NO_FLIGHT_ORIGIN_CODE = "CARRO";

export type BrasilRegionLabel =
  | "Sudeste"
  | "Sul"
  | "Centro-Oeste"
  | "Nordeste"
  | "Norte";

export interface OriginAirportOption {
  code: string;
  city: string;
  state: string;
  airportHint: string;
  region: BrasilRegionLabel;
  lat: number;
  lng: number;
  hubTier: "mega" | "regional" | "interior";
}

export interface DestinationAirportInfo {
  iata: string;
  decolarCode: string;
  airportName: string;
  lat: number;
  lng: number;
  transferNote: string | null;
  meshMultiplier: number;
}

export const ORIGIN_AIRPORTS: OriginAirportOption[] = [
  // Sudeste
  {
    code: "SAO",
    city: "São Paulo",
    state: "SP",
    airportHint: "GRU/CGH",
    region: "Sudeste",
    lat: -23.5505,
    lng: -46.6333,
    hubTier: "mega",
  },
  {
    code: "RIO",
    city: "Rio de Janeiro",
    state: "RJ",
    airportHint: "GIG/SDU",
    region: "Sudeste",
    lat: -22.9068,
    lng: -43.1729,
    hubTier: "mega",
  },
  {
    code: "CNF",
    city: "Belo Horizonte",
    state: "MG",
    airportHint: "CNF",
    region: "Sudeste",
    lat: -19.6244,
    lng: -43.9719,
    hubTier: "mega",
  },
  {
    code: "VCP",
    city: "Campinas",
    state: "SP",
    airportHint: "VCP",
    region: "Sudeste",
    lat: -23.0074,
    lng: -47.1345,
    hubTier: "mega",
  },
  {
    code: "VIX",
    city: "Vitória",
    state: "ES",
    airportHint: "VIX",
    region: "Sudeste",
    lat: -20.2581,
    lng: -40.2864,
    hubTier: "regional",
  },
  {
    code: "RAO",
    city: "Ribeirão Preto",
    state: "SP",
    airportHint: "RAO",
    region: "Sudeste",
    lat: -21.1342,
    lng: -47.7742,
    hubTier: "interior",
  },
  {
    code: "UDI",
    city: "Uberlândia",
    state: "MG",
    airportHint: "UDI",
    region: "Sudeste",
    lat: -18.8828,
    lng: -48.2256,
    hubTier: "interior",
  },

  // Sul
  {
    code: "POA",
    city: "Porto Alegre",
    state: "RS",
    airportHint: "POA",
    region: "Sul",
    lat: -29.9944,
    lng: -51.1714,
    hubTier: "mega",
  },
  {
    code: "CWB",
    city: "Curitiba",
    state: "PR",
    airportHint: "CWB",
    region: "Sul",
    lat: -25.5285,
    lng: -49.1758,
    hubTier: "mega",
  },
  {
    code: "FLN",
    city: "Florianópolis",
    state: "SC",
    airportHint: "FLN",
    region: "Sul",
    lat: -27.6703,
    lng: -48.5525,
    hubTier: "regional",
  },
  {
    code: "NVT",
    city: "Navegantes / Baln. Camboriú",
    state: "SC",
    airportHint: "NVT",
    region: "Sul",
    lat: -26.8797,
    lng: -48.6514,
    hubTier: "regional",
  },
  {
    code: "LDB",
    city: "Londrina",
    state: "PR",
    airportHint: "LDB",
    region: "Sul",
    lat: -23.3336,
    lng: -51.1301,
    hubTier: "interior",
  },
  {
    code: "IGU",
    city: "Foz do Iguaçu",
    state: "PR",
    airportHint: "IGU",
    region: "Sul",
    lat: -25.5961,
    lng: -54.4872,
    hubTier: "regional",
  },

  // Centro-Oeste
  {
    code: "BSB",
    city: "Brasília",
    state: "DF",
    airportHint: "BSB",
    region: "Centro-Oeste",
    lat: -15.8692,
    lng: -47.9172,
    hubTier: "mega",
  },
  {
    code: "GYN",
    city: "Goiânia",
    state: "GO",
    airportHint: "GYN",
    region: "Centro-Oeste",
    lat: -16.632,
    lng: -49.2207,
    hubTier: "regional",
  },
  {
    code: "CGB",
    city: "Cuiabá",
    state: "MT",
    airportHint: "CGB",
    region: "Centro-Oeste",
    lat: -15.6529,
    lng: -56.1167,
    hubTier: "regional",
  },
  {
    code: "CGR",
    city: "Campo Grande",
    state: "MS",
    airportHint: "CGR",
    region: "Centro-Oeste",
    lat: -20.4686,
    lng: -54.6725,
    hubTier: "regional",
  },

  // Nordeste
  {
    code: "SSA",
    city: "Salvador",
    state: "BA",
    airportHint: "SSA",
    region: "Nordeste",
    lat: -12.9086,
    lng: -38.3225,
    hubTier: "mega",
  },
  {
    code: "REC",
    city: "Recife",
    state: "PE",
    airportHint: "REC",
    region: "Nordeste",
    lat: -8.1265,
    lng: -34.9236,
    hubTier: "mega",
  },
  {
    code: "FOR",
    city: "Fortaleza",
    state: "CE",
    airportHint: "FOR",
    region: "Nordeste",
    lat: -3.7763,
    lng: -38.5326,
    hubTier: "mega",
  },
  {
    code: "NAT",
    city: "Natal",
    state: "RN",
    airportHint: "NAT",
    region: "Nordeste",
    lat: -5.7681,
    lng: -35.3761,
    hubTier: "regional",
  },
  {
    code: "MCZ",
    city: "Maceió",
    state: "AL",
    airportHint: "MCZ",
    region: "Nordeste",
    lat: -9.5108,
    lng: -35.7917,
    hubTier: "regional",
  },
  {
    code: "JPA",
    city: "João Pessoa",
    state: "PB",
    airportHint: "JPA",
    region: "Nordeste",
    lat: -7.1458,
    lng: -34.9486,
    hubTier: "regional",
  },
  {
    code: "AJU",
    city: "Aracaju",
    state: "SE",
    airportHint: "AJU",
    region: "Nordeste",
    lat: -10.984,
    lng: -37.0703,
    hubTier: "regional",
  },
  {
    code: "SLZ",
    city: "São Luís",
    state: "MA",
    airportHint: "SLZ",
    region: "Nordeste",
    lat: -2.5854,
    lng: -44.2341,
    hubTier: "regional",
  },
  {
    code: "THE",
    city: "Teresina",
    state: "PI",
    airportHint: "THE",
    region: "Nordeste",
    lat: -5.0599,
    lng: -42.8235,
    hubTier: "interior",
  },

  // Norte
  {
    code: "BEL",
    city: "Belém",
    state: "PA",
    airportHint: "BEL",
    region: "Norte",
    lat: -1.3793,
    lng: -48.4763,
    hubTier: "regional",
  },
  {
    code: "MAO",
    city: "Manaus",
    state: "AM",
    airportHint: "MAO",
    region: "Norte",
    lat: -3.0386,
    lng: -60.0497,
    hubTier: "regional",
  },
];

export const DESTINATION_AIRPORT_MAP: Record<string, DestinationAirportInfo> = {
  "joao-pessoa-pb": {
    iata: "JPA",
    decolarCode: "JPA",
    airportName: "Aeroporto de João Pessoa (JPA)",
    lat: -7.1458,
    lng: -34.9486,
    transferNote: "Aeroporto fica a ~25 min da orla de Tambaú e Cabo Branco.",
    meshMultiplier: 1.0,
  },
  "porto-de-galinhas-pe": {
    iata: "REC",
    decolarCode: "REC",
    airportName: "Aeroporto do Recife (REC)",
    lat: -8.1265,
    lng: -34.9236,
    transferNote: "Desembarque no Recife (REC) + ~1h de transfer ou carro até Porto.",
    meshMultiplier: 0.96,
  },
  "recife-olinda-pe": {
    iata: "REC",
    decolarCode: "REC",
    airportName: "Aeroporto do Recife (REC)",
    lat: -8.1265,
    lng: -34.9236,
    transferNote: "Aeroporto integrado à Zona Sul do Recife (Boa Viagem).",
    meshMultiplier: 0.95,
  },
  "natal-pipa-rn": {
    iata: "NAT",
    decolarCode: "NAT",
    airportName: "Aeroporto de Natal (NAT)",
    lat: -5.7681,
    lng: -35.3761,
    transferNote: "~40 min até Ponta Negra ou ~1h20 até a Praia da Pipa.",
    meshMultiplier: 1.02,
  },
  "maceio-al": {
    iata: "MCZ",
    decolarCode: "MCZ",
    airportName: "Aeroporto de Maceió (MCZ)",
    lat: -9.5108,
    lng: -35.7917,
    transferNote: "Aeroporto Zumbi dos Palmares a ~30 min de Pajuçara e Ponta Verde.",
    meshMultiplier: 0.99,
  },
  "maragogi-al": {
    iata: "MCZ",
    decolarCode: "MCZ",
    airportName: "Maceió (MCZ) ou Recife (REC)",
    lat: -9.0119,
    lng: -35.2225,
    transferNote: "Equidistante de Maceió (MCZ) e Recife (REC): ~2h de estrada litorânea.",
    meshMultiplier: 1.03,
  },
  "salvador-ba": {
    iata: "SSA",
    decolarCode: "SSA",
    airportName: "Aeroporto de Salvador (SSA)",
    lat: -12.9086,
    lng: -38.3225,
    transferNote: "Acesso direto à orla ou ~55 min pela Estrada do Coco até Praia do Forte.",
    meshMultiplier: 0.94,
  },
  "porto-seguro-ba": {
    iata: "BPS",
    decolarCode: "BPS",
    airportName: "Aeroporto de Porto Seguro (BPS)",
    lat: -16.4386,
    lng: -39.0809,
    transferNote: "No alto da cidade; ~25 min até balsa de Arraial d'Ajuda ou ~1h15 até Trancoso.",
    meshMultiplier: 1.04,
  },
  "fortaleza-ce": {
    iata: "FOR",
    decolarCode: "FOR",
    airportName: "Aeroporto de Fortaleza (FOR)",
    lat: -3.7763,
    lng: -38.5326,
    transferNote: "A ~20 min de Meireles e Praia do Futuro.",
    meshMultiplier: 0.96,
  },
  "jericoacoara-ce": {
    iata: "JJD",
    decolarCode: "JJD",
    airportName: "Jericoacoara (JJD) ou Fortaleza (FOR)",
    lat: -2.9056,
    lng: -40.3581,
    transferNote: "Voo direto para JJD (~45 min em 4x4) ou via Fortaleza (~4h30 de transfer).",
    meshMultiplier: 1.18,
  },
  "arraial-do-cabo-rj": {
    iata: "RIO",
    decolarCode: "RIO",
    airportName: "Rio de Janeiro (GIG/SDU) ou Cabo Frio (CFB)",
    lat: -22.9661,
    lng: -42.0278,
    transferNote: "Via Rio de Janeiro (RIO) + ~2h30 de carro ou transfer pela Via Lagos.",
    meshMultiplier: 0.93,
  },
  "buzios-rj": {
    iata: "RIO",
    decolarCode: "RIO",
    airportName: "Rio de Janeiro (GIG/SDU) ou Cabo Frio (CFB)",
    lat: -22.7469,
    lng: -41.8817,
    transferNote: "Via Rio de Janeiro (RIO) + ~2h45 de carro ou transfer até a península.",
    meshMultiplier: 0.95,
  },
  "cabo-frio-rj": {
    iata: "RIO",
    decolarCode: "RIO",
    airportName: "Rio de Janeiro (GIG/SDU) ou Cabo Frio (CFB)",
    lat: -22.8794,
    lng: -42.0189,
    transferNote: "Via Rio de Janeiro (RIO) + ~2h20 pela Região dos Lagos.",
    meshMultiplier: 0.93,
  },
  "paraty-ilha-grande-rj": {
    iata: "RIO",
    decolarCode: "RIO",
    airportName: "Rio de Janeiro (GIG/SDU) ou São Paulo (GRU)",
    lat: -23.2178,
    lng: -44.7131,
    transferNote: "Via Rio (RIO) + ~3h30 pela Rio-Santos ou cais de Angra/Conceição de Jacareí.",
    meshMultiplier: 0.93,
  },
  "gramado-canela-rs": {
    iata: "POA",
    decolarCode: "POA",
    airportName: "Porto Alegre (POA) ou Caxias do Sul (CXJ)",
    lat: -29.9944,
    lng: -51.1714,
    transferNote: "Via Porto Alegre (POA) + ~2h pela Rota Romântica até a Serra Gaúcha.",
    meshMultiplier: 0.96,
  },
  "foz-do-iguacu-pr": {
    iata: "IGU",
    decolarCode: "IGU",
    airportName: "Aeroporto de Foz do Iguaçu (IGU)",
    lat: -25.5961,
    lng: -54.4872,
    transferNote: "Aeroporto fica na mesma rodovia do Parque Nacional (~15 min das Cataratas).",
    meshMultiplier: 0.97,
  },
  "ouro-preto-tiradentes-capitolio-mg": {
    iata: "CNF",
    decolarCode: "BHZ",
    airportName: "Belo Horizonte / Confins (CNF)",
    lat: -19.6244,
    lng: -43.9719,
    transferNote: "Desembarque em BH (CNF) + carro ou transfer pelo circuito histórico mineiro.",
    meshMultiplier: 0.94,
  },
  "bonito-ms": {
    iata: "CGR",
    decolarCode: "CGR",
    airportName: "Campo Grande (CGR) ou Bonito (BYO)",
    lat: -20.4686,
    lng: -54.6725,
    transferNote: "Via Campo Grande (CGR + ~3h30 de transfer) ou voos regionais direto em BYO.",
    meshMultiplier: 1.12,
  },
};

export function getOriginAirportByCode(
  code: string | null | undefined
): OriginAirportOption | null {
  if (!code || code === NO_FLIGHT_ORIGIN_CODE) return null;
  const upper = code.trim().toUpperCase();
  return ORIGIN_AIRPORTS.find((a) => a.code === upper) ?? null;
}

export function getDestinationAirport(citySlug: string): DestinationAirportInfo {
  return (
    DESTINATION_AIRPORT_MAP[citySlug] ?? {
      iata: "JPA",
      decolarCode: "JPA",
      airportName: "Aeroporto regional mais próximo",
      lat: -14.235,
      lng: -51.9253,
      transferNote: null,
      meshMultiplier: 1.0,
    }
  );
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const rKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Math.round(rKm * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))));
}

export interface DynamicOriginBudgetEstimate {
  totalBRL: number;
  hotelTotalBRL: number;
  hotelNightBRL: number;
  flightTotalBRL: number;
  flightPerPersonBRL: number;
  toursTotalBRL: number;
  nightsCount: number;
  daysCount: number;
  travelersCount: number;
  activeTier: BudgetTier;
  originAirport: OriginAirportOption | null;
  destAirport: DestinationAirportInfo;
  distanceKm: number | null;
  isRoadTrip: boolean;
  suggestRoadTrip: boolean;
  sameAirportAsDest: boolean;
  hasCustomOrigin: boolean;
}

export function estimateTripBudgetByOrigin(params: {
  city: ViajometroCityModel;
  month: MonthNumber;
  seasonalMultiplier: number;
  nightsCount?: number;
  travelersCount?: number;
  originCode?: string | null;
  budgetTier?: BudgetTier | "todos";
}): DynamicOriginBudgetEstimate {
  const nightsCount = Math.max(1, Math.min(21, params.nightsCount ?? 3));
  const daysCount = nightsCount + 1;
  const travelersCount = Math.max(1, Math.min(8, params.travelersCount ?? 2));
  const destAirport = getDestinationAirport(params.city.slug);
  const activeTier: BudgetTier =
    params.budgetTier === "economico"
      ? "economico"
      : params.budgetTier === "conforto"
        ? "conforto"
        : "padrao";

  const isRoadTrip = params.originCode === NO_FLIGHT_ORIGIN_CODE;
  const originAirport = getOriginAirportByCode(params.originCode);
  const hasCustomOrigin = Boolean(isRoadTrip || originAirport);

  const sameAirportAsDest = Boolean(
    originAirport &&
      (originAirport.code === destAirport.iata ||
        originAirport.code === destAirport.decolarCode)
  );

  const distanceKm = originAirport
    ? haversineKm(
        originAirport.lat,
        originAirport.lng,
        destAirport.lat,
        destAirport.lng
      )
    : null;

  const suggestRoadTrip = Boolean(
    !isRoadTrip &&
      !sameAirportAsDest &&
      distanceKm !== null &&
      distanceKm <= 330
  );

  const costRef = SEASONAL_TRAVEL_COST_INDEX[params.city.slug];

  // Hotelaria diferenciada por destino e faixa escolhida (média realista por quarto casal + ajuste suavizado de temporada)
  const fallbackNight =
    activeTier === "economico"
      ? Math.round(params.city.costBenchmark.avgHotelNightBRL * 0.62)
      : activeTier === "conforto"
        ? Math.round(params.city.costBenchmark.avgHotelNightBRL * 1.78)
        : params.city.costBenchmark.avgHotelNightBRL;
  const baseNight = costRef?.hotelNightByTier[activeTier] ?? fallbackNight;
  const roomFactor =
    travelersCount <= 2
      ? 1.0
      : travelersCount === 3
        ? 1.22
        : travelersCount === 4
          ? 1.48
          : travelersCount <= 6
            ? 1.96
            : 2.65;
  const hotelSeasonFactor = smoothHotelSeasonFactor(params.seasonalMultiplier);
  const hotelNightBRL = Math.round(baseNight * hotelSeasonFactor * roomFactor);
  const hotelTotalBRL = hotelNightBRL * nightsCount;

  // Sazonalidade do aéreo para compra antecipada (com curva específica para Gramado/alta)
  const explicitFlightMonthFactor =
    costRef?.flightSeasonalityFactor?.[params.month];
  const smoothedSeason =
    explicitFlightMonthFactor ?? smoothFlightSeasonFactor(params.seasonalMultiplier);

  let flightPerPersonBRL = 0;
  if (isRoadTrip || sameAirportAsDest) {
    flightPerPersonBRL = 0;
  } else if (originAirport && distanceKm !== null) {
    const hubMult =
      originAirport.hubTier === "mega"
        ? 0.94
        : originAirport.hubTier === "regional"
          ? 1.02
          : 1.1;
    const softMeshMult = 1 + (destAirport.meshMultiplier - 1) * 0.55;
    const rawRoundTrip = 310 + distanceKm * 0.23;
    flightPerPersonBRL = Math.round(
      rawRoundTrip * hubMult * softMeshMult * smoothedSeason
    );
  } else {
    const nationalPerPerson =
      costRef?.baseFlightPerPersonBRL ??
      (params.city.costBenchmark.avgRoundTripFlightBRL || 1600) / 2;
    flightPerPersonBRL = Math.round(nationalPerPerson * smoothedSeason);
  }

  const flightTotalBRL = flightPerPersonBRL * travelersCount;

  // Passeios proporcionais aos dias (base 4 dias para casal), número de pessoas e categoria
  const daysScale = Math.max(1, Math.min(daysCount, 7)) / 4;
  const groupToursFactor =
    travelersCount === 1 ? 0.68 : travelersCount === 2 ? 1.0 : travelersCount / 2;
  const tierToursFactor =
    activeTier === "economico" ? 0.85 : activeTier === "conforto" ? 1.2 : 1.0;
  const toursBase =
    params.city.baseCostBRL *
    smoothToursSeasonFactor(params.seasonalMultiplier) *
    tierToursFactor;
  const toursTotalBRL = Math.round(toursBase * daysScale * groupToursFactor);

  return {
    totalBRL: hotelTotalBRL + flightTotalBRL + toursTotalBRL,
    hotelTotalBRL,
    hotelNightBRL,
    flightTotalBRL,
    flightPerPersonBRL,
    toursTotalBRL,
    nightsCount,
    daysCount,
    travelersCount,
    activeTier,
    originAirport,
    destAirport,
    distanceKm,
    isRoadTrip,
    suggestRoadTrip,
    sameAirportAsDest,
    hasCustomOrigin,
  };
}
