import type {
  CityMasterConfigBase,
  HotelPickupPod,
  MandatoryClosureLock,
  MonthlyClimateNorm,
  SeoArchitectureLayer,
  TideDependencyType,
  TourCatalogItem,
  TourModalType,
} from "@/data/cities/types";
import { getCityPhotoAsset } from "@/data/viajometro/city-photos";
import {
  CITY_TIDE_STATION_MAP,
  DHN_PORT_CALIBRATION,
  PLANNER_SLUG_BY_VIAJOMETRO_SLUG,
  SCARCITY_OVERRIDE_BY_SLUG,
  SEASONAL_TRAVEL_COST_INDEX,
  TRIP_DURATION_BOUNDS_MAP,
  smoothFlightSeasonFactor,
  smoothHotelSeasonFactor,
  smoothToursSeasonFactor,
} from "@/data/viajometro/external-intelligence";
import {
  FRIENDLY_CARE_OVERRIDES,
  FRIENDLY_WEEKDAY_OVERRIDES,
} from "./friendly-local-tips";
import type {
  BiomeType,
  BudgetTier,
  CityAccessibilitySummary,
  CityCostBenchmark,
  CityMasterConfig,
  CityMicroSurgeRule,
  CityProfileScores,
  CityScarcityProfile,
  ClimateShieldPlan,
  ComfortProfile,
  CompanionProfile,
  CrowdLevel,
  DetailedBiomeProfile,
  ExperienceItem,
  FaqItem,
  LocalCareTip,
  MonthNumber,
  MonthRating,
  MonthlyClimateRecord,
  NeighborhoodTip,
  PhotoSpotHighlight,
  PriceLevel,
  SeasonLevel,
  SeasonalPhenomenon,
  TideStationProfile,
  TripDurationBounds,
  TripTypeCategory,
  ViajometroCityModel,
  ViajometroLiteConfig,
  WeekdayClosureRule,
} from "@/data/viajometro/types";

export const MONTH_NAMES_FULL: Record<MonthNumber, string> = {
  1: "Janeiro",
  2: "Fevereiro",
  3: "Março",
  4: "Abril",
  5: "Maio",
  6: "Junho",
  7: "Julho",
  8: "Agosto",
  9: "Setembro",
  10: "Outubro",
  11: "Novembro",
  12: "Dezembro",
};

export const MONTH_NAMES_SHORT: Record<MonthNumber, string> = {
  1: "Jan",
  2: "Fev",
  3: "Mar",
  4: "Abr",
  5: "Mai",
  6: "Jun",
  7: "Jul",
  8: "Ago",
  9: "Set",
  10: "Out",
  11: "Nov",
  12: "Dez",
};

export const RATING_META: Record<
  MonthRating,
  { label: string; shortAction: string; score: number }
> = {
  ideal: {
    label: "Data Ouro",
    shortAction: "Época dos sonhos para ir!",
    score: 3,
  },
  bom: {
    label: "Boa Data",
    shortAction: "Ótima viagem com pequenas dicas",
    score: 2,
  },
  atencao: {
    label: "Mais Econômico",
    shortAction: "Preços leves + roteiro com Plano B",
    score: 1,
  },
};

export const PRICE_LABELS = {
  economico: "Mais econômico",
  equilibrado: "Preço equilibrado",
  elevado: "Alta procura",
} as const;

export const CROWD_LABELS = {
  tranquilo: "Tranquilo",
  moderado: "Movimento gostoso",
  cheio: "Bem animado",
} as const;

export const SEASON_LABELS = {
  baixa: "Baixa temporada",
  media: "Média temporada",
  alta: "Alta temporada",
} as const;

const STATE_META: Record<
  string,
  { stateName: string; region: ViajometroCityModel["region"] }
> = {
  AL: { stateName: "Alagoas", region: "Nordeste" },
  BA: { stateName: "Bahia", region: "Nordeste" },
  CE: { stateName: "Ceará", region: "Nordeste" },
  MG: { stateName: "Minas Gerais", region: "Sudeste" },
  MS: { stateName: "Mato Grosso do Sul", region: "Centro-Oeste" },
  PB: { stateName: "Paraíba", region: "Nordeste" },
  PE: { stateName: "Pernambuco", region: "Nordeste" },
  PR: { stateName: "Paraná", region: "Sul" },
  RJ: { stateName: "Rio de Janeiro", region: "Sudeste" },
  RN: { stateName: "Rio Grande do Norte", region: "Nordeste" },
  RS: { stateName: "Rio Grande do Sul", region: "Sul" },
};

interface CityGeoEnrichment {
  lat: number;
  lng: number;
  idealTripLength: string;
  carRentalPickup: string;
  tempProfile:
    | "nordeste_equatorial"
    | "nordeste_litoral"
    | "bahia_sul"
    | "rj_litoral"
    | "custom";
}

const CITY_GEO_ENRICHMENT: Record<string, CityGeoEnrichment> = {
  "joao-pessoa-pb": {
    lat: -7.1195,
    lng: -34.845,
    idealTripLength: "4 a 6 dias",
    carRentalPickup: "Aeroporto de João Pessoa (JPA)",
    tempProfile: "nordeste_litoral",
  },
  "porto-de-galinhas-pe": {
    lat: -8.5048,
    lng: -35.0022,
    idealTripLength: "4 a 5 dias",
    carRentalPickup: "Aeroporto do Recife (REC)",
    tempProfile: "nordeste_litoral",
  },
  "recife-olinda-pe": {
    lat: -8.0476,
    lng: -34.877,
    idealTripLength: "3 a 5 dias",
    carRentalPickup: "Aeroporto do Recife (REC)",
    tempProfile: "nordeste_litoral",
  },
  "natal-pipa-rn": {
    lat: -5.7945,
    lng: -35.211,
    idealTripLength: "5 a 7 dias",
    carRentalPickup: "Aeroporto de Natal (NAT)",
    tempProfile: "nordeste_equatorial",
  },
  "maceio-al": {
    lat: -9.6658,
    lng: -35.735,
    idealTripLength: "5 a 7 dias",
    carRentalPickup: "Aeroporto de Maceió (MCZ)",
    tempProfile: "nordeste_litoral",
  },
  "maragogi-al": {
    lat: -9.0119,
    lng: -35.2225,
    idealTripLength: "3 a 5 dias",
    carRentalPickup: "Aeroporto de Maceió (MCZ) ou Recife (REC)",
    tempProfile: "nordeste_litoral",
  },
  "salvador-ba": {
    lat: -12.9714,
    lng: -38.5014,
    idealTripLength: "4 a 6 dias",
    carRentalPickup: "Aeroporto de Salvador (SSA)",
    tempProfile: "bahia_sul",
  },
  "porto-seguro-ba": {
    lat: -16.4435,
    lng: -39.0643,
    idealTripLength: "5 a 7 dias",
    carRentalPickup: "Aeroporto de Porto Seguro (BPS)",
    tempProfile: "bahia_sul",
  },
  "fortaleza-ce": {
    lat: -3.7319,
    lng: -38.5267,
    idealTripLength: "4 a 6 dias",
    carRentalPickup: "Aeroporto de Fortaleza (FOR)",
    tempProfile: "nordeste_equatorial",
  },
  "jericoacoara-ce": {
    lat: -2.7966,
    lng: -40.5141,
    idealTripLength: "4 a 5 dias",
    carRentalPickup: "Aeroporto de Jericoacoara (JJD) ou Fortaleza (FOR)",
    tempProfile: "nordeste_equatorial",
  },
  "arraial-do-cabo-rj": {
    lat: -22.9661,
    lng: -42.0278,
    idealTripLength: "3 a 4 dias",
    carRentalPickup: "Aeroporto de Cabo Frio (CFB) ou Rio de Janeiro (GIG/SDU)",
    tempProfile: "rj_litoral",
  },
  "buzios-rj": {
    lat: -22.7469,
    lng: -41.8817,
    idealTripLength: "3 a 5 dias",
    carRentalPickup: "Aeroporto de Cabo Frio (CFB) ou Rio de Janeiro (GIG/SDU)",
    tempProfile: "rj_litoral",
  },
  "cabo-frio-rj": {
    lat: -22.8794,
    lng: -42.0189,
    idealTripLength: "3 a 5 dias",
    carRentalPickup: "Aeroporto de Cabo Frio (CFB) ou Rio de Janeiro (GIG/SDU)",
    tempProfile: "rj_litoral",
  },
  "paraty-ilha-grande-rj": {
    lat: -23.2178,
    lng: -44.7131,
    idealTripLength: "4 a 6 dias",
    carRentalPickup: "Rio de Janeiro (GIG/SDU) ou São Paulo (GRU)",
    tempProfile: "rj_litoral",
  },
  "gramado-canela-rs": {
    lat: -29.3746,
    lng: -50.8764,
    idealTripLength: "4 a 6 dias",
    carRentalPickup: "Aeroporto de Porto Alegre (POA) ou Caxias do Sul (CXJ)",
    tempProfile: "custom",
  },
  "foz-do-iguacu-pr": {
    lat: -25.5163,
    lng: -54.5854,
    idealTripLength: "3 a 5 dias",
    carRentalPickup: "Aeroporto de Foz do Iguaçu (IGU)",
    tempProfile: "custom",
  },
  "ouro-preto-tiradentes-capitolio-mg": {
    lat: -20.3855,
    lng: -43.5035,
    idealTripLength: "4 a 7 dias",
    carRentalPickup: "Aeroporto de Confins / Belo Horizonte (CNF)",
    tempProfile: "custom",
  },
};

const COASTAL_MONTHLY_TEMPS: Record<
  Exclude<CityGeoEnrichment["tempProfile"], "custom">,
  Record<MonthNumber, [number, number]>
> = {
  nordeste_equatorial: {
    1: [24, 31],
    2: [24, 31],
    3: [24, 30],
    4: [24, 30],
    5: [24, 30],
    6: [23, 30],
    7: [23, 30],
    8: [23, 30],
    9: [24, 31],
    10: [24, 31],
    11: [24, 31],
    12: [24, 31],
  },
  nordeste_litoral: {
    1: [24, 31],
    2: [24, 31],
    3: [24, 30],
    4: [23, 30],
    5: [23, 29],
    6: [22, 28],
    7: [22, 28],
    8: [22, 28],
    9: [23, 29],
    10: [24, 30],
    11: [24, 30],
    12: [24, 31],
  },
  bahia_sul: {
    1: [23, 30],
    2: [23, 30],
    3: [23, 30],
    4: [22, 29],
    5: [21, 28],
    6: [20, 27],
    7: [19, 26],
    8: [19, 26],
    9: [20, 27],
    10: [21, 28],
    11: [22, 29],
    12: [23, 30],
  },
  rj_litoral: {
    1: [22, 30],
    2: [22, 30],
    3: [22, 29],
    4: [20, 28],
    5: [18, 26],
    6: [17, 25],
    7: [16, 24],
    8: [17, 25],
    9: [18, 25],
    10: [19, 26],
    11: [20, 27],
    12: [21, 29],
  },
};

const MODAL_CATEGORY_LABELS: Record<TourModalType, string> = {
  BUGGY_PRIVATIVO: "Passeio de Buggy",
  VAN_SPIN_QUADRI: "Praias e Aventura",
  VAN_BARCO: "Roteiro Terrestre e Barco",
  CATAMARA_MAR: "Passeio de Catamarã",
  CATAMARA_RIO: "Passeio Fluvial",
  "4X4_BUGGY_BALSA": "Expedição 4x4 e Dunas",
  SUV_HISTORICO: "Cultura, História e Mirantes",
  TRANSFER_PRIVATIVO: "Traslado",
  JANGADA_VILA: "Piscinas Naturais e Jangada",
  LANCHA_PRIVATIVA: "Passeio de Lancha",
  BUGGY_4X4_MIRANTE: "Mirantes e Trilhas 4x4",
  VAN_LANCHA_ILHA: "Ilhas e Passeio de Lancha",
};

const WEATHER_PROOF_DEPENDENCIES = new Set<TideDependencyType>([
  "QUALQUER_CLIMA",
  "IDEAL_CHUVA_NEBLINA",
  "IDEAL_CHUVA_CHEIA_EXTREMA",
  "IDEAL_CHUVA_COSTEIRA",
  "IDEAL_MARE_ALTA_CHUVA",
  "IDEAL_BARRA_FECHADA",
  "ABRIGADA_O_ANO_TODO",
  "IDEAL_VINDIMA_CHUVA_NEBLINA",
  "OPERACAO_24H",
  "IDEAL_FIM_TARDE",
  "ITAIPU_ILUMINACAO_SEX_SAB",
  "CALENDARIO_FE_FAITH_CRUZADO",
  "FECHADO_SEGUNDAS_IPHAN",
  "INHOTIM_QUA_DOM",
  "TREM_SEX_DOM",
  "PY_COMERCIO_SEG_SAB_16H",
  "EXIGE_DOCUMENTO_AR_FISICO",
  "IDEAL_SABADO_FUGA_FILAS",
  "IDEAL_SEGUNDA_TARDE",
]);

function isCityMasterConfig(
  input: ViajometroLiteConfig | CityMasterConfig
): input is CityMasterConfigBase {
  return "cityId" in input && "climatologicalNormals60YearsINMET" in input;
}

function detectBiome(config: CityMasterConfigBase): BiomeType {
  if (config.mountainWeatherReference) return "serra";
  if (config.borderAndHydrologyReference) return "cataratas";
  if (config.safetyAndLogisticsReference) return "historico";
  return "litoral";
}

function detectDetailedBiomeProfile(
  config: CityMasterConfigBase
): DetailedBiomeProfile {
  if (config.mountainWeatherReference) return "MOUNTAIN";
  if (config.borderAndHydrologyReference) return "WATERFALLS";
  if (config.safetyAndLogisticsReference) return "HISTORIC";
  if (config.tideStationReference) return "CORAL_REEF_COAST";
  return "OPEN_COAST";
}

function detectStyleCategory(
  slug: string,
  biome: BiomeType
): TripTypeCategory {
  if (biome === "serra") return "serra";
  if (biome === "cataratas" || biome === "ecoturismo") return "natureza";
  if (biome === "historico") return "historia";
  if (
    slug === "salvador-ba" ||
    slug === "recife-olinda-pe" ||
    slug === "paraty-ilha-grande-rj"
  ) {
    return "historia";
  }
  return "praia";
}

function extractProfileScores(config: CityMasterConfigBase): CityProfileScores {
  const nonTransfers = config.toursCatalog.filter(
    (tour) => tour.modalType !== "TRANSFER_PRIVATIVO"
  );
  const pool = nonTransfers.length > 0 ? nonTransfers : config.toursCatalog;

  if (pool.length === 0) {
    return {
      coupleRomantic: 4.7,
      familyWithBabiesKids: 4.0,
      seniorsReducedMobility: 3.3,
      adventureAdrenaline: 2.5,
      cultureHistoryGastro: 2.8,
      soloFriends: 2.6,
    };
  }

  const totals = pool.reduce(
    (acc, tour) => {
      const s = tour.profileAndAccessibility.scores0to5;
      return {
        coupleRomantic: acc.coupleRomantic + s.coupleRomantic,
        familyWithBabiesKids: acc.familyWithBabiesKids + s.familyWithBabiesKids,
        seniorsReducedMobility:
          acc.seniorsReducedMobility + s.seniorsReducedMobility,
        adventureAdrenaline: acc.adventureAdrenaline + s.adventureAdrenaline,
        cultureHistoryGastro: acc.cultureHistoryGastro + s.cultureHistoryGastro,
      };
    },
    {
      coupleRomantic: 0,
      familyWithBabiesKids: 0,
      seniorsReducedMobility: 0,
      adventureAdrenaline: 0,
      cultureHistoryGastro: 0,
    }
  );

  const count = pool.length;
  const coupleRomantic = Number((totals.coupleRomantic / count).toFixed(2));
  const familyWithBabiesKids = Number(
    (totals.familyWithBabiesKids / count).toFixed(2)
  );
  const seniorsReducedMobility = Number(
    (totals.seniorsReducedMobility / count).toFixed(2)
  );
  const adventureAdrenaline = Number(
    (totals.adventureAdrenaline / count).toFixed(2)
  );
  const cultureHistoryGastro = Number(
    (totals.cultureHistoryGastro / count).toFixed(2)
  );
  const soloFriends = Number(
    (adventureAdrenaline * 0.55 + cultureHistoryGastro * 0.45).toFixed(2)
  );

  return {
    coupleRomantic,
    familyWithBabiesKids,
    seniorsReducedMobility,
    adventureAdrenaline,
    cultureHistoryGastro,
    soloFriends,
  };
}

function resolveBudgetTier(baseCostBRL: number): BudgetTier {
  if (baseCostBRL <= 1150) return "economico";
  if (baseCostBRL <= 1299) return "padrao";
  return "conforto";
}

function normalizeMatchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function detectTripTypes(
  config: CityMasterConfigBase,
  biome: BiomeType,
  profileScores: CityProfileScores
): TripTypeCategory[] {
  const tags = new Set<TripTypeCategory>();
  const slug = config.cityId;
  const toursBlob = normalizeMatchText(
    config.toursCatalog
      .map(
        (tour) =>
          `${tour.title} ${tour.shortTitle} ${tour.municipalityFocus} ${tour.highlights.join(" ")} ${tour.tideDependency}`
      )
      .join(" ")
  );
  const eventsBlob = normalizeMatchText(
    config.microSurgeEvents
      .map((ev) => `${ev.name} ${ev.operationalNote}`)
      .join(" ")
  );
  const fullBlob = `${toursBlob} ${eventsBlob}`;

  if (biome === "litoral") {
    tags.add("praia");
  }
  if (biome === "serra" || slug === "ouro-preto-tiradentes-capitolio-mg") {
    tags.add("serra");
  }
  if (
    biome === "cataratas" ||
    biome === "ecoturismo" ||
    [
      "paraty-ilha-grande-rj",
      "jericoacoara-ce",
      "arraial-do-cabo-rj",
      "ouro-preto-tiradentes-capitolio-mg",
      "maragogi-al",
      "natal-pipa-rn",
    ].includes(slug)
  ) {
    tags.add("natureza");
  }
  if (
    biome === "historico" ||
    [
      "salvador-ba",
      "recife-olinda-pe",
      "paraty-ilha-grande-rj",
      "joao-pessoa-pb",
      "porto-seguro-ba",
    ].includes(slug)
  ) {
    tags.add("historia");
  }

  // Turismo Religioso & Igrejas (lido dos passeios e eventos reais dos destinos)
  if (
    /\b(igreja|basilica|catedral|santuario|convento|bonfim|francisco|sao bento|santa efigenia|matriz|capela|religios|fe_faith|romaria)\b/.test(
      fullBlob
    ) ||
    [
      "salvador-ba",
      "ouro-preto-tiradentes-capitolio-mg",
      "recife-olinda-pe",
      "joao-pessoa-pb",
      "paraty-ilha-grande-rj",
      "porto-seguro-ba",
    ].includes(slug)
  ) {
    tags.add("religioso");
  }

  if (
    profileScores.adventureAdrenaline >= 2.55 ||
    [
      "jericoacoara-ce",
      "natal-pipa-rn",
      "paraty-ilha-grande-rj",
      "fortaleza-ce",
      "maragogi-al",
      "arraial-do-cabo-rj",
      "porto-de-galinhas-pe",
      "porto-seguro-ba",
    ].includes(slug)
  ) {
    tags.add("aventura");
  }

  // Mergulho & Vida Marinha (piscinas de recife, cilindro, flutuação, tartarugas, baleias)
  if (
    Boolean(CITY_TIDE_STATION_MAP[slug]?.dependsOnLowTide) ||
    Boolean(config.tideStationReference?.whaleWatchingSeasonMonths?.length) ||
    /\b(mergulho|batismo|cilindro|flutuacao|snorkel|naufragio|recife|corais|piscinas naturais|vida marinha|tartaruga|golfinho|baleia)\b/.test(
      fullBlob
    ) ||
    [
      "arraial-do-cabo-rj",
      "buzios-rj",
      "maragogi-al",
      "porto-de-galinhas-pe",
      "joao-pessoa-pb",
      "maceio-al",
      "natal-pipa-rn",
      "paraty-ilha-grande-rj",
      "salvador-ba",
      "porto-seguro-ba",
    ].includes(slug)
  ) {
    tags.add("mergulho");
  }

  if (
    profileScores.cultureHistoryGastro >= 2.75 ||
    [
      "gramado-canela-rs",
      "ouro-preto-tiradentes-capitolio-mg",
      "salvador-ba",
      "recife-olinda-pe",
      "buzios-rj",
      "paraty-ilha-grande-rj",
      "foz-do-iguacu-pr",
      "joao-pessoa-pb",
    ].includes(slug)
  ) {
    tags.add("gastronomia");
  }

  // Compras & Artesanato (mercados, centros de artesanato, fronteira, renda, malhas)
  if (
    /\b(compras|artesanato|paraguai|mercado|feirinha|feira|comercio|duty|renda|couro|ceramic|chocolate|malha|queijo|cachaca|py_comercio)\b/.test(
      fullBlob
    ) ||
    [
      "foz-do-iguacu-pr",
      "fortaleza-ce",
      "gramado-canela-rs",
      "maceio-al",
      "recife-olinda-pe",
      "salvador-ba",
      "joao-pessoa-pb",
      "ouro-preto-tiradentes-capitolio-mg",
    ].includes(slug)
  ) {
    tags.add("compras");
  }

  // Festas & Eventos (carnaval, são joão, natal luz, festivais, réveillon)
  if (
    config.microSurgeEvents.length > 0 ||
    /\b(carnaval|reveillon|sao joao|festival|festa|natal luz|vindima|oktober|carnatal|bonfim|bloco|frevo|flip)\b/.test(
      fullBlob
    )
  ) {
    tags.add("festas");
  }

  return Array.from(tags);
}

/**
 * Converte textos operacionais internos dos seeds para linguagem 100% humana,
 * removendo códigos internos (LOCK-*, POD-*, MS-*, C5, JP-08, flags camelCase, etc.).
 */
export function humanizeSeedText(
  raw: string,
  tourTitleById?: Map<string, string>
): string {
  let text = raw;

  const flagReplacements: Array<[RegExp, string]> = [
    [
      /\bmercosurBorderCheckRequired\b/g,
      "Conferência de documentos de fronteira",
    ],
    [
      /\btourismFastLaneCustomsAdvantage\b/g,
      "Passagem pela faixa exclusiva de turismo na aduana",
    ],
    [
      /\biguacuRiverFlowSensorRequired\b/g,
      "Monitoramento do volume de água do Rio Iguaçu",
    ],
    [
      /\bgeotechnicalCanyonSafetyProtocol\b/g,
      "Protocolo de segurança nos cânions",
    ],
    [
      /\btopDownDropOffRequired\b/g,
      "Comece pelo alto para caminhar descendo sem cansar",
    ],
    [
      /\bcrossSubPoloDayTripForbidden\b/g,
      "Separe dias próprios para cada cidade por conta da distância",
    ],
    [
      /\bfogVisibilitySensorRequired\b/g,
      "Confira se o céu está aberto antes de subir aos mirantes",
    ],
    [
      /\bantiCommissionShopStopGuarantee\b/g,
      "Roteiro livre de paradas comerciais forçadas",
    ],
    [
      /\bfridayIsPrePeakWeekend\b/g,
      "Sexta-feira já tem clima animado de fim de semana",
    ],
    [
      /\bcrossBorderHolidayCalendar\b/g,
      "Feriados do Brasil, Argentina e Paraguai",
    ],
    [
      /\bafternoonSummerStormRule\b/g,
      "Saia de barco cedinho no verão para aproveitar o sol da manhã",
    ],
    [
      /\bflashFloodWaterfallLock\b/g,
      "Evite cachoeiras logo após chuva forte na serra",
    ],
    [
      /\bshelteredCanalFallbackAvailable\b/g,
      "Passeio abrigado no Canal do Itajuru quando o mar aberto agita",
    ],
    [
      /\bboutiqueBoatAntiPartyFilter\b/g,
      "Prefira passeios de barco tranquilos e confortáveis",
    ],
    [/\bhybridCredentialingAllowed\b/g, "Condutores locais credenciados"],
  ];

  for (const [pattern, replacement] of flagReplacements) {
    text = text.replace(pattern, replacement);
  }

  // Remove prefixos operacionais internos ANTES de expandir códigos de passeios (evita casar GR-05 dentro de LOCK-GR-05)
  text = text
    .replace(/\(\s*(?:LOCK|POD|MS)-[A-Z0-9-]+\s*\)/gi, "")
    .replace(/\b(?:LOCK|POD|MS)-[A-Z0-9-]+\b/gi, "");

  if (tourTitleById && tourTitleById.size > 0) {
    text = text.replace(
      /\b([A-Z]{2})-(\d{2})((?:\/\d{2})+)?\b/g,
      (_match, prefix: string, firstNum: string, extraNums?: string) => {
        const nums = [firstNum];
        if (extraNums) {
          nums.push(...extraNums.split("/").filter(Boolean));
        }
        const titles = nums
          .map((num) => {
            const rawTitle = tourTitleById.get(`${prefix}-${num}`);
            if (!rawTitle) return null;
            return rawTitle
              .replace(/\b[A-Z]{2}-\d{2}\b/g, "")
              .replace(/\s{2,}/g, " ")
              .trim();
          })
          .filter((item): item is string => Boolean(item));

        if (titles.length === 0) return "passeio alternativo";
        if (titles.length === 1) return titles[0];
        return `${titles.slice(0, -1).join(", ")} e ${titles[titles.length - 1]}`;
      }
    );
  }

  text = text
    .replace(
      /\b(JP|GR|FZ|OP|AC|JE|CF|BZ|PI|PG|RO|RE|NP|RN|MC|MG|SV|SA|PS|FT|FO)-\d{2}\b/g,
      ""
    )
    .replace(/\(\s*&\s*/g, "(")
    .replace(/\bCanal\s+Canal\b/gi, "Canal do Itajuru")
    .replace(/\bBloqueios\s*[;:]?\s*/gi, "")
    .replace(/\bchaveia\s+p\/\s*/gi, "troque pelo ")
    .replace(/\bchaveia\b/gi, "troca")
    .replace(/\(\s*LOCK-[A-Z0-9-]+\s*\)/gi, "")
    .replace(/\bLOCK-[A-Z0-9-]+\b/gi, "")
    .replace(/\(\s*POD-[A-Z0-9-]+\s*\)/gi, "")
    .replace(/\bPOD-[A-Z0-9-]+\b/gi, "")
    .replace(/\bfrotas?\s+POD\b/gi, "logística local")
    .replace(/\bpods?\s+de\s+retaguarda\b/gi, "vias paralelas")
    .replace(/\(\s*MS-[A-Z0-9-]+\s*\)/gi, "")
    .replace(/\bMS-[A-Z0-9-]+\b/gi, "")
    .replace(/\bSeguro\s+Clim[aá]tico(?:\s+C\d)?\b/gi, "Plano B climático")
    .replace(/\bSeguro\s+C\d\b/gi, "Plano B climático")
    .replace(/\bC\d\s*→\s*/g, "Plano B: ")
    .replace(/\bC\d\s+ativo\b/gi, "Plano B climático pronto")
    .replace(/\(\s*C\d(?:\/C\d)*\s*\)/gi, "")
    .replace(/\bC[1-9](?:\/C[1-9])*\b/g, "")
    .replace(/\bGangorra\s*3B\s*[—–-]?\s*/gi, "Ritmo confortável — ")
    .replace(/\b3B\b/g, "")
    .replace(/\bD-7\s+e\s+D-1\b/gi, "antes de viajar")
    .replace(/\bD-[127]\b/g, "com antecedência")
    .replace(/\bOverdrive\s+em\s+(?:tarifa\s+)?baixa\b/gi, "alta procura mesmo em baixa temporada")
    .replace(/\bOverdrive\s+baixa\s+temporada\b/gi, "alta procura mesmo em baixa temporada")
    .replace(/\bOverdrive\b/gi, "procura extra")
    .replace(/\bAten[cç][aã]o\s+Guia:\s*/gi, "Dica prática: ")
    .replace(/\bInstruir\s+/gi, "Prefira ")
    .replace(/\bBloquear\s+visita\s+interna\s+do\s+/gi, "Evite agendar visita interna em ")
    .replace(/\bBloquear\s+/gi, "Evite agendar ")
    .replace(/\bFor[cç]ar\s+retorno/gi, "Planeje o retorno")
    .replace(/\bProibir\s+/gi, "Evite ")
    .replace(/\bDeslocar\s+/gi, "Prefira agendar ")
    .replace(/\bChavear\s+para\s+/gi, "Troque por ")
    .replace(/\bValidar\b/g, "Conferir")
    .replace(/\bvalidar\b/g, "conferir")
    .replace(
      /\bno fechamento\b|\bantes da venda\b|\bantes de vender\b|\bantes checkout\b/gi,
      "antes de reservar"
    )
    .replace(/\bSub-Polo\b/g, "Região")
    .replace(/\bsub-polo\b/g, "região")
    .replace(/\bHub Base p\/\b/gi, "Base prática para ")
    .replace(/\bDrop-Off inverso\b|\bDrop-Off\b/gi, "Saída pelo ponto alto")
    .replace(/\bbolsões\b/gi, "pontos de embarque próximos")
    .replace(/\bforecast\b/gi, "previsão do tempo")
    .replace(/\bbuffer\b/gi, "tempo extra de folga")
    .replace(/\bbriefing\b/gi, "orientação")
    .replace(/\bsiz[ií]gia\b/gi, "Lua Nova ou Cheia")
    .replace(/\bconvectivos\b/gi, "de fim de tarde")
    .replace(/\bturbidez\b/gi, "água mais turva")
    .replace(/\bQuadra Chuvosa\b/gi, "época de chuvas")
    .replace(/\bp\/\s*/g, "para ")
    .replace(/\bfrentes frias(?: de vento)? SW\b|\bvento SW\/S\b|\bvento SW\b/gi, "vento sul mais forte")
    .replace(/\bchecar\s+IDAC\b/gi, "conferir regras locais de acesso")
    .replace(/\bno\s+voucher\b/gi, "no roteiro")
    .replace(/\bvoucher\b/gi, "comprovante do passeio")
    .replace(/\bVoucher\s+ambiental\s+PNI\b/gi, "Siga as regras ambientais do Parque Nacional")
    .replace(/\bguia\s+Cadastur\b/gi, "guia credenciado")
    .replace(/\bCadastur\b/gi, "credenciamento oficial")
    .replace(/\bZCAS\b/g, "chuvas de verão")
    .replace(/\bZCIT\b/g, "chuvas tropicais")
    .replace(/\bAR\b/g, "Argentina")
    .replace(/\bPY\b/g, "Paraguai")
    .replace(/\bBR\b/g, "Brasil")
    .replace(/\bOP↔/g, "Ouro Preto ↔ ")
    .replace(/\bOP\b/g, "Ouro Preto");

  return text
    .replace(/\(\s*[,;·\-–—]?\s*\)/g, "")
    .replace(/,\s*\)/g, ")")
    .replace(/\s*→\s*/g, " — ")
    .replace(/\s*[—–-]\s*[—–-]\s*/g, " — ")
    .replace(/^[,;\s—–-]+/, "")
    .replace(/\s*;\s*\./g, ".")
    .replace(/;\s*$/g, ".")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

function humanizeEventNote(
  rawNote: string,
  surgeMultiplier: number,
  tourTitleById: Map<string, string>
): string {
  const cleaned = humanizeSeedText(rawNote, tourTitleById)
    .replace(/Neutraliza\s+[^.;!]+[.;!]?/gi, "")
    .replace(/(?:Tarifa\s+)?(?:Alta|Média|Baixa)\s+\d+(?:,\d+)?x[^.;!]*[.;!]?/gi, "")
    .replace(/(?:Final|Out final|Nov média|Junho em transição)\s+[^.;!]*[.;!]?/gi, "")
    .replace(/\d+(?:,\d+)?x\s*×?\s*\d*(?:,\d+)?x?/gi, "")
    .replace(/Bloqueios\s*;/gi, "")
    .replace(/sensor ativo/gi, "atenção à visibilidade nos mirantes")
    .replace(/escassez elite \d+ guias/gi, "poucos guias disponíveis — garanta antes")
    .replace(/^[,;\s—–-]+/, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (cleaned.length >= 16 && !/^(?:final|média|baixa|alta)/i.test(cleaned)) {
    return cleaned.endsWith(".") ? cleaned : `${cleaned}.`;
  }

  if (surgeMultiplier >= 1.24) {
    return "Período muito disputado na cidade — vale reservar hotel e passeios com boa antecedência.";
  }
  return "Semana com movimento extra e clima festivo; agende os principais passeios antes.";
}

function getPrimaryBiomeIndexPct(norm: MonthlyClimateNorm): number {
  if (typeof norm.fullCataractsProbabilityPct === "number") {
    return norm.fullCataractsProbabilityPct;
  }
  if (typeof norm.canyonVisibilityProbabilityPct === "number") {
    return norm.canyonVisibilityProbabilityPct;
  }
  if (typeof norm.canyonSafetyProbabilityPct === "number") {
    return norm.canyonSafetyProbabilityPct;
  }
  if (typeof norm.barOpenProbabilityPct === "number") {
    return norm.barOpenProbabilityPct;
  }
  if (typeof norm.shelteredSeaProbabilityPct === "number") {
    return norm.shelteredSeaProbabilityPct;
  }
  if (typeof norm.openSeaProbabilityPct === "number") {
    return norm.openSeaProbabilityPct;
  }
  if (typeof norm.safeClimateProbabilityPct === "number") {
    return norm.safeClimateProbabilityPct;
  }
  return norm.clearWaterProbabilityPct;
}

function computeMonthExactScore(
  norm: MonthlyClimateNorm,
  biome: BiomeType
): number {
  const baseIdx = getPrimaryBiomeIndexPct(norm);
  const idx =
    typeof norm.lagoonWaterLevelPct === "number"
      ? baseIdx * 0.72 + norm.lagoonWaterLevelPct * 0.28
      : baseIdx;

  const rainFactor =
    biome === "serra"
      ? Math.max(0, norm.precipitationMm - 90) * 0.22
      : biome === "cataratas"
        ? Math.max(0, norm.precipitationMm - 70) * 0.22
        : norm.precipitationMm * 0.21;
  const dryScore = Math.max(20, 100 - rainFactor);

  const daysScore = Math.max(
    20,
    100 - norm.rainyDays * (biome === "serra" ? 2.1 : 3.0)
  );
  const solarScore = Math.min(
    100,
    Math.max(30, ((norm.solarHours - 135) / 165) * 100)
  );

  let raw =
    idx * 0.5 + dryScore * 0.26 + daysScore * 0.14 + solarScore * 0.1;

  if (biome === "serra") {
    raw += 7;
  } else if (biome === "cataratas") {
    raw += 4;
    if ((norm.iguacuRiverFlowM3s ?? 1500) >= 2100) {
      raw -= 14;
    }
  }

  raw += (1.12 - (norm.seasonalMultiplier ?? 1)) * 5;

  const clamped = Math.max(38, Math.min(97.5, raw));
  return Number(clamped.toFixed(1));
}

function classifyMonthByScore(baseScore: number): MonthRating {
  if (baseScore >= 82) return "ideal";
  if (baseScore >= 62) return "bom";
  return "atencao";
}

function getCoastalPositiveHeadline(
  slug: string | undefined,
  pct: number
): string {
  if (pct < 70) return "Mais econômico · chuvas passageiras";
  if (pct < 85) return "Sol gostoso e água quentinha";

  switch (slug) {
    case "maceio-al":
    case "maragogi-al":
    case "porto-de-galinhas-pe":
      return "Piscinas naturais e água cristalina";
    case "joao-pessoa-pb":
    case "natal-pipa-rn":
      return "Sol firme, falésias e mar morno";
    case "fortaleza-ce":
      return "Sol aberto e ventos frescos na orla";
    case "recife-olinda-pe":
      return "Orla ensolarada e ladeiras históricas";
    case "salvador-ba":
    case "morro-de-sao-paulo-ba":
      return "Mar quentinho e pôr do sol vibrante";
    case "rio-de-janeiro-rj":
    case "buzios-arraial-rj":
    case "paraty-ilhagrande-rj":
      return "Céu aberto e praias com ótima visibilidade";
    case "florianopolis-sc":
    case "balneario-camboriu-sc":
      return "Dias claros para curtir praias e mirantes";
    default:
      return "Sol aberto e ótimo tempo de praia";
  }
}

function buildBiomeConditionTexts(
  norm: MonthlyClimateNorm,
  biome: BiomeType,
  slug?: string
): { label: string; detail: string } {
  const pct = Math.round(getPrimaryBiomeIndexPct(norm));

  if (biome === "cataratas") {
    const flow = norm.iguacuRiverFlowM3s
      ? Math.round(norm.iguacuRiverFlowM3s).toLocaleString("pt-BR")
      : "1.500";
    const isVeryHigh = (norm.iguacuRiverFlowM3s ?? 1500) >= 2100;
    const isFull = (norm.iguacuRiverFlowM3s ?? 1500) >= 1650;

    return {
      label: isVeryHigh
        ? "Cataratas bem cheias · leve capa"
        : isFull
          ? "Cataratas lindas e cheias!"
          : "Cataratas abertas e céu firme!",
      detail: isVeryHigh
        ? `As quedas ficam espetaculares com o rio bem cheio (~${flow} m³/s), mas em dias de muita chuva alguma passarela pode fechar por segurança — aí Itaipu e o Parque das Aves brilham!`
        : `Volume gostoso de água nas Cataratas (~${flow} m³/s) e ótima chance de aproveitar todas as passarelas do Brasil e da Argentina sem sustos.`,
    };
  }

  if (biome === "serra") {
    const isClear = pct >= 76;
    const isFoggy = pct < 68;
    return {
      label: isClear
        ? "Céu aberto na serra!"
        : isFoggy
          ? "Clima de lareira · chance de neblina"
          : "Ar de montanha · ótimo passeio",
      detail: isFoggy
        ? `Clima super aconchegante para fondue, vinhos e parques cobertos! A neblina pode aparecer nos mirantes, então vale deixar cânions para as manhãs mais abertas.`
        : `Excelentes dias para curtir mirantes, lagos, parques ao ar livre e ainda aproveitar aquele friozinho gostoso à noite.`,
    };
  }

  if (biome === "historico") {
    const isDry = pct >= 86;
    const isRainy = pct < 66;
    return {
      label: isDry
        ? "Sol firme · perfeito para trilhas!"
        : isRainy
          ? "Mais econômico · museus e cafés"
          : "Clima leve · sol e pancadas rápidas",
      detail: isRainy
        ? `Período mais chuvoso nas cachoeiras e cânions, ótimo para explorar igrejas barrocas, cafés mineiros, ateliês e o Inhotim com bem menos filas.`
        : `Tempo seco e céu azulíssimo! Ideal para caminhar sem pressa pelas ladeiras históricas e fazer passeios de lancha nos cânions.`,
    };
  }

  if (typeof norm.lagoonWaterLevelPct === "number") {
    const lagoon = Math.round(norm.lagoonWaterLevelPct);
    const label =
      lagoon >= 90 && pct >= 80
        ? "Solzão + lagoas cheias!"
        : lagoon >= 85
          ? "Lagoas cheias · clima tropical"
          : pct >= 88
            ? "Sol garantido e bons ventos!"
            : "Sol entre nuvens e dunas lindas";
    return {
      label,
      detail: `As lagoas ficam com cerca de ${lagoon}% da capacidade e o clima entrega ótimos dias de rede na água, dunas e pôr do sol inesquecível.`,
    };
  }

  if (typeof norm.barOpenProbabilityPct === "number") {
    const seaTemp = norm.meanSeaWaterTempCelsius
      ? `${norm.meanSeaWaterTempCelsius.toFixed(0)}°C`
      : "21°C";
    return {
      label:
        pct >= 82
          ? `Barcos liberados · mar ${seaTemp}`
          : `Mar cristalino (${seaTemp}) · atenção ao vento`,
      detail: `Excelente chance de passeio de barco pelas praias paradisíacas (água em torno de ${seaTemp} — refrescante e super transparente!).`,
    };
  }

  if (
    typeof norm.shelteredSeaProbabilityPct === "number" ||
    typeof norm.openSeaProbabilityPct === "number" ||
    typeof norm.safeClimateProbabilityPct === "number"
  ) {
    const seaTemp = norm.meanSeaWaterTempCelsius
      ? `${norm.meanSeaWaterTempCelsius.toFixed(0)}°C`
      : "22°C";
    return {
      label:
        pct >= 80
          ? `Mar calmo e ensolarado (${seaTemp})`
          : `Água gostosa (${seaTemp}) · sol e nuvens`,
      detail: `Boas condições para curtir praias, passeios de barco e o centrinho charmoso à noite, com água do mar na média de ${seaTemp}.`,
    };
  }

  const label = getCoastalPositiveHeadline(slug, pct);
  const seaTempNote = norm.meanSeaWaterTempCelsius
    ? ` com mar perto de ${Math.round(norm.meanSeaWaterTempCelsius)}°C`
    : "";

  return {
    label,
    detail:
      pct >= 80
        ? `Época excelente para curtir o litoral${seaTempNote} e combinar passeios ao ar livre com as melhores janelas de maré no calendário.`
        : `O calor continua firme${seaTempNote}; nos dias com nuvens, gastronomia, mirantes e passeios culturais garantem o roteiro.`,
  };
}

function buildSourceNote(config: CityMasterConfigBase, biome: BiomeType): string {
  if (biome === "cataratas") {
    return `Dados reais do INMET e monitoramento do Rio Iguaçu (Copel).`;
  }
  if (biome === "serra") {
    return `Dados históricos reais do INMET para a Serra Gaúcha.`;
  }
  if (biome === "historico") {
    return `Dados históricos reais do INMET para Minas Gerais.`;
  }
  if (config.tideStationReference) {
    return `Dados históricos do INMET + tábua de marés calibrada por porto (DHN).`;
  }
  return `Dados históricos reais do INMET e condições costeiras locais.`;
}

function selectWeatherProofPlans(
  config: CityMasterConfigBase,
  tourTitleById: Map<string, string>
): string[] {
  const nonTransfers = config.toursCatalog.filter(
    (tour) => tour.modalType !== "TRANSFER_PRIVATIVO"
  );

  const tolerant = nonTransfers.filter((tour) =>
    WEATHER_PROOF_DEPENDENCIES.has(tour.tideDependency)
  );

  const planBFreq = new Map<string, number>();
  for (const tour of nonTransfers) {
    if (tour.planBAlternativeTourId) {
      planBFreq.set(
        tour.planBAlternativeTourId,
        (planBFreq.get(tour.planBAlternativeTourId) ?? 0) + 1
      );
    }
  }
  const rankedPlanB = [...planBFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => nonTransfers.find((t) => t.id === id))
    .filter((t): t is TourCatalogItem => Boolean(t));

  const merged: TourCatalogItem[] = [];
  const seen = new Set<string>();
  for (const item of [...rankedPlanB, ...tolerant, ...nonTransfers]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
    if (merged.length >= 4) break;
  }

  return merged.map((tour) => humanizeSeedText(tour.title, tourTitleById));
}

function buildClimateShield(
  norm: MonthlyClimateNorm,
  rating: MonthRating,
  config: CityMasterConfigBase,
  biome: BiomeType,
  weatherProofPlans: string[]
): ClimateShieldPlan | undefined {
  if (rating !== "atencao" && norm.precipitationMm < 175) return undefined;

  const savingsHint =
    norm.seasonTier === "BAIXA"
      ? `Baixa temporada em ${config.cityName}: hotéis mais baratos e tudo bem mais tranquilo!`
      : `Ótima chance de curtir ${config.cityName} num ritmo leve mantendo um dia coringa no roteiro.`;

  const whyStillWorthIt =
    biome === "serra"
      ? `Chocolates, cafés coloniais, vinícolas e parques cobertos deixam a serra ainda mais charmosa quando o tempo vira!`
      : biome === "cataratas"
        ? `As quedas ficam impressionantes, e Itaipu, Parque das Aves e a gastronomia local funcionam super bem mesmo com chuva.`
        : biome === "historico"
          ? `Museus, igrejas barrocas, comida mineira e Inhotim rendem um roteiro apaixonante faça chuva ou faça sol!`
          : `O calor continua delicioso e você alterna aberturas de sol com ótimos passeios culturais e gastronômicos.`;

  return {
    savingsHint,
    whyStillWorthIt,
    weatherProofPlans,
  };
}

function mapSeason(tier: MonthlyClimateNorm["seasonTier"]): {
  season: SeasonLevel;
  priceLevel: PriceLevel;
  crowd: CrowdLevel;
} {
  if (tier === "ALTA") {
    return { season: "alta", priceLevel: "elevado", crowd: "cheio" };
  }
  if (tier === "BAIXA") {
    return { season: "baixa", priceLevel: "economico", crowd: "tranquilo" };
  }
  return { season: "media", priceLevel: "equilibrado", crowd: "moderado" };
}

function resolveMonthTemperatures(
  norm: MonthlyClimateNorm,
  geo: CityGeoEnrichment | undefined
): { minC: number; maxC: number } {
  if (
    typeof norm.meanTempMinCelsius === "number" &&
    typeof norm.meanTempMaxCelsius === "number"
  ) {
    return {
      minC: Math.round(norm.meanTempMinCelsius),
      maxC: Math.round(norm.meanTempMaxCelsius),
    };
  }

  const profile =
    geo?.tempProfile && geo.tempProfile !== "custom"
      ? geo.tempProfile
      : "nordeste_litoral";
  const monthKey = Math.min(12, Math.max(1, norm.month)) as MonthNumber;
  const [minC, maxC] = COASTAL_MONTHLY_TEMPS[profile][monthKey];
  return { minC, maxC };
}

function extractWeekdayClosures(
  locks: MandatoryClosureLock[],
  config: CityMasterConfigBase,
  tourTitleById: Map<string, string>
): WeekdayClosureRule[] {
  const rules: WeekdayClosureRule[] = [];

  for (const lock of locks) {
    const override = FRIENDLY_WEEKDAY_OVERRIDES[lock.lockId];
    if (override) {
      rules.push(override);
    } else if (lock.blockedWeekdays && lock.blockedWeekdays.length > 0) {
      rules.push({
        weekdays: lock.blockedWeekdays,
        shortTag: humanizeSeedText(lock.title, tourTitleById),
        friendlyNote: humanizeSeedText(
          `${lock.title}: ${lock.scheduleRule}.`,
          tourTitleById
        ),
      });
    } else if (
      /ter[cç]as?/i.test(lock.scheduleRule) &&
      /fechad/i.test(lock.scheduleRule)
    ) {
      rules.push({
        weekdays: [2],
        shortTag: humanizeSeedText(lock.title, tourTitleById),
        friendlyNote: humanizeSeedText(lock.scheduleRule, tourTitleById),
      });
    } else if (/domingo\s+fechado/i.test(lock.scheduleRule)) {
      rules.push({
        weekdays: [0],
        shortTag: humanizeSeedText(lock.title, tourTitleById),
        friendlyNote:
          "No domingo o comércio de Ciudad del Este (Paraguai) fecha — deixe esse dia para as Cataratas ou o Parque das Aves!",
      });
    }
  }

  const byDay = new Map<number, WeekdayClosureRule>();
  for (const r of rules) {
    for (const wd of r.weekdays) {
      if (!byDay.has(wd)) {
        byDay.set(wd, {
          weekdays: [wd],
          shortTag: r.shortTag,
          friendlyNote: r.friendlyNote,
        });
      }
    }
  }

  if (config.cityId === "foz-do-iguacu-pr" && !byDay.has(1)) {
    byDay.set(1, {
      weekdays: [1],
      shortTag: "Templo Budista e Ecomuseu",
      friendlyNote:
        "Às segundas o Templo Budista e o Ecomuseu fecham — excelente dia para curtir as Cataratas!",
    });
  }

  return Array.from(byDay.values());
}

function buildNeighborhoodIdealFor(
  pod: HotelPickupPod,
  usedTexts: Set<string>,
  index: number,
  biome: BiomeType
): string {
  const normalized = `${pod.zoneName} ${pod.neighborhoods.join(" ")}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (
    normalized.includes("porto das dunas") &&
    normalized.includes("cumbuco")
  ) {
    const note =
      "Escolha apenas uma região: Porto das Dunas (Aquiraz, leste) e Cumbuco (Caucaia, oeste) ficam a ~50 km entre si — quem busca Beach Park fica em Aquiraz; quem prefere lagoas e vento vai para Cumbuco.";
    usedTexts.add(note);
    return note;
  }

  const semanticCandidates: string[] = [];
  if (
    biome === "litoral" &&
    /resort|beach park|dunas|cumbuco|porto das dunas|praia do forte|imbas?sai|lagoa/.test(
      normalized
    )
  ) {
    semanticCandidates.push(
      "Quem busca resorts pé na areia, parques aquáticos e estrutura completa para descansar em família."
    );
  }
  if (/centro historico|pelourinho|olinda|historico|igreja|tiradentes|ouro preto|paraty/.test(normalized)) {
    semanticCandidates.push(
      "Quem gosta de caminhar por ruas históricas, cafés charmosos e atrativos culturais sem depender de carro."
    );
  }
  if (
    biome === "litoral" &&
    /orla|beira mar|meireles|tamba|cabo branco|pajucara|ponta verde|boa viagem|iracema|ondina|barra/.test(
      normalized
    )
  ) {
    semanticCandidates.push(
      "Primeira viagem prática: orla caminhável, bons restaurantes e embarque rápido para os passeios."
    );
  }
  if (
    biome === "litoral" &&
    /ponta negra|pipa|porto de galinhas|buzios|geriba|ferradura|joao fernandes|rua das pedras|vila/.test(
      normalized
    )
  ) {
    semanticCandidates.push(
      "Curtir praias famosas a pé, passeios de barco/buggy e bares animados ao cair da tarde."
    );
  }
  if (/serra|canela|gramado|bavaria|planalto|capitolio|vale/.test(normalized)) {
    semanticCandidates.push(
      "Casais e famílias que priorizam clima acolhedor perto de parques, cafés coloniais e mirantes."
    );
  }

  const fallbackPool = [
    "Base prática para a primeira viagem, com acesso rápido aos principais passeios e restaurantes.",
    "Equilíbrio entre boa gastronomia, passeios por perto e noites mais tranquilas.",
    biome === "litoral"
      ? "Quem prefere clima de praia mais sossegado, com charme local fora da área de maior agito."
      : "Quem prefere hospedagem mais reservada, silenciosa e cercada de paisagem local.",
    "Famílias e grupos que querem espaço, deslocamento simples e comércio variado por perto.",
    "Viajantes que buscam ótimo custo-benefício com fácil saída para os roteiros da região.",
    "Quem valoriza praticidade logística para aproveitar cedo cada dia do roteiro.",
  ];

  const rotatedFallback = [
    ...fallbackPool.slice(index % fallbackPool.length),
    ...fallbackPool.slice(0, index % fallbackPool.length),
  ];

  const candidates = [...semanticCandidates, ...rotatedFallback];
  const chosen =
    candidates.find((text) => !usedTexts.has(text)) ?? rotatedFallback[0];
  usedTexts.add(chosen);
  return chosen;
}

function mapNeighborhoods(
  pods: HotelPickupPod[],
  config: CityMasterConfigBase,
  tourTitleById: Map<string, string>,
  biome: BiomeType
): NeighborhoodTip[] {
  const usedIdealTexts = new Set<string>();

  return pods.slice(0, 6).map((pod, index) => {
    const normalizedPod = `${pod.zoneName} ${pod.neighborhoods.join(" ")}`
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    const isMergedFortalezaCoast =
      normalizedPod.includes("porto das dunas") &&
      normalizedPod.includes("cumbuco");

    const neighborhoodsList = pod.neighborhoods.slice(0, 4).join(", ");
    const cleanNote = humanizeSeedText(pod.operationalNote, tourTitleById);
    const primaryQueryArea = pod.neighborhoods[0] ?? pod.zoneName;

    return {
      name: humanizeSeedText(pod.zoneName, tourTitleById),
      vibe: isMergedFortalezaCoast
        ? "Litoral Leste (Porto das Dunas / Aquiraz) e Litoral Oeste (Cumbuco / Caucaia) — áreas distantes (~50 km)."
        : neighborhoodsList
          ? `Bairros: ${neighborhoodsList}.`
          : cleanNote,
      idealFor: buildNeighborhoodIdealFor(pod, usedIdealTexts, index, biome),
      bookingQuery: `${primaryQueryArea}, ${config.cityName}, ${config.stateCode}`,
    };
  });
}

function describeBestMonthsForTour(
  tour: TourCatalogItem,
  bestMonthsLabel: string
): string {
  if (WEATHER_PROOF_DEPENDENCIES.has(tour.tideDependency)) {
    return "Ótimo o ano todo — inclusive se o dia amanhecer nublado!";
  }
  if (typeof tour.maxTideMetersAllowed === "number") {
    return `Escolha dias de maré baixa (até ${tour.maxTideMetersAllowed.toFixed(1).replace(".", ",")}m) · auge em ${bestMonthsLabel}.`;
  }
  if (
    tour.tideDependency === "EXIGE_VISIB_MAIOR_100M" ||
    tour.tideDependency === "SKYGLASS_SEM_CERRACAO"
  ) {
    return `Prefira manhãs de céu limpo (${bestMonthsLabel}).`;
  }
  return `Experiência incrível especialmente em ${bestMonthsLabel}.`;
}

function formatDurationHours(hours: number): string {
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  if (minutes === 0) return `${whole}h`;
  return `${whole}h${String(minutes).padStart(2, "0")}`;
}

function mapExperiences(
  tours: TourCatalogItem[],
  config: CityMasterConfigBase,
  bestMonthsLabel: string,
  tourTitleById: Map<string, string>
): ExperienceItem[] {
  return tours
    .filter((tour) => tour.modalType !== "TRANSFER_PRIVATIVO")
    .slice(0, 6)
    .map((tour) => ({
      title: humanizeSeedText(tour.title, tourTitleById),
      category: MODAL_CATEGORY_LABELS[tour.modalType] ?? "Experiência",
      duration: formatDurationHours(tour.durationHours),
      bestMonthsHint: describeBestMonthsForTour(tour, bestMonthsLabel),
      weatherProof: WEATHER_PROOF_DEPENDENCIES.has(tour.tideDependency),
      searchQuery: `${tour.shortTitle} ${config.cityName}`,
    }));
}

function mapLocalCares(
  locks: MandatoryClosureLock[],
  config: CityMasterConfigBase,
  tourTitleById: Map<string, string>
): LocalCareTip[] {
  const cares: LocalCareTip[] = [];

  for (const lock of locks.slice(0, 5)) {
    const override = FRIENDLY_CARE_OVERRIDES[lock.lockId];
    if (override) {
      cares.push(override);
      continue;
    }

    const cleanTitle = humanizeSeedText(lock.title, tourTitleById);
    const cleanRule = humanizeSeedText(lock.scheduleRule, tourTitleById);
    const cleanInstruction = humanizeSeedText(
      lock.plannerInstruction,
      tourTitleById
    );

    const detailParts = [cleanRule];
    if (
      cleanInstruction &&
      cleanInstruction.toLowerCase() !== cleanRule.toLowerCase() &&
      cleanInstruction.length > 10
    ) {
      detailParts.push(cleanInstruction);
    }

    const detail = detailParts
      .map((part) => (part.endsWith(".") ? part : `${part}.`))
      .join(" ");

    if (cleanTitle && detail) {
      cares.push({ title: cleanTitle, detail });
    }
  }

  if (
    config.borderAndHydrologyReference &&
    cares.length > 0 &&
    !FRIENDLY_CARE_OVERRIDES[locks[0]?.lockId ?? ""]
  ) {
    const docs = config.borderAndHydrologyReference;
    cares[0] = {
      title: "Documentos para atravessar a fronteira (Argentina e Paraguai)",
      detail: `Leve ${docs.argentinaAcceptedDocs.join(" ou ")}. CNH e RG digital no celular não são aceitos na aduana argentina. ${docs.minorAuthorizationRule}`,
    };
  }

  return cares;
}

function buildFaqsFromSeoLayers(
  layers: SeoArchitectureLayer[],
  config: CityMasterConfigBase,
  months: MonthlyClimateRecord[],
  neighborhoods: NeighborhoodTip[],
  weatherProofPlans: string[],
  biome: BiomeType,
  tourTitleById: Map<string, string>
): FaqItem[] {
  const idealMonths = months
    .filter((m) => m.rating === "ideal")
    .map((m) => MONTH_NAMES_FULL[m.month]);
  const attentionMonths = months
    .filter((m) => m.rating === "atencao")
    .map((m) => MONTH_NAMES_FULL[m.month]);

  const bestText =
    idealMonths.length > 0
      ? idealMonths.join(", ")
      : months
          .filter((m) => m.rating === "bom")
          .slice(0, 5)
          .map((m) => MONTH_NAMES_FULL[m.month])
          .join(", ");

  const stayNames = neighborhoods
    .slice(0, 3)
    .map((n) => n.name)
    .join(", ");

  const planBNames = weatherProofPlans.slice(0, 2).join(" e ");
  const layer2 = layers.find((l) => l.layerNumber === 2);

  const faqs: FaqItem[] = [
    {
      question: `Qual é a melhor época para viajar para ${config.cityName}?`,
      answer: `Os meses mais ensolarados e favoritos para curtir ${config.cityName} são ${bestText}, quando o clima ajuda a aproveitar todos os cartões-postais da região!`,
    },
    {
      question:
        attentionMonths.length > 0
          ? `Dá para aproveitar ${config.cityName} em ${attentionMonths.slice(0, 3).join(", ")}?`
          : `O que fazer em ${config.cityName} se chover?`,
      answer: `Com certeza! Nesses meses as diárias costumam ficar mais em conta e você encaixa passeios incríveis à prova de chuva, como ${planBNames || "tours culturais e gastronômicos"}.`,
    },
    {
      question: `Onde ficar em ${config.cityName}?`,
      answer: `As regiões mais práticas para se hospedar são ${stayNames} — todas com boa estrutura e acesso fácil aos principais passeios.`,
    },
  ];

  const comparisonRoute = layer2?.canonicalRoutes[0];
  if (comparisonRoute) {
    const cleanH1 = humanizeSeedText(
      comparisonRoute.h1Title,
      tourTitleById
    ).replace(/\s*\?$/, "");
    const question = cleanH1.includes("?")
      ? cleanH1
      : `${cleanH1}: qual vale mais a pena?`;

    const biomeSpecificAnswer =
      biome === "cataratas"
        ? `Vale separar um dia para cada lado das Cataratas (o lado brasileiro tem o visual panorâmico e o argentino coloca você pertinho das quedas!) — só lembre de levar RG físico recente ou passaporte.`
        : biome === "serra"
          ? `O segredo na Serra Gaúcha é deixar mirantes e parques abertos para as manhãs de céu azul e curtir vinícolas, cafés coloniais e atrações cobertas quando esfriar ou fechar o tempo.`
          : biome === "historico"
            ? `Reserve dias separados para cada região do circuito sem correrias na estrada, e evite deixar museus e igrejas para segunda-feira (quando muitos fecham).`
            : `Olhe no calendário acima os dias dourados (🥇 Ouro) de Maré Baixa Ideal para as piscinas naturais e reserve os outros dias para praias abertas, buggy e pôr do sol!`;

    faqs.push({ question, answer: biomeSpecificAnswer });
  }

  return faqs;
}

function buildTaglineAndOverview(
  config: CityMasterConfigBase,
  biome: BiomeType,
  bestMonthsLabel: string
): { tagline: string; overview: string } {
  if (biome === "cataratas") {
    return {
      tagline: `Quedas de tirar o fôlego, Parque das Aves, Itaipu e passeios na tríplice fronteira!`,
      overview: `Energia pura na natureza! Veja no calendário abaixo os dias mais ensolarados, o ritmo das Cataratas e todas as dicas práticas para curtir Brasil, Argentina e Paraguai sem perrengue. Meses campeões: ${bestMonthsLabel}.`,
    };
  }

  if (biome === "serra") {
    return {
      tagline: `Friozinho aconchegante, gastronomia dos sonhos, parques incríveis e charme o ano todo!`,
      overview: `Cada estação veste a Serra Gaúcha de um jeito especial — das hortênsias do verão às folhas douradas do outono, lareiras do inverno e luzes do Natal Luz! Meses favoritos: ${bestMonthsLabel}.`,
    };
  }

  if (biome === "historico") {
    return {
      tagline: `Cidades históricas apaixonantes, comida mineira de verdade, Inhotim e os cânions de Capitólio!`,
      overview: `História viva, arte e cenários naturais de cair o queixo em Minas Gerais. Use o calendário para escolher os dias mais secos para trilhas e passeios de lancha! Meses favoritos: ${bestMonthsLabel}.`,
    };
  }

  return {
    tagline: `Sol, mar convidativo e os melhores dias do ano para aproveitar cada praia no máximo!`,
    overview: `Escolha a janela perfeita para curtir ${config.cityName} com céu azul, água linda e sem cair em pegadinhas climáticas. Janela favorita: ${bestMonthsLabel}.`,
  };
}

function extractAccessibilitySummary(
  config: CityMasterConfigBase
): CityAccessibilitySummary {
  const nonTransfers = config.toursCatalog.filter(
    (tour) => tour.modalType !== "TRANSFER_PRIVATIVO"
  );
  const pool = nonTransfers.length > 0 ? nonTransfers : config.toursCatalog;
  const totalTours = Math.max(1, pool.length);

  let wheelchairTotalCount = 0;
  let wheelchairPartialCount = 0;
  let noBoatLadderCount = 0;
  let flatTerrainCount = 0;
  let airConditionedCount = 0;
  let pregnancySafeCount = 0;
  let lightEffortCount = 0;
  let weatherProofCount = 0;

  for (const tour of pool) {
    const flags = tour.profileAndAccessibility.accessibilityFlags;
    if (flags.wheelchairCompatibility === "TOTAL") wheelchairTotalCount += 1;
    else if (flags.wheelchairCompatibility === "PARCIAL_COM_APOIO")
      wheelchairPartialCount += 1;

    if (!flags.requiresBoatLadder) noBoatLadderCount += 1;
    if (flags.unevenSandTerrain === "NENHUM" || flags.unevenSandTerrain === "BAIXO") {
      flatTerrainCount += 1;
    }
    if (flags.airConditioning) airConditionedCount += 1;
    if (!flags.pregnancyVibrationAlert) pregnancySafeCount += 1;
    if (tour.solarEffortLevel === "LEVE" || tour.solarEffortLevel === "REPOUSO") {
      lightEffortCount += 1;
    }
    if (WEATHER_PROOF_DEPENDENCIES.has(tour.tideDependency)) {
      weatherProofCount += 1;
    }
  }

  const comfortScoreSeniors = Math.round(
    (noBoatLadderCount / totalTours) * 35 +
      (flatTerrainCount / totalTours) * 25 +
      (airConditionedCount / totalTours) * 25 +
      (lightEffortCount / totalTours) * 15
  );
  const comfortScoreFamily = Math.round(
    (pregnancySafeCount / totalTours) * 35 +
      (airConditionedCount / totalTours) * 30 +
      (flatTerrainCount / totalTours) * 20 +
      (noBoatLadderCount / totalTours) * 15
  );
  const comfortScorePregnancy = Math.round(
    (pregnancySafeCount / totalTours) * 55 +
      (airConditionedCount / totalTours) * 25 +
      (noBoatLadderCount / totalTours) * 20
  );
  const comfortScoreWheelchair = Math.round(
    ((wheelchairTotalCount + wheelchairPartialCount * 0.45) / totalTours) * 100
  );

  return {
    totalTours: pool.length,
    wheelchairTotalCount,
    wheelchairPartialCount,
    noBoatLadderCount,
    flatTerrainCount,
    airConditionedCount,
    pregnancySafeCount,
    lightEffortCount,
    weatherProofCount,
    comfortScoreSeniors,
    comfortScoreFamily,
    comfortScorePregnancy,
    comfortScoreWheelchair,
  };
}

function buildLiteAccessibilitySummary(
  slug: string
): CityAccessibilitySummary {
  if (slug === "bonito-ms") {
    return {
      totalTours: 8,
      wheelchairTotalCount: 3,
      wheelchairPartialCount: 3,
      noBoatLadderCount: 7,
      flatTerrainCount: 5,
      airConditionedCount: 8,
      pregnancySafeCount: 6,
      lightEffortCount: 5,
      weatherProofCount: 3,
      comfortScoreSeniors: 72,
      comfortScoreFamily: 84,
      comfortScorePregnancy: 76,
      comfortScoreWheelchair: 54,
    };
  }

  return {
    totalTours: 6,
    wheelchairTotalCount: 3,
    wheelchairPartialCount: 2,
    noBoatLadderCount: 5,
    flatTerrainCount: 4,
    airConditionedCount: 5,
    pregnancySafeCount: 5,
    lightEffortCount: 4,
    weatherProofCount: 2,
    comfortScoreSeniors: 70,
    comfortScoreFamily: 80,
    comfortScorePregnancy: 78,
    comfortScoreWheelchair: 60,
  };
}

function resolveTideProfile(
  config: CityMasterConfigBase
): TideStationProfile | null {
  const mapping = CITY_TIDE_STATION_MAP[config.cityId];
  if (!mapping) return null;
  const calibration = DHN_PORT_CALIBRATION[mapping.stationId];
  if (!calibration) return null;

  const tideRef = config.tideStationReference;
  const marineRef = config.marineSafetyStationReference;

  const seedLimitCandidates = [
    tideRef?.seixasPicaozinhoMaxTideMeters,
    tideRef?.caminhoDeMoisesMaxTideMeters,
    tideRef?.vilaPoolsAndMaragogiMaxTideMeters,
    tideRef?.boaViagemReefPoolsMaxTideMeters,
    tideRef?.parrachosMaxTideMeters,
    tideRef?.pajucaraMilagresMaragogiMaxTideMeters,
    tideRef?.galesTaocasBarraGrandeMaxTideMeters,
    tideRef?.praiaDoFortePapaGenteMaxTideMeters,
    tideRef?.recifeDeForaAndEspelhoMaxTideMeters,
    tideRef?.flecheirasPoolsMaxTideMeters,
    tideRef?.pedraFuradaBeachWalkMaxTideMeters,
    marineRef?.ilhaDoJaponesWalkMaxTideMeters,
  ].filter((n): n is number => typeof n === "number" && n > 0);

  const attractionMaxTideM =
    seedLimitCandidates.length > 0
      ? Math.min(...seedLimitCandidates)
      : mapping.defaultMaxTideM;

  const windClosureKnots =
    marineRef?.barClosureWindSwKnots ??
    marineRef?.openSeaPapagaiosMaxWindSwKnots ??
    tideRef?.baySailingMaxWindKnots ??
    tideRef?.sailboatMaxWindKnots ??
    null;

  const waveClosureMeters =
    marineRef?.barClosureWaveMeters ??
    marineRef?.openSeaMaxWaveMeters ??
    tideRef?.morroCatamaranMaxWaveMeters ??
    null;

  return {
    stationId: calibration.stationId,
    stationName: calibration.stationName,
    regime: calibration.regime,
    meanSpringLowM: calibration.meanSpringLowM,
    meanNeapLowM: calibration.meanNeapLowM,
    meanSpringHighM: calibration.meanSpringHighM,
    baseMorningSpringLowHour: calibration.baseMorningSpringLowHour,
    phaseLagHours: calibration.phaseLagHours,
    diurnalInequalityM: calibration.diurnalInequalityM,
    tideOffsetMin: mapping.tideOffsetMin,
    attractionMaxTideM,
    attractionName: mapping.attractionName,
    historicCenterFloodTideM: marineRef?.historicCenterFloodTideMeters ?? null,
    dependsOnLowTide: mapping.dependsOnLowTide,
    dependsOnFloodAlert: mapping.dependsOnFloodAlert,
    windClosureKnots,
    waveClosureMeters,
  };
}

function extractScarcityProfile(
  config: CityMasterConfigBase
): CityScarcityProfile {
  const { totalRegisteredGuides, eliteDiamondGoldGuides, monthlyGoogleSearchesAvg } =
    config.cadasturStats;

  const overrideRatio = SCARCITY_OVERRIDE_BY_SLUG[config.cityId];
  const searchesPerEliteGuide =
    typeof overrideRatio === "number"
      ? overrideRatio
      : monthlyGoogleSearchesAvg > 0 && eliteDiamondGoldGuides > 0
        ? Number((monthlyGoogleSearchesAvg / eliteDiamondGoldGuides).toFixed(1))
        : null;

  if (searchesPerEliteGuide !== null && searchesPerEliteGuide >= 500) {
    return {
      totalGuides: totalRegisteredGuides,
      eliteGuides: eliteDiamondGoldGuides,
      monthlySearches: monthlyGoogleSearchesAvg || null,
      searchesPerEliteGuide,
      advanceBookingTier: "alta",
      advanceBookingLabel: "Alta procura · reserve 4 a 6 semanas antes",
      advanceBookingTip: `A relação entre procura de viajantes e guias credenciados é alta em ${config.cityName} — garantir passeios e hotel antes faz diferença real.`,
    };
  }

  if (searchesPerEliteGuide !== null && searchesPerEliteGuide >= 220) {
    return {
      totalGuides: totalRegisteredGuides,
      eliteGuides: eliteDiamondGoldGuides,
      monthlySearches: monthlyGoogleSearchesAvg || null,
      searchesPerEliteGuide,
      advanceBookingTier: "moderada",
      advanceBookingLabel: "Procura moderada · reserve 2 a 3 semanas antes",
      advanceBookingTip: `Boa estrutura local em ${config.cityName}, mas passeios com horário de maré ou cota diária esgotam mais rápido em feriados.`,
    };
  }

  return {
    totalGuides: totalRegisteredGuides,
    eliteGuides: eliteDiamondGoldGuides,
    monthlySearches: monthlyGoogleSearchesAvg || null,
    searchesPerEliteGuide,
    advanceBookingTier: "tranquila",
    advanceBookingLabel: "Boa disponibilidade · 1 a 2 semanas bastam",
    advanceBookingTip: `${config.cityName} possui excelente oferta de guias credenciados — mais flexibilidade até perto da viagem (exceto Réveillon e Carnaval).`,
  };
}

function extractMonthsFromEventRule(periodRule: string): MonthNumber[] {
  const rule = normalizeMatchText(periodRule);
  const found = new Set<MonthNumber>();

  const rangeRegex = /(\d{2})\/(\d{2})\s*a\s*(\d{2})\/(\d{2})/g;
  let rangeMatch: RegExpExecArray | null;
  while ((rangeMatch = rangeRegex.exec(rule)) !== null) {
    const startMonth = Number(rangeMatch[2]);
    const endMonth = Number(rangeMatch[4]);
    if (startMonth >= 1 && startMonth <= 12 && endMonth >= 1 && endMonth <= 12) {
      if (startMonth <= endMonth) {
        for (let m = startMonth; m <= endMonth; m += 1) {
          found.add(m as MonthNumber);
        }
      } else {
        for (let m = startMonth; m <= 12; m += 1) found.add(m as MonthNumber);
        for (let m = 1; m <= endMonth; m += 1) found.add(m as MonthNumber);
      }
    }
  }

  const singleRegex = /\b\d{2}\/(\d{2})\b/g;
  let singleMatch: RegExpExecArray | null;
  while ((singleMatch = singleRegex.exec(rule)) !== null) {
    const m = Number(singleMatch[1]);
    if (m >= 1 && m <= 12) found.add(m as MonthNumber);
  }

  const monthKeywords: Array<[RegExp, MonthNumber]> = [
    [/\bjan(eiro)?\b/, 1],
    [/\bfev(ereiro)?\b/, 2],
    [/\bmar(co)?\b/, 3],
    [/\babr(il)?\b/, 4],
    [/\bmai(o)?\b/, 5],
    [/\bjun(ho)?\b/, 6],
    [/\bjul(ho)?\b/, 7],
    [/\bago(sto)?\b/, 8],
    [/\bset(embro)?\b/, 9],
    [/\bout(ubro)?\b/, 10],
    [/\bnov(embro)?\b/, 11],
    [/\bdez(embro)?\b/, 12],
  ];
  for (const [pattern, monthNum] of monthKeywords) {
    if (pattern.test(rule)) found.add(monthNum);
  }

  if (rule.includes("nov–abr") || rule.includes("novembro a abril")) {
    [11, 12, 1, 2, 3, 4].forEach((m) => found.add(m as MonthNumber));
  }
  if (rule.includes("setembro a novembro")) {
    [9, 10, 11].forEach((m) => found.add(m as MonthNumber));
  }
  if (rule.includes("verao")) {
    [1, 2].forEach((m) => found.add(m as MonthNumber));
  }
  if (rule.includes("carnaval") || rule.includes("previas")) {
    found.add(2);
    found.add(3);
  }
  if (rule.includes("semana santa") || rule.includes("pascoa")) {
    found.add(3);
    found.add(4);
  }
  if (rule.includes("corpus christi")) {
    found.add(5);
    found.add(6);
  }
  if (rule.includes("carnatal")) {
    found.add(12);
  }

  return Array.from(found).sort((a, b) => a - b);
}

function resolveEventEmojiAndTag(cleanName: string): {
  emoji: string;
  shortTag: string;
} {
  const lower = normalizeMatchText(cleanName);
  let emoji = "🎪";
  if (lower.includes("carnaval") || lower.includes("carnatal") || lower.includes("previas")) {
    emoji = "🎭";
  } else if (lower.includes("bonfim") || lower.includes("ieman") || lower.includes("semana santa") || lower.includes("corpus")) {
    emoji = "🙏";
  } else if (lower.includes("sao joao") || lower.includes("junin")) {
    emoji = "🌽";
  } else if (lower.includes("natal luz") || lower.includes("natal")) {
    emoji = "✨";
  } else if (lower.includes("reveillon") || lower.includes("ano novo")) {
    emoji = "🥂";
  } else if (lower.includes("cinema") || lower.includes("kikito")) {
    emoji = "🎬";
  } else if (lower.includes("flip") || lower.includes("liter")) {
    emoji = "📚";
  } else if (lower.includes("vindima") || lower.includes("uva") || lower.includes("vinho")) {
    emoji = "🍇";
  } else if (lower.includes("verao") || lower.includes("ferias")) {
    emoji = "☀️";
  }

  const trimmed = cleanName
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s+em\s+.*$/i, "")
    .trim();
  const shortTitle = trimmed.length > 22 ? `${trimmed.slice(0, 20).trimEnd()}…` : trimmed;
  return { emoji, shortTag: `${emoji} ${shortTitle}` };
}

function extractPhenomenaWindows(
  config: CityMasterConfigBase,
  tourTitleById?: Map<string, string>
): SeasonalPhenomenon[] {
  const list: SeasonalPhenomenon[] = [];
  const tideRef = config.tideStationReference;
  const marineRef = config.marineSafetyStationReference;
  const mountainRef = config.mountainWeatherReference;

  // 1) Fenômenos naturais exclusivos mapeados diretamente dos sensores e normais
  if (tideRef?.whaleWatchingSeasonMonths?.length) {
    list.push({
      id: "whales",
      emoji: "🐋",
      title: "Temporada de Baleias-Jubarte",
      shortTag: "🐋 Baleias-Jubarte",
      detail:
        "Entre julho e outubro, as baleias-jubarte passam pelo litoral sul da Bahia — passeio de barco inesquecível quando o mar está tranquilo.",
      months: [...tideRef.whaleWatchingSeasonMonths] as MonthNumber[],
      exactWindow: null,
      kind: "positive",
      category: "fenomeno",
      scoreBonus: 6,
    });
  }

  if (tideRef?.sunInsidePedraFuradaWindow) {
    list.push({
      id: "pedra-furada-sun",
      emoji: "🌅",
      title: "Sol dentro do arco da Pedra Furada",
      shortTag: "🌅 Sol na Pedra Furada",
      detail:
        "Fenômeno raro de luz entre 15/06 e 15/08, quando o sol se alinha perfeitamente dentro do arco de pedra no fim da tarde.",
      months: [6, 7, 8],
      exactWindow: { startMonth: 6, startDay: 15, endMonth: 8, endDay: 15 },
      kind: "positive",
      category: "fenomeno",
      scoreBonus: 7,
    });
  }

  const fullLagoonMonths = config.climatologicalNormals60YearsINMET
    .filter((n) => (n.lagoonWaterLevelPct ?? 0) >= 82)
    .map((n) => n.month as MonthNumber);
  if (fullLagoonMonths.length > 0) {
    list.push({
      id: "jeri-lagoons",
      emoji: "💧",
      title: "Lagoas cheias e cristalinas",
      shortTag: "💧 Lagoas cheias",
      detail:
        "Lagoas do Paraíso e Azul ficam cheias, morninhas e com redes dentro d'água na cor verde-esmeralda.",
      months: fullLagoonMonths,
      exactWindow: null,
      kind: "positive",
      category: "fenomeno",
      scoreBonus: 5,
    });
  }

  if (mountainRef?.winterFrostWindowMonths?.length) {
    list.push({
      id: "serra-frost",
      emoji: "❄️",
      title: "Frio de serra e geadas matinais",
      shortTag: "❄️ Clima de inverno",
      detail:
        "Noites geladas com lareira, fondues e chance de geada nos campos e vinhedos ao amanhecer.",
      months: [...mountainRef.winterFrostWindowMonths] as MonthNumber[],
      exactWindow: null,
      kind: "positive",
      category: "fenomeno",
      scoreBonus: 5,
    });
  }

  // Piscinas naturais transparentes nos meses mais secos/ensolarados do litoral de corais
  if (CITY_TIDE_STATION_MAP[config.cityId]?.dependsOnLowTide) {
    const clearCoralMonths = config.climatologicalNormals60YearsINMET
      .filter((n) => n.precipitationMm <= 125 && n.solarHours >= 6.8)
      .map((n) => n.month as MonthNumber);
    if (clearCoralMonths.length > 0) {
      list.push({
        id: "coral-clear-water",
        emoji: "🐠",
        title: "Água turquesa nas piscinas naturais",
        shortTag: "🐠 Água transparente",
        detail:
          "Estação ensolarada e com menos chuva deixa os recifes mais clarinhos nos dias de maré baixa.",
        months: clearCoralMonths,
        exactWindow: null,
        kind: "positive",
        category: "fenomeno",
        scoreBonus: 3.5,
      });
    }
  }

  // Fenômeno dos ventos alísios para kitesurf e passeios de buggy no Ceará e RN
  if (
    ["fortaleza-ce", "jericoacoara-ce", "natal-pipa-rn"].includes(config.cityId)
  ) {
    list.push({
      id: "nordeste-winds",
      emoji: "🪁",
      title: "Temporada de ventos e céu limpo",
      shortTag: "🪁 Ventos & céu limpo",
      detail:
        "Ventos constantes de agosto a novembro deixam o céu quase sempre azul — paraíso para kitesurf e buggys nas dunas.",
      months: [8, 9, 10, 11],
      exactWindow: null,
      kind: "positive",
      category: "fenomeno",
      scoreBonus: 3.5,
    });
  }

  // Fenômenos da Costa do Sol (RJ) e Costa Verde
  if (
    ["arraial-do-cabo-rj", "buzios-rj", "cabo-frio-rj"].includes(config.cityId)
  ) {
    const dryBlueMonths = config.climatologicalNormals60YearsINMET
      .filter((n) => n.precipitationMm <= 85)
      .map((n) => n.month as MonthNumber);
    if (dryBlueMonths.length > 0) {
      list.push({
        id: "costa-sol-turquesa",
        emoji: "🌊",
        title: "Céu seco e mar azul-turquesa",
        shortTag: "🌊 Mar azul-turquesa",
        detail:
          "Pouca chuva garante ótima visibilidade nos mirantes, passeios de barco e praias de água cristalina.",
        months: dryBlueMonths,
        exactWindow: null,
        kind: "positive",
        category: "fenomeno",
        scoreBonus: 3.5,
      });
    }
  } else if (config.cityId === "paraty-ilha-grande-rj") {
    const calmBayMonths = config.climatologicalNormals60YearsINMET
      .filter((n) => n.precipitationMm <= 125)
      .map((n) => n.month as MonthNumber);
    if (calmBayMonths.length > 0) {
      list.push({
        id: "costa-verde-espelho",
        emoji: "🏝️",
        title: "Baía espelhada e trilhas secas",
        shortTag: "🏝️ Baía espelhada",
        detail:
          "Meses mais secos deixam a água da Ilha Grande calma e cristalina, ideal para escunas, lanchas e trilhas.",
        months: calmBayMonths,
        exactWindow: null,
        kind: "positive",
        category: "fenomeno",
        scoreBonus: 4,
      });
    }
  }

  // Cataratas do Iguaçu (volume x céu azul)
  if (config.borderAndHydrologyReference) {
    list.push({
      id: "cataratas-rainbow",
      emoji: "🌈",
      title: "Arco-íris e trilhas secas nas Cataratas",
      shortTag: "🌈 Arco-íris nas quedas",
      detail:
        "Clima mais firme de abril a setembro oferece visibilidade nítida dos saltos e passeios mais confortáveis.",
      months: [4, 5, 6, 7, 8, 9],
      exactWindow: null,
      kind: "positive",
      category: "fenomeno",
      scoreBonus: 3.5,
    });
    list.push({
      id: "cataratas-volume",
      emoji: "💦",
      title: "Vazão alta e quedas imponentes",
      shortTag: "💦 Quedas volumosas",
      detail:
        "Entre outubro e março, as chuvas na bacia do Iguaçu elevam o volume das cataratas — leve capa para as passarelas!",
      months: [10, 11, 12, 1, 2, 3],
      exactWindow: null,
      kind: "positive",
      category: "fenomeno",
      scoreBonus: 2.5,
    });
  }

  // Minas Gerais: Cânions com água esmeralda na estiagem
  if (config.cityId === "ouro-preto-tiradentes-capitolio-mg") {
    list.push({
      id: "mg-canyons-dry",
      emoji: "🏞️",
      title: "Água verde-esmeralda nos Cânions",
      shortTag: "🏞️ Cânions água verde",
      detail:
        "A estação seca (abril a setembro) deixa o Lago de Furnas verde-cristalino e as estradas serranas sem neblina densa.",
      months: [4, 5, 6, 7, 8, 9],
      exactWindow: null,
      kind: "positive",
      category: "fenomeno",
      scoreBonus: 4.5,
    });
  }

  // 2) Eventos culturais, religiosos e festivos reais do destino
  if (mountainRef?.vindimaGrapeHarvestWindowMonths?.length) {
    list.push({
      id: "serra-vindima",
      emoji: "🍇",
      title: "Vindima — Colheita da Uva nos Vales",
      shortTag: "🍇 Vindima da Uva",
      detail:
        "Temporada da colheita de uvas com pisa tradicional, passeios nos vinhedos e degustações especiais na Serra Gaúcha.",
      months: [...mountainRef.vindimaGrapeHarvestWindowMonths] as MonthNumber[],
      exactWindow: null,
      kind: "positive",
      category: "evento",
      scoreBonus: 4.5,
    });
  }

  if (config.cityId === "gramado-canela-rs") {
    list.push({
      id: "natal-luz",
      emoji: "✨",
      title: "Programação especial de Natal Luz",
      shortTag: "✨ Natal Luz",
      detail:
        "Ruas iluminadas, desfiles e espetáculos natalinos encantam famílias e casais — reserve hotéis com boa antecedência.",
      months: [10, 11, 12, 1],
      exactWindow: { startMonth: 10, startDay: 24, endMonth: 1, endDay: 15 },
      kind: "positive",
      category: "evento",
      scoreBonus: 5,
    });
  }

  if (marineRef?.cruiseShipSurgeWindowMonths?.length) {
    list.push({
      id: "cruise-ships",
      emoji: "🚢",
      title: "Temporada de navios de cruzeiro",
      shortTag: "🚢 Época de cruzeiros",
      detail:
        "Entre novembro e abril, dias de navios atracados aumentam o movimento no cais pela manhã — prefira sair no primeiro horário.",
      months: [...marineRef.cruiseShipSurgeWindowMonths] as MonthNumber[],
      exactWindow: null,
      kind: "attention",
      category: "evento",
      scoreBonus: -1.5,
    });
  }

  // Eventos culturais extraídos automaticamente dos `microSurgeEvents` de cada seed
  const addedEventTags = new Set(list.map((p) => p.shortTag));
  let addedCulturalCount = 0;

  for (const ev of config.microSurgeEvents) {
    if (addedCulturalCount >= 3) break;
    const ruleLower = normalizeMatchText(ev.periodRule);
    // Ignora eventos de maré astronômica ou genéricos que já possuem selos próprios
    if (
      ruleLower.includes("mare") ||
      ruleLower.includes("cruzeiro") ||
      ruleLower.includes("nov–abr")
    ) {
      continue;
    }

    const months = extractMonthsFromEventRule(ev.periodRule);
    if (months.length === 0) continue;

    const cleanTitle = humanizeSeedText(ev.name, tourTitleById);
    const { emoji, shortTag } = resolveEventEmojiAndTag(cleanTitle);
    if (addedEventTags.has(shortTag)) continue;

    addedEventTags.add(shortTag);
    addedCulturalCount += 1;

    list.push({
      id: `seed-event-${ev.eventId}`,
      emoji,
      title: cleanTitle,
      shortTag,
      detail: humanizeEventNote(
        ev.operationalNote,
        ev.surgeMultiplier,
        tourTitleById ?? new Map<string, string>()
      ),
      months,
      exactWindow: null,
      kind: "positive",
      category: "evento",
      scoreBonus: 1.5,
    });
  }

  return list;
}

function extractCostBenchmark(
  config: CityMasterConfigBase
): CityCostBenchmark {
  const b = config.decoyBundleBenchmark4Days;
  const costRef = SEASONAL_TRAVEL_COST_INDEX[config.cityId] ?? {
    baseHotelNightBRL: 350,
    hotelNightByTier: { economico: 210, padrao: 350, conforto: 620 },
    baseFlightPerPersonBRL: 780,
  };
  const avgRoundTripFlightBRL = Math.round(costRef.baseFlightPerPersonBRL * 2);
  const hotel3Nights = costRef.baseHotelNightBRL * 3;
  const vipSavingsVsAgencyBRL = Math.max(
    0,
    Math.round(b.traditionalAgencySumBRL - b.vipPassportPortalSumBRL)
  );

  return {
    toursNet4DaysBRL: b.baseNetSumBRL,
    traditionalAgency4DaysBRL: b.traditionalAgencySumBRL,
    vipPassport4DaysBRL: b.vipPassportPortalSumBRL,
    vipSavingsVsAgencyBRL,
    avgHotelNightBRL: costRef.baseHotelNightBRL,
    avgRoundTripFlightBRL,
    estimatedTrip4DaysBRL: Math.round(
      hotel3Nights + avgRoundTripFlightBRL + b.vipPassportPortalSumBRL
    ),
  };
}

function extractPhotoHighlights(
  config: CityMasterConfigBase,
  tourTitleById: Map<string, string>
): PhotoSpotHighlight[] {
  const spots: PhotoSpotHighlight[] = [];
  const seen = new Set<string>();

  for (const tour of config.toursCatalog) {
    for (const spot of tour.photoSpots) {
      const name = humanizeSeedText(spot.name, tourTitleById);
      if (seen.has(name)) continue;
      seen.add(name);
      spots.push({
        name,
        idealTimeWindow: humanizeSeedText(spot.idealTimeWindow, tourTitleById),
        framingTip: humanizeSeedText(spot.framingTip, tourTitleById),
      });
      if (spots.length >= 3) return spots;
    }
  }
  return spots;
}

function computeLiteBaseScore(rating: MonthRating, rainfallMm: number): number {
  if (rating === "ideal") {
    return Number(
      Math.max(85, Math.min(96.5, 95 - rainfallMm * 0.06)).toFixed(1)
    );
  }
  if (rating === "bom") {
    return Number(
      Math.max(68, Math.min(82.5, 81 - rainfallMm * 0.05)).toFixed(1)
    );
  }
  return Number(
    Math.max(46, Math.min(61.5, 63 - rainfallMm * 0.05)).toFixed(1)
  );
}

function normalizeMonths(
  months: MonthlyClimateRecord[]
): MonthlyClimateRecord[] {
  return [...months].sort((a, b) => a.month - b.month);
}

function extractBestMonths(months: MonthlyClimateRecord[]): MonthNumber[] {
  const ideal = months.filter((m) => m.rating === "ideal").map((m) => m.month);
  if (ideal.length > 0) return ideal;
  return months.filter((m) => m.rating === "bom").map((m) => m.month);
}

/**
 * Adaptador puro que unifica tanto os 17 `.seed.ts` completos (`CityMasterConfigBase`)
 * quanto destinos leves Tier 2A (`ViajometroLiteConfig`) no modelo `ViajometroCityModel`.
 */
export function adaptCityToViajometroModel(
  input: ViajometroLiteConfig | CityMasterConfig
): ViajometroCityModel {
  if (isCityMasterConfig(input)) {
    const biome = detectBiome(input);
    const biomeProfile = detectDetailedBiomeProfile(input);
    const profileScores = extractProfileScores(input);
    const baseCostBRL = input.decoyBundleBenchmark4Days.baseNetSumBRL;
    const budgetTier = resolveBudgetTier(baseCostBRL);
    const styleCategory = detectStyleCategory(input.cityId, biome);
    const tripTypes = detectTripTypes(input, biome, profileScores);
    const geo = CITY_GEO_ENRICHMENT[input.cityId];
    const photo = getCityPhotoAsset(input.cityId, input.cityName);
    const stateInfo = STATE_META[input.stateCode] ?? {
      stateName: input.stateCode,
      region: "Nordeste" as const,
    };

    const tourTitleById = new Map<string, string>();
    for (const tour of input.toursCatalog) {
      tourTitleById.set(tour.id, tour.shortTitle);
    }

    const sourceNote = buildSourceNote(input, biome);
    const weatherProofPlans = selectWeatherProofPlans(input, tourTitleById);
    const weekdayClosures = extractWeekdayClosures(
      input.mandatoryClosuresAndLocks,
      input,
      tourTitleById
    );
    const costRef = SEASONAL_TRAVEL_COST_INDEX[input.cityId] ?? {
      baseHotelNightBRL: 350,
      hotelNightByTier: { economico: 210, padrao: 350, conforto: 620 },
      baseFlightPerPersonBRL: 780,
    };

    const adaptedMonths: MonthlyClimateRecord[] =
      input.climatologicalNormals60YearsINMET.map((norm) => {
        const monthNum = Math.min(12, Math.max(1, norm.month)) as MonthNumber;
        const exactBaseScore = computeMonthExactScore(norm, biome);
        const baseScore = Math.round(exactBaseScore);
        const rating = classifyMonthByScore(baseScore);
        const { season, priceLevel, crowd } = mapSeason(norm.seasonTier);
        const { minC, maxC } = resolveMonthTemperatures(norm, geo);
        const biomeTexts = buildBiomeConditionTexts(norm, biome, input.cityId);
        const cleanCopy = humanizeSeedText(norm.weatherAlertCopy, tourTitleById);

        const summary = cleanCopy
          ? `${cleanCopy.endsWith(".") ? cleanCopy : `${cleanCopy}.`}`
          : biomeTexts.detail;

        const alert =
          rating === "atencao"
            ? `Chuva mais frequente neste mês (~${Math.round(norm.precipitationMm)}mm) — deixe os passeios flexíveis e aproveite as tarifas menores!`
            : season === "alta"
              ? `Mês bem disputado em ${input.cityName}: vale garantir hotel e passeios antes.`
              : null;

        const hotelSeason = smoothHotelSeasonFactor(norm.seasonalMultiplier);
        const flightFactor =
          costRef.flightSeasonalityFactor?.[monthNum] ??
          smoothFlightSeasonFactor(norm.seasonalMultiplier);
        const toursSeason = smoothToursSeasonFactor(norm.seasonalMultiplier);
        const estimatedHotelNightBRL = Math.round(
          costRef.baseHotelNightBRL * hotelSeason
        );
        const estimatedFlightBRL = Math.round(
          costRef.baseFlightPerPersonBRL * 2 * flightFactor
        );
        const toursScaled = Math.round(
          input.decoyBundleBenchmark4Days.vipPassportPortalSumBRL * toursSeason
        );
        const estimatedTotal4DaysBRL =
          estimatedHotelNightBRL * 3 + estimatedFlightBRL + toursScaled;

        return {
          month: monthNum,
          rating,
          baseScore,
          exactBaseScore,
          tempMinC: minC,
          tempMaxC: maxC,
          rainfallMm: Math.round(norm.precipitationMm),
          rainyDays: norm.rainyDays,
          solarHours: norm.solarHours,
          seasonalMultiplier: norm.seasonalMultiplier,
          meanSeaWaterTempC: norm.meanSeaWaterTempCelsius,
          iguacuRiverFlowM3s: norm.iguacuRiverFlowM3s,
          lagoonWaterLevelPct: norm.lagoonWaterLevelPct,
          estimatedHotelNightBRL,
          estimatedFlightBRL,
          estimatedTotal4DaysBRL,
          biomeConditionLabel: biomeTexts.label,
          biomeConditionDetail: biomeTexts.detail,
          season,
          crowd,
          priceLevel,
          summary,
          sourceNote,
          alert,
          climateShield: buildClimateShield(
            norm,
            rating,
            input,
            biome,
            weatherProofPlans
          ),
        };
      });

    const sortedMonths = normalizeMonths(adaptedMonths);
    const bestMonths = extractBestMonths(sortedMonths);
    const bestMonthsLabel = formatBestMonthsSummary(bestMonths);
    const neighborhoods = mapNeighborhoods(
      input.hotelPickupPods,
      input,
      tourTitleById,
      biome
    );
    const experiences = mapExperiences(
      input.toursCatalog,
      input,
      bestMonthsLabel,
      tourTitleById
    );
    const localCares = mapLocalCares(
      input.mandatoryClosuresAndLocks,
      input,
      tourTitleById
    );
    const faqs = buildFaqsFromSeoLayers(
      input.seoArchitecture10Layers,
      input,
      sortedMonths,
      neighborhoods,
      weatherProofPlans,
      biome,
      tourTitleById
    );
    const { tagline, overview } = buildTaglineAndOverview(
      input,
      biome,
      bestMonthsLabel
    );

    const microSurgeEvents: CityMicroSurgeRule[] = input.microSurgeEvents.map(
      (ev) => ({
        id: ev.eventId,
        name: humanizeSeedText(ev.name, tourTitleById),
        periodRule: ev.periodRule,
        surgeMultiplier: ev.surgeMultiplier,
        friendlyNote: humanizeEventNote(
          ev.operationalNote,
          ev.surgeMultiplier,
          tourTitleById
        ),
      })
    );

    const tripDurationBounds: TripDurationBounds =
      TRIP_DURATION_BOUNDS_MAP[input.cityId] ?? {
        minViableDays: 3,
        idealMinDays: 4,
        idealMaxDays: 6,
      };

    return {
      slug: input.cityId,
      plannerSlug:
        PLANNER_SLUG_BY_VIAJOMETRO_SLUG[input.cityId] ?? input.cityId,
      name: input.cityName,
      state: input.stateCode,
      stateName: stateInfo.stateName,
      region: stateInfo.region,
      biome,
      biomeProfile,
      styleCategory,
      tripTypes,
      styleTags: tripTypes,
      profileScores,
      baseCostBRL,
      budgetTier,
      heroImageUrl: photo.heroImageUrl,
      cardImageUrl: photo.cardImageUrl,
      imageAlt: photo.imageAlt,
      tagline,
      overview,
      idealTripLength: geo?.idealTripLength ?? "4 a 5 dias",
      coordinates: {
        lat: geo?.lat ?? -14.235,
        lng: geo?.lng ?? -51.9253,
      },
      monetizationMode: "AFFILIATE",
      climateReference: sourceNote,
      weekdayClosures,
      months: sortedMonths,
      bestMonths,
      neighborhoods,
      experiences,
      localCares,
      affiliate: {
        bookingDestination: `${input.cityName}, ${stateInfo.stateName}, Brasil`,
        toursDestination: input.cityName,
        carRentalPickup: geo?.carRentalPickup ?? input.cityName,
        whatsappChecklistHint: `Checklist completo de ${input.cityName} com roteiro e dicas locais`,
      },
      faqs,
      tideProfile: resolveTideProfile(input),
      microSurgeEvents,
      phenomenaWindows: extractPhenomenaWindows(input, tourTitleById),
      accessibilitySummary: extractAccessibilitySummary(input),
      scarcityProfile: extractScarcityProfile(input),
      costBenchmark: extractCostBenchmark(input),
      tripDurationBounds,
      fridayIsPrePeakWeekend: Boolean(input.fridayIsPrePeakWeekend),
      crossBorderHolidays: input.crossBorderHolidayCalendar
        ? [...input.crossBorderHolidayCalendar]
        : ["BR"],
      photoHighlights: extractPhotoHighlights(input, tourTitleById),
      anchorPageUrl: input.anchorPageUrl,
    };
  }

  const liteCostRef = SEASONAL_TRAVEL_COST_INDEX[input.slug] ?? {
    baseHotelNightBRL: 380,
    hotelNightByTier: { economico: 220, padrao: 380, conforto: 690 },
    baseFlightPerPersonBRL: 880,
  };
  const liteBaseCostBRL = input.baseCostBRL ?? 1250;

  const normalizedLiteMonths: MonthlyClimateRecord[] = input.months.map((m) => {
    const computedBase =
      m.baseScore ?? computeLiteBaseScore(m.rating, m.rainfallMm);
    const exactBase = m.exactBaseScore ?? computedBase;
    const mult =
      m.seasonalMultiplier ??
      (m.season === "alta" ? 1.28 : m.season === "baixa" ? 0.85 : 1);
    const hotelNight = Math.round(
      liteCostRef.baseHotelNightBRL * smoothHotelSeasonFactor(mult)
    );
    const flightCost = Math.round(
      liteCostRef.baseFlightPerPersonBRL * 2 * smoothFlightSeasonFactor(mult)
    );
    const toursCost = Math.round(liteBaseCostBRL * smoothToursSeasonFactor(mult));

    return {
      ...m,
      seasonalMultiplier: mult,
      estimatedHotelNightBRL: hotelNight,
      estimatedFlightBRL: flightCost,
      estimatedTotal4DaysBRL: hotelNight * 3 + flightCost + toursCost,
      baseScore: Math.round(computedBase),
      exactBaseScore: exactBase,
    };
  });
  const sortedMonths = normalizeMonths(normalizedLiteMonths);
  const liteStyleCategory =
    input.styleCategory ?? detectStyleCategory(input.slug, input.biome);
  const baseLiteTripTypes =
    input.tripTypes ?? input.styleTags ?? [liteStyleCategory];
  const liteTripTypes: TripTypeCategory[] =
    input.slug === "bonito-ms" && !baseLiteTripTypes.includes("mergulho")
      ? [...baseLiteTripTypes, "mergulho"]
      : baseLiteTripTypes;

  const bonitoPhenomena: SeasonalPhenomenon[] =
    input.slug === "bonito-ms"
      ? [
          {
            id: "bonito-crystal-water",
            emoji: "💎",
            title: "Águas calcárias com transparência máxima (40m+)",
            shortTag: "💎 Água de aquário",
            detail:
              "Entre abril e setembro, a estiagem deixa rios como Sucuri, Prata e Nascente Azul cristalinos como aquário natural.",
            months: [4, 5, 6, 7, 8, 9],
            exactWindow: null,
            kind: "positive",
            category: "fenomeno",
            scoreBonus: 6,
          },
          {
            id: "bonito-full-waterfalls",
            emoji: "💦",
            title: "Cachoeiras cheias e mata exuberante",
            shortTag: "💦 Cachoeiras cheias",
            detail:
              "De dezembro a março as cachoeiras da Serra da Bodoquena ficam bem volumosas; após chuva forte, prefira nascentes curtas como o Rio Sucuri.",
            months: [12, 1, 2, 3],
            exactWindow: null,
            kind: "positive",
            category: "fenomeno",
            scoreBonus: 2,
          },
          {
            id: "bonito-inverno-cultural",
            emoji: "🎭",
            title: "Estação seca de ecoturismo e eventos de inverno",
            shortTag: "🎭 Temporada de Inverno",
            detail:
              "No auge da estiagem de julho e agosto, noites agradáveis movimentam a gastronomia e a programação cultural no centro de Bonito.",
            months: [7, 8],
            exactWindow: null,
            kind: "positive",
            category: "evento",
            scoreBonus: 1.5,
          },
        ]
      : [];

  return {
    slug: input.slug,
    plannerSlug: PLANNER_SLUG_BY_VIAJOMETRO_SLUG[input.slug] ?? input.slug,
    name: input.name,
    state: input.state,
    stateName: input.stateName,
    region: input.region,
    biome: input.biome,
    biomeProfile: input.biomeProfile ?? "ECOTOURISM",
    styleCategory: liteStyleCategory,
    tripTypes: liteTripTypes,
    styleTags: liteTripTypes,
    profileScores: input.profileScores ?? {
      coupleRomantic: 4.8,
      familyWithBabiesKids: 4.1,
      seniorsReducedMobility: 3.3,
      adventureAdrenaline: 2.8,
      cultureHistoryGastro: 2.7,
      soloFriends: 2.8,
    },
    baseCostBRL: liteBaseCostBRL,
    budgetTier: input.budgetTier ?? resolveBudgetTier(liteBaseCostBRL),
    heroImageUrl: input.heroImageUrl,
    cardImageUrl: input.cardImageUrl,
    imageAlt: input.imageAlt,
    tagline: input.tagline,
    overview: input.overview,
    idealTripLength: input.idealTripLength,
    coordinates: input.coordinates,
    monetizationMode: input.monetizationMode,
    climateReference: input.climateReference,
    weekdayClosures: input.weekdayClosures ?? [],
    months: sortedMonths,
    bestMonths: extractBestMonths(sortedMonths),
    neighborhoods: input.neighborhoods,
    experiences: input.experiences,
    localCares: input.localCares,
    affiliate: input.affiliate,
    faqs: input.faqs,
    tideProfile: null,
    microSurgeEvents: [],
    phenomenaWindows: bonitoPhenomena,
    accessibilitySummary: buildLiteAccessibilitySummary(input.slug),
    scarcityProfile: {
      totalGuides: 66,
      eliteGuides: 45,
      monthlySearches: null,
      searchesPerEliteGuide: null,
      advanceBookingTier: "alta",
      advanceBookingLabel: "Vagas controladas por voucher único · reserve antes",
      advanceBookingTip:
        "Os passeios de flutuação e grutas têm limite rígido de visitantes por dia para preservar a água cristalina — agende com antecedência.",
    },
    costBenchmark: {
      toursNet4DaysBRL: liteBaseCostBRL,
      traditionalAgency4DaysBRL: Math.round(liteBaseCostBRL * 1.38),
      vipPassport4DaysBRL: liteBaseCostBRL,
      vipSavingsVsAgencyBRL: Math.round(liteBaseCostBRL * 0.38),
      avgHotelNightBRL: liteCostRef.baseHotelNightBRL,
      avgRoundTripFlightBRL: Math.round(liteCostRef.baseFlightPerPersonBRL * 2),
      estimatedTrip4DaysBRL:
        liteCostRef.baseHotelNightBRL * 3 +
        Math.round(liteCostRef.baseFlightPerPersonBRL * 2) +
        liteBaseCostBRL,
    },
    tripDurationBounds:
      TRIP_DURATION_BOUNDS_MAP[input.slug] ?? {
        minViableDays: 4,
        idealMinDays: 5,
        idealMaxDays: 7,
      },
    fridayIsPrePeakWeekend: false,
    crossBorderHolidays: ["BR"],
    photoHighlights: [],
  };
}

export function getMonthRecord(
  city: ViajometroCityModel,
  month: MonthNumber
): MonthlyClimateRecord {
  return city.months.find((item) => item.month === month) ?? city.months[0];
}

export interface PersonalizedScoreFilters {
  companion: CompanionProfile | "todos";
  budget: BudgetTier | "todos";
  comfort?: ComfortProfile | "todos";
  tripTypes?: TripTypeCategory[];
}

export interface PersonalizedScoreResult {
  exactScore: number;
  score: number;
  effectiveCostBRL: number;
  matchReason: string | null;
}

/**
 * Fallback enxuto caso algum utilitário externo consulte diretamente `computePersonalizedScore`.
 * Os componentes principais utilizam os 5 Pilares completos em `daily-score-engine.ts`.
 */
export function computePersonalizedScore(
  city: ViajometroCityModel,
  baseExactScore: number,
  month: MonthNumber,
  filters: PersonalizedScoreFilters
): PersonalizedScoreResult {
  const record = getMonthRecord(city, month);
  const multiplier =
    record.seasonalMultiplier ??
    (record.season === "alta" ? 1.28 : record.season === "baixa" ? 0.86 : 1);
  const effectiveCost = city.baseCostBRL * multiplier;

  let score = baseExactScore;
  let matchReason: string | null = null;

  if (filters.companion === "casal") {
    score += (city.profileScores.coupleRomantic - 4.78) * 14;
    if (city.profileScores.coupleRomantic >= 4.88) {
      matchReason = "💑 Perfeito para Casal";
    }
  } else if (filters.companion === "familia") {
    score +=
      (city.profileScores.familyWithBabiesKids - 4.05) * 10 +
      (city.accessibilitySummary.comfortScoreFamily - 72) * 0.14;
    if (city.profileScores.familyWithBabiesKids >= 4.2) {
      matchReason = "👨‍👩‍👧‍👦 Alta afinidade Família";
    }
  } else if (filters.companion === "solo") {
    score += (city.profileScores.soloFriends - 2.65) * 9;
    if (city.profileScores.soloFriends >= 2.72) {
      matchReason = "🎒 Ótimo para Solo & Amigos";
    }
  } else if (filters.companion === "melhor_idade") {
    score +=
      (city.profileScores.seniorsReducedMobility - 3.3) * 8 +
      (city.accessibilitySummary.comfortScoreSeniors - 65) * 0.16;
    if (city.accessibilitySummary.comfortScoreSeniors >= 72) {
      matchReason = "🌿 Ritmo leve ideal 60+";
    }
  }

  if (filters.comfort === "ritmo_leve") {
    score += (city.accessibilitySummary.comfortScoreSeniors - 65) * 0.18;
  } else if (filters.comfort === "sem_escadas") {
    const ratio =
      city.accessibilitySummary.noBoatLadderCount /
      Math.max(1, city.accessibilitySummary.totalTours);
    score += (ratio - 0.6) * 16;
  } else if (filters.comfort === "gestante") {
    score += (city.accessibilitySummary.comfortScorePregnancy - 70) * 0.18;
  } else if (filters.comfort === "cadeirante") {
    score += (city.accessibilitySummary.comfortScoreWheelchair - 50) * 0.18;
  }

  if (filters.budget === "economico") {
    score += Math.max(-4, Math.min(6, (1250 - effectiveCost) / 70));
  } else if (filters.budget === "padrao") {
    score += Math.max(
      -3,
      Math.min(3, 3 - Math.abs(effectiveCost - 1350) / 140)
    );
  } else if (filters.budget === "conforto") {
    score += Math.max(-2, Math.min(4, (city.baseCostBRL - 1250) / 90));
  }

  const clamped = Math.max(35, Math.min(99, score));
  return {
    exactScore: Number(clamped.toFixed(1)),
    score: Math.round(clamped),
    effectiveCostBRL: Math.round(effectiveCost),
    matchReason,
  };
}

export function matchesBudgetFilter(
  city: ViajometroCityModel,
  month: MonthNumber,
  budget: BudgetTier | "todos"
): boolean {
  if (budget === "todos") return true;
  if (city.budgetTier === budget) return true;

  const record = getMonthRecord(city, month);
  const multiplier =
    record.seasonalMultiplier ??
    (record.season === "alta" ? 1.28 : record.season === "baixa" ? 0.86 : 1);
  const effectiveCostBRL = Math.round(city.baseCostBRL * multiplier);

  if (budget === "economico" && effectiveCostBRL <= 1160) {
    return true;
  }

  return false;
}

export interface RankedCityForMonth {
  city: ViajometroCityModel;
  record: MonthlyClimateRecord;
  score: number;
  exactScore: number;
  effectiveCostBRL: number;
  matchReason: string | null;
}

export function rankCitiesForMonth(
  cities: ViajometroCityModel[],
  month: MonthNumber,
  filters: PersonalizedScoreFilters = { companion: "todos", budget: "todos" }
): RankedCityForMonth[] {
  return cities
    .filter((city) => matchesBudgetFilter(city, month, filters.budget))
    .map((city) => {
      const record = getMonthRecord(city, month);
      const personalized = computePersonalizedScore(
        city,
        record.exactBaseScore,
        month,
        filters
      );
      return {
        city,
        record,
        score: personalized.score,
        exactScore: personalized.exactScore,
        effectiveCostBRL: personalized.effectiveCostBRL,
        matchReason: personalized.matchReason,
      };
    })
    .sort(
      (a, b) =>
        b.exactScore - a.exactScore ||
        a.record.rainfallMm - b.record.rainfallMm ||
        a.effectiveCostBRL - b.effectiveCostBRL
    );
}

export function formatBestMonthsSummary(months: MonthNumber[]): string {
  if (months.length === 0) return "Ano todo";
  return months.map((m) => MONTH_NAMES_SHORT[m]).join(" · ");
}
