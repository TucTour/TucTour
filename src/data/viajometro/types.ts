import type { CityMasterConfigBase } from "@/data/cities/types";

export type BiomeType =
  | "litoral"
  | "serra"
  | "ecoturismo"
  | "cataratas"
  | "historico";

/**
 * Perfil ambiental fino usado pelo motor diário (ex.: ativa o cálculo maregráfico
 * calibrado por porto DHN e janelas naturais específicas de cada bioma).
 */
export type DetailedBiomeProfile =
  | "CORAL_REEF_COAST"
  | "OPEN_COAST"
  | "MOUNTAIN"
  | "WATERFALLS"
  | "HISTORIC"
  | "ECOTOURISM";

/** 1) Tipo de Viagem exibido nos filtros rápidos da Home */
export type TripTypeCategory =
  | "praia"
  | "serra"
  | "natureza"
  | "historia"
  | "religioso"
  | "gastronomia"
  | "aventura"
  | "mergulho"
  | "compras"
  | "festas";

/** Alias mantido por compatibilidade com componentes anteriores */
export type TravelStyleCategory = TripTypeCategory;

/** 2) Quem vai? — Perfil de companhia do viajante */
export type CompanionProfile = "casal" | "familia" | "solo" | "melhor_idade";

/** 3) Estilo Econômico — Faixa de orçamento da viagem */
export type BudgetTier = "economico" | "padrao" | "conforto";

/** 4) Conforto & Acessibilidade — Filtros reais extraídos das fichas dos passeios */
export type ComfortProfile =
  | "ritmo_leve"
  | "sem_escadas"
  | "gestante"
  | "cadeirante";

export interface CityProfileScores {
  coupleRomantic: number;
  familyWithBabiesKids: number;
  seniorsReducedMobility: number;
  adventureAdrenaline: number;
  cultureHistoryGastro: number;
  soloFriends: number;
}

export type MonetizationMode = "AFFILIATE" | "MARKETPLACE_LIVE";

export type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type MonthRating = "ideal" | "bom" | "atencao";

export type SeasonLevel = "baixa" | "media" | "alta";

export type CrowdLevel = "tranquilo" | "moderado" | "cheio";

export type PriceLevel = "economico" | "equilibrado" | "elevado";

export interface WeekdayClosureRule {
  /** 0 = Domingo, 1 = Segunda, ..., 6 = Sábado */
  weekdays: number[];
  shortTag: string;
  friendlyNote: string;
}

export interface ClimateShieldPlan {
  savingsHint: string;
  whyStillWorthIt: string;
  weatherProofPlans: string[];
}

export interface TideStationProfile {
  stationId: string;
  stationName: string;
  regime: "MACROMARE" | "MESOMARE" | "MICROMARE";
  meanSpringLowM: number;
  meanNeapLowM: number;
  meanSpringHighM: number;
  baseMorningSpringLowHour: number;
  phaseLagHours: number;
  diurnalInequalityM: number;
  tideOffsetMin: number;
  attractionMaxTideM: number | null;
  attractionName: string | null;
  historicCenterFloodTideM: number | null;
  dependsOnLowTide: boolean;
  dependsOnFloodAlert: boolean;
  windClosureKnots: number | null;
  waveClosureMeters: number | null;
}

export interface CityMicroSurgeRule {
  id: string;
  name: string;
  periodRule: string;
  surgeMultiplier: number;
  friendlyNote: string;
}

export interface SeasonalPhenomenon {
  id: string;
  emoji: string;
  title: string;
  shortTag: string;
  detail: string;
  months: MonthNumber[];
  exactWindow: {
    startMonth: number;
    startDay: number;
    endMonth: number;
    endDay: number;
  } | null;
  kind: "positive" | "attention";
  /** Diferencia fenômenos da natureza (maré, baleias, lagoas) de eventos culturais/religiosos/festivos */
  category?: "fenomeno" | "evento";
  scoreBonus: number;
}

export interface CityAccessibilitySummary {
  totalTours: number;
  wheelchairTotalCount: number;
  wheelchairPartialCount: number;
  noBoatLadderCount: number;
  flatTerrainCount: number;
  airConditionedCount: number;
  pregnancySafeCount: number;
  lightEffortCount: number;
  weatherProofCount: number;
  comfortScoreSeniors: number;
  comfortScoreFamily: number;
  comfortScorePregnancy: number;
  comfortScoreWheelchair: number;
}

export interface CityScarcityProfile {
  totalGuides: number;
  eliteGuides: number;
  monthlySearches: number | null;
  searchesPerEliteGuide: number | null;
  advanceBookingTier: "alta" | "moderada" | "tranquila";
  advanceBookingLabel: string;
  advanceBookingTip: string;
}

export interface CityCostBenchmark {
  toursNet4DaysBRL: number;
  traditionalAgency4DaysBRL: number;
  vipPassport4DaysBRL: number;
  vipSavingsVsAgencyBRL: number;
  avgHotelNightBRL: number;
  avgRoundTripFlightBRL: number;
  estimatedTrip4DaysBRL: number;
}

export interface TripDurationBounds {
  minViableDays: number;
  idealMinDays: number;
  idealMaxDays: number;
}

export interface PhotoSpotHighlight {
  name: string;
  idealTimeWindow: string;
  framingTip: string;
}

export interface MonthlyClimateRecord {
  month: MonthNumber;
  rating: MonthRating;
  /** Score base do mês (0 a 100) arredondado */
  baseScore: number;
  /** Score contínuo com 1 casa decimal para desempates imparciais */
  exactBaseScore: number;
  tempMinC: number;
  tempMaxC: number;
  rainfallMm: number;
  rainyDays: number;
  solarHours?: number;
  seasonalMultiplier?: number;
  meanSeaWaterTempC?: number;
  iguacuRiverFlowM3s?: number;
  lagoonWaterLevelPct?: number;
  estimatedHotelNightBRL?: number;
  estimatedFlightBRL?: number;
  estimatedTotal4DaysBRL?: number;
  /** Frase super curta e alegre para cards e resumo rápido */
  biomeConditionLabel: string;
  /** Explicação humana e leve para o painel detalhado */
  biomeConditionDetail: string;
  season: SeasonLevel;
  crowd: CrowdLevel;
  priceLevel: PriceLevel;
  summary: string;
  sourceNote: string;
  alert: string | null;
  climateShield?: ClimateShieldPlan;
}

export interface NeighborhoodTip {
  name: string;
  vibe: string;
  idealFor: string;
  bookingQuery: string;
}

export interface ExperienceItem {
  title: string;
  category: string;
  duration: string;
  bestMonthsHint: string;
  weatherProof: boolean;
  searchQuery: string;
}

export interface LocalCareTip {
  title: string;
  detail: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface AffiliateConfig {
  bookingDestination: string;
  toursDestination: string;
  carRentalPickup: string;
  whatsappChecklistHint: string;
}

/**
 * Formato leve do MVP Viajômetro para cadastrar rapidamente destinos Tier 2A
 * (como Bonito - MS e demais destinos até 30+).
 */
export interface ViajometroLiteConfig {
  kind?: "LITE";
  slug: string;
  name: string;
  state: string;
  stateName: string;
  region: "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul";
  biome: BiomeType;
  biomeProfile?: DetailedBiomeProfile;
  styleCategory?: TripTypeCategory;
  styleTags?: TripTypeCategory[];
  tripTypes?: TripTypeCategory[];
  profileScores?: CityProfileScores;
  baseCostBRL?: number;
  budgetTier?: BudgetTier;
  heroImageUrl: string;
  cardImageUrl: string;
  imageAlt: string;
  tagline: string;
  overview: string;
  idealTripLength: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  monetizationMode: MonetizationMode;
  climateReference: string;
  weekdayClosures?: WeekdayClosureRule[];
  months: Array<
    Omit<MonthlyClimateRecord, "baseScore" | "exactBaseScore"> & {
      baseScore?: number;
      exactBaseScore?: number;
    }
  >;
  neighborhoods: NeighborhoodTip[];
  experiences: ExperienceItem[];
  localCares: LocalCareTip[];
  affiliate: AffiliateConfig;
  faqs: FaqItem[];
}

/**
 * Contrato real das 17 cidades completas (`.seed.ts`) vindas de `src/data/cities/`.
 */
export type CityMasterConfig = CityMasterConfigBase;

/**
 * Modelo unificado consumido por toda a interface, calendário diário, SEO e afiliados.
 */
export interface ViajometroCityModel {
  slug: string;
  plannerSlug: string;
  name: string;
  state: string;
  stateName: string;
  region: "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul";
  biome: BiomeType;
  biomeProfile: DetailedBiomeProfile;
  styleCategory: TripTypeCategory;
  tripTypes: TripTypeCategory[];
  styleTags: TripTypeCategory[];
  profileScores: CityProfileScores;
  baseCostBRL: number;
  budgetTier: BudgetTier;
  heroImageUrl: string;
  cardImageUrl: string;
  imageAlt: string;
  tagline: string;
  overview: string;
  idealTripLength: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  monetizationMode: MonetizationMode;
  climateReference: string;
  weekdayClosures: WeekdayClosureRule[];
  months: MonthlyClimateRecord[];
  bestMonths: MonthNumber[];
  neighborhoods: NeighborhoodTip[];
  experiences: ExperienceItem[];
  localCares: LocalCareTip[];
  affiliate: AffiliateConfig;
  faqs: FaqItem[];
  tideProfile: TideStationProfile | null;
  microSurgeEvents: CityMicroSurgeRule[];
  phenomenaWindows: SeasonalPhenomenon[];
  accessibilitySummary: CityAccessibilitySummary;
  scarcityProfile: CityScarcityProfile;
  costBenchmark: CityCostBenchmark;
  tripDurationBounds: TripDurationBounds;
  fridayIsPrePeakWeekend: boolean;
  crossBorderHolidays: Array<"BR" | "AR" | "PY">;
  photoHighlights: PhotoSpotHighlight[];
  anchorPageUrl?: string;
}
