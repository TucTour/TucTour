// Tipos compartilhados — seeds das 17 cidades (Onda 1+)

export interface MonthlyClimateNorm {
  month: number;
  monthName: string;
  precipitationMm: number;
  rainyDays: number;
  solarHours: number;
  clearWaterProbabilityPct: number;
  seasonTier: 'ALTA' | 'MEDIA' | 'BAIXA';
  seasonalMultiplier: number;
  weatherAlertCopy: string;
  /** Jericoacoara — nível hídrico médio das lagoas sazonais (0–100%). */
  lagoonWaterLevelPct?: number;
  /** Arraial do Cabo — probabilidade mensal de barra aberta (Porto do Forno). */
  barOpenProbabilityPct?: number;
  /** Búzios — probabilidade mensal de mar abrigado (enseadas NO/NE). */
  shelteredSeaProbabilityPct?: number;
  /** Cabo Frio — probabilidade mensal de mar aberto (Papagaios / costa). */
  openSeaProbabilityPct?: number;
  /** Paraty & Ilha Grande — probabilidade mensal de clima seguro (sem temporal de tarde). */
  safeClimateProbabilityPct?: number;
  /** Arraial do Cabo / Búzios / Costa Verde — temperatura média da água do mar (°C). */
  meanSeaWaterTempCelsius?: number;
  /** Gramado & Canela — temperatura média mínima/máxima do mês (°C). */
  meanTempMinCelsius?: number;
  meanTempMaxCelsius?: number;
  /** Gramado & Canela — visibilidade média para Cânions / Skyglass (%). */
  canyonVisibilityProbabilityPct?: number;
  /** Foz do Iguaçu — vazão média mensal do Rio Iguaçu (m³/s — Copel). */
  iguacuRiverFlowM3s?: number;
  /** Foz — probabilidade mensal de cataratas operando em plenitude (%). */
  fullCataractsProbabilityPct?: number;
  /** MG Circuito — segurança geotécnica cânions/cachoeiras (%). */
  canyonSafetyProbabilityPct?: number;
}

export interface PhotoSpot {
  name: string;
  municipality: string;
  idealTimeWindow: string;
  solarDirection: string;
  framingTip: string;
}

export type TourModalType =
  | 'BUGGY_PRIVATIVO'
  | 'VAN_SPIN_QUADRI'
  | 'VAN_BARCO'
  | 'CATAMARA_MAR'
  | 'CATAMARA_RIO'
  | '4X4_BUGGY_BALSA'
  | 'SUV_HISTORICO'
  | 'TRANSFER_PRIVATIVO'
  | 'JANGADA_VILA'
  | 'LANCHA_PRIVATIVA'
  | 'BUGGY_4X4_MIRANTE'
  | 'VAN_LANCHA_ILHA';

export type TideDependencyType =
  | 'EXIGE_MARE_BAIXA_04'
  | 'EXIGE_MARE_EXTREMA_03'
  | 'PREFERENCIA_BAIXA'
  | 'PREFERENCIA_BAIXA_05'
  | 'QUALQUER_MARE'
  | 'IDEAL_MARE_ALTA_CHUVA'
  | 'IDEAL_CHUVA_COSTEIRA'
  | 'EXIGE_VENTO_MENOR_18_NOS'
  | 'EXIGE_VENTO_MENOR_25_NOS'
  | 'EXIGE_VENTO_MENOR_20_NOS'
  | 'EXIGE_VENTO_MENOR_22_NOS'
  | 'EXIGE_BARRA_ABERTA_VENTO_SW_16'
  | 'IDEAL_VENTO_SW_CRUZEIROS'
  | 'IDEAL_BARRA_FECHADA'
  | 'EXIGE_MAR_CALMO'
  | 'SAZONAL_BALEIAS_JUL_OUT_VENTO'
  | 'OPERACAO_24H'
  | 'SAIDA_09H_ANTI_TEMPORAL_VERAO'
  | 'ABRIGADA_O_ANO_TODO'
  | 'VETADO_CABECA_DAGUA'
  | 'EXIGE_ONDA_MENOR_15M'
  | 'IDEAL_SEM_TEMPORAL'
  | 'ATENCAO_MARE_CHEIA_12'
  | 'QUALQUER_CLIMA'
  | 'IDEAL_CHUVA_NEBLINA'
  | 'EXIGE_VISIB_MAIOR_100M'
  | 'IDEAL_SABADO_FUGA_FILAS'
  | 'SKYGLASS_SEM_CERRACAO'
  | 'PREFERENCIA_TEMPO_ABERTO'
  | 'VETADO_CHUVA_FORTE'
  | 'PREFERENCIA_SEM_TEMPESTADE'
  | 'IDEAL_VINDIMA_CHUVA_NEBLINA'
  | 'PREFERENCIA_SEM_CHUVA'
  | 'EXIGE_VAZAO_MENOR_9000_M3S'
  | 'EXIGE_VAZAO_MENOR_6500_GARGANTA'
  | 'EXIGE_DOCUMENTO_AR_FISICO'
  | 'PY_COMERCIO_SEG_SAB_16H'
  | 'IDEAL_CHUVA_CHEIA_EXTREMA'
  | 'IDEAL_FIM_TARDE'
  | 'ITAIPU_ILUMINACAO_SEX_SAB'
  | 'CALENDARIO_FE_FAITH_CRUZADO'
  | 'FECHADO_SEGUNDAS_IPHAN'
  | 'INHOTIM_QUA_DOM'
  | 'IDEAL_SEGUNDA_TARDE'
  | 'TREM_SEX_DOM'
  | 'DELFURNAS_CHUVA_VETO'
  | 'VETADO_TEMPORAL_FORTE'
  | 'EXIGE_4X4_ESTRADA_TERRA';

export interface TourCatalogItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  municipalityFocus: string;
  modalType: TourModalType;
  tideDependency: TideDependencyType;
  maxTideMetersAllowed: number | null;
  solarEffortLevel: 'INTENSO' | 'MODERADO' | 'LEVE' | 'REPOUSO';
  accessibilityTags: string[];
  durationHours: number;
  pricingCoupleBRL: {
    guideNetLowSeason: number;
    guideNetMediumSeason: number;
    guideNetHighSeason: number;
    traditionalAgencyAnchor: number;
    standaloneAvulsoPrice: number;
    comboPartialPrice: number;
    vipPassportPortal22: number;
    vipPassportBio12: number;
  };
  planBAlternativeTourId: string;
  highlights: string[];
  photoSpots: PhotoSpot[];
  /** Checklist inteligente — preenchimento exaustivo na fase futura de mapeamento 100% dos passeios. */
  smartChecklist?: string[];
  profileAndAccessibility: ProfileAndAccessibility;
}

export interface ProfileScores0to5 {
  coupleRomantic: number;
  familyWithBabiesKids: number;
  seniorsReducedMobility: number;
  adventureAdrenaline: number;
  cultureHistoryGastro: number;
}

export type TerrenoAreiaIrregular = 'NENHUM' | 'BAIXO' | 'MODERADO' | 'ALTO';
export type CompatibilidadeCadeiraRodas = 'TOTAL' | 'PARCIAL_COM_APOIO' | 'INCOMPATIVEL';

export interface AccessibilityFlags {
  airConditioning: boolean;
  requiresBoatLadder: boolean;
  unevenSandTerrain: TerrenoAreiaIrregular;
  maxMinutesWithoutStop: number;
  wheelchairCompatibility: CompatibilidadeCadeiraRodas;
  pregnancyVibrationAlert: boolean;
  closedCarAlternativeAvailable: boolean;
}

export interface ProfileAndAccessibility {
  scores0to5: ProfileScores0to5;
  accessibilityFlags: AccessibilityFlags;
}

export interface MicroSurgeEvent {
  eventId: string;
  name: string;
  periodRule: string;
  surgeMultiplier: number;
  operationalNote: string;
  exampleHighSeasonFinalCap?: string;
}

export interface MandatoryClosureLock {
  lockId: string;
  title: string;
  scheduleRule: string;
  plannerInstruction: string;
  whatsappBotNote?: string;
  affectedTourIds?: string[];
  blockedWeekdays?: number[];
}

export interface HotelPickupPod {
  podId: string;
  zoneName: string;
  neighborhoods: string[];
  touristSharePct: number;
  morningPickupWindow: string;
  operationalNote: string;
  /** João Pessoa — corredores */
  travelTimeMinutesToConde?: number;
  travelTimeMinutesToCabedelo?: number;
  /** Porto de Galinhas — corredores */
  travelTimeMinutesToVila?: number;
  travelTimeMinutesToCarneiros?: number;
  /** Recife & Olinda — corredores */
  travelTimeMinutesToCentro?: number;
  travelTimeMinutesToOlinda?: number;
  /** Natal & Pipa — corredores */
  travelTimeMinutesToGenipabu?: number;
  travelTimeMinutesToPipa?: number;
  /** Maceió — corredores */
  travelTimeMinutesToGunga?: number;
  travelTimeMinutesToMilagres?: number;
  /** Maragogi & Japaratinga (Centro compartilha campo acima com Recife) */
  travelTimeMinutesToJaparatinga?: number;
  /** Salvador & Praia do Forte — corredores */
  travelTimeMinutesToPelourinho?: number;
  travelTimeMinutesToPraiaDoForte?: number;
  /** Porto Seguro — Costa do Descobrimento */
  travelTimeMinutesToTrancoso?: number;
  travelTimeMinutesToEspelho?: number;
  /** Fortaleza & Litoral Cearense */
  travelTimeMinutesToCumbuco?: number;
  travelTimeMinutesToCanoaQuebrada?: number;
  /** Jericoacoara */
  travelTimeMinutesToParaiso?: number;
  travelTimeMinutesToTatajuba?: number;
  /** Arraial do Cabo */
  travelTimeMinutesToCais?: number;
  travelTimeMinutesToPontal?: number;
  /** Búzios */
  travelTimeMinutesToPier?: number;
  travelTimeMinutesToGeriba?: number;
  /** Cabo Frio */
  travelTimeMinutesToCanal?: number;
  travelTimeMinutesToPero?: number;
  /** Paraty & Ilha Grande */
  travelTimeMinutesToCaisParaty?: number;
  travelTimeMinutesToAbraao?: number;
  /** Gramado & Canela */
  travelTimeMinutesToCanela?: number;
  travelTimeMinutesToBentoCanyons?: number;
  /** Foz do Iguaçu */
  travelTimeMinutesToCataratasBR?: number;
  travelTimeMinutesToFriendshipBridge?: number;
  /** Ouro Preto / Tiradentes / Capitólio — sub-polos */
  travelTimeMinutesToOuroPreto?: number;
  travelTimeMinutesToTiradentes?: number;
  travelTimeMinutesToCapitolio?: number;
}

export interface TideStationReference {
  stationName: string;
  catamaranDepartureOffsetMinutesBeforePeak?: number;
  hotelPickupOffsetMinutesBeforePeak?: number;
  seixasPicaozinhoMaxTideMeters?: number;
  caminhoDeMoisesMaxTideMeters?: number;
  vilaPoolsAndMaragogiMaxTideMeters?: number;
  carneirosSandbankMaxTideMeters?: number;
  boaViagemReefPoolsMaxTideMeters?: number;
  carneirosAndItamaracaMaxTideMeters?: number;
  /** Aviso operacional CEMIT / Marinha (ex.: banho em recifes — nunca mar aberto). */
  cemitSharkSafetyNotice?: string;
  parrachosMaxTideMeters?: number;
  baiaDosGolfinhosPipaMaxTideMeters?: number;
  /** Aviso geral de maré/segurança ambiental da praça. */
  safetyNotice?: string;
  pajucaraMilagresMaragogiMaxTideMeters?: number;
  paripueiraAndBarraMaxTideMeters?: number;
  /** Nota operacional de hiper-oferta de guias na praça. */
  hyperSupplyNote?: string;
  galesTaocasBarraGrandeMaxTideMeters?: number;
  /** Cota ICMBio / APA Costa dos Corais e regras de maré. */
  environmentalQuotaNotice?: string;
  /** Salvador — Papa-Gente / Lord Praia do Forte */
  praiaDoFortePapaGenteMaxTideMeters?: number;
  baySailingMaxWindKnots?: number;
  morroCatamaranMaxWaveMeters?: number;
  seaSicknessSafetyNotice?: string;
  /** Porto Seguro — Recife de Fora & Espelho */
  recifeDeForaAndEspelhoMaxTideMeters?: number;
  arraialPitingaMaxTideMeters?: number;
  whaleWatchingSeasonMonths?: readonly number[];
  marineParkDailyQuotaNotice?: string;
  /** Fortaleza — litorais leste/oeste e veleiro */
  flecheirasPoolsMaxTideMeters?: number;
  aguasBelasAndLagoinhaMaxTideMeters?: number;
  sailboatMaxWindKnots?: number;
  urbanBathingNotice?: string;
  /** Jericoacoara — Parna / Pedra Furada */
  pedraFuradaBeachWalkMaxTideMeters?: number;
  litoralOesteBeachDriveMaxTideMeters?: number;
  sunInsidePedraFuradaWindow?: string;
}

export interface DecoyBundleBenchmark4Days {
  tourIdsIncluded: readonly string[];
  baseNetSumBRL: number;
  traditionalAgencySumBRL: number;
  standaloneAvulsoSumBRL: number;
  comboPartialSumBRL: number;
  vipPassportPortalSumBRL: number;
  vipPassportBioSumBRL: number;
  fourthTourMarginalCostPortalBRL: number;
  fourthTourMarginalCostBioBRL: number;
}

export type ScarcityPhaseOverride = 'ESCASSEZ_EXTREMA' | 'ESCASSEZ_ALTA' | 'ESCASSEZ_MODERADA' | 'OFERTA_NORMAL';

export interface MarineSafetyStationReference {
  stationName: string;
  primaryLimitingFactor?: string;
  shelteredCoastOrientation?: string;
  barClosureWindSwKnots: number;
  barClosureWaveMeters: number;
  ilhaDoFarolMaxStayMinutes?: number;
  upwellingWaterTempNotice?: string;
  cruiseShipSurgeWindowMonths?: readonly number[];
  dualOceanFaceNotice?: string;
  /** Cabo Frio — travessia a pé Ilha do Japonês. */
  ilhaDoJaponesWalkMaxTideMeters?: number;
  openSeaPapagaiosMaxWindSwKnots?: number;
  openSeaMaxWaveMeters?: number;
  shelteredCanalNavigationAlwaysSafe?: boolean;
  blueFlagBeachName?: string;
  /** Paraty — maré de sizígia nas ruas de pedra. */
  historicCenterFloodTideMeters?: number;
  openSeaVoltaIlhaMaxWindSwKnots?: number;
  flashFloodSerraRain24hMm?: number;
  shelteredBayAlwaysNavigable?: boolean;
  coastalDualNotice?: string;
}

export interface MountainWeatherReference {
  stationName: string;
  primaryLimitingFactor: string;
  canyonMinVisibilityMeters: number;
  winterFrostWindowMonths: readonly number[];
  vindimaGrapeHarvestWindowMonths: readonly number[];
  antiCommissionShopStopNotice: string;
}

export interface BorderAndHydrologyReference {
  hydrologySource: string;
  normalFlowM3s: number;
  devilThroatClosureFlowM3s: number;
  brLowerWalkwayClosureFlowM3s: number;
  argentinaAcceptedDocs: readonly string[];
  argentinaRejectedDocs: readonly string[];
  minorAuthorizationRule: string;
}

export type CrossBorderHolidayCalendarCode = 'BR' | 'AR' | 'PY';

export interface SafetyAndLogisticsReference {
  marineAuthorityFurnas: string;
  canyonWallMinDistanceMeters: number;
  flashFloodRain24hThresholdMm: number;
  interSubPoloDistancesKm: {
    ouroPretoToTiradentes: number;
    tiradentesToCapitolio: number;
    ouroPretoToCapitolio: number;
  };
  crossSubPoloDayTripForbidden: boolean;
}

export interface CadasturMarketStats {
  totalRegisteredGuides: number;
  eliteDiamondGoldGuides: number;
  monthlyGoogleSearchesAvg: number;
  monthlyGoogleSearchesPeak: number;
  /** Jeri — Cadastur federal escasso; credencial municipal + ICMBio. */
  hybridCredentialingAllowed?: boolean;
  localPermitSource?: string;
}

export interface SeoSearchCluster {
  clusterId: string;
  primaryKeyword: string;
  intent: 'TRANSACIONAL' | 'COMPARATIVO' | 'INFORMATIVO' | 'NAVEGACIONAL';
}

export interface SeoCanonicalRoute {
  routeId: string;
  canonicalPath: string;
  h1Title: string;
  jsonLdTypes: Array<'TouristDestination' | 'FAQPage' | 'BreadcrumbList'>;
  clusters: SeoSearchCluster[];
}

export interface SeoArchitectureLayer {
  layerNumber: number;
  layerName: string;
  clusterCount: number;
  routeCount: number;
  canonicalRoutes: SeoCanonicalRoute[];
}

/** Teto combinado anti-abuso versus agências tradicionais (SPEC §3.7.5 / §3.7.6). */
export const MICRO_SURGE_COMBINED_CEILING = 1.45;

export function calcularMultiplicadorMicroSurgeFinal(seasonalMultiplier: number, surgeMultiplier: number): number {
  return Math.min(MICRO_SURGE_COMBINED_CEILING, seasonalMultiplier * surgeMultiplier);
}

export interface CityMasterConfigBase {
  cityId: string;
  cityName: string;
  stateCode: string;
  metropolitanBelt: readonly string[];
  anchorPageUrl: string;
  cadasturStats: CadasturMarketStats;
  /** Praças com oferta elite muito baixa — amortecedor tarifário (SPEC futuro). */
  hybridCredentialingAllowed?: boolean;
  scarcityPhaseOverride?: ScarcityPhaseOverride;
  scarcityTauMin?: number;
  /** Sudeste rodoviário — sexta como pré-pico de demanda (C2). */
  fridayIsPrePeakWeekend?: boolean;
  /** Búzios — sem escunas lotadas / som alto no catálogo. */
  boutiqueBoatAntiPartyFilter?: boolean;
  /** Cabo Frio — Plano B CF-09 no Canal do Itajuru quando mar aberto fecha. */
  shelteredCanalFallbackAvailable?: boolean;
  /** Paraty & Ilha Grande — lanchas saída 09h00 dez–mar (trovoadas 15h). */
  afternoonSummerStormRule?: boolean;
  /** Paraty — vetor cabeça-d'água Bocaina (PI-06). */
  flashFloodWaterfallLock?: boolean;
  /** Gramado & Canela — contrato sem lojas comissionadas. */
  antiCommissionShopStopGuarantee?: boolean;
  /** Gramado & Canela — sensor neblina < 100 m cânions/Skyglass. */
  fogVisibilitySensorRequired?: boolean;
  /** Foz — alerta D-7/D-1 documentos Mercosul. */
  mercosurBorderCheckRequired?: boolean;
  /** Foz — faixa exclusiva turismo na aduana AR. */
  tourismFastLaneCustomsAdvantage?: boolean;
  /** Foz — sensor Copel vazão > 6.500 m³/s. */
  iguacuRiverFlowSensorRequired?: boolean;
  /** Foz — feriados BR + AR + PY no planejador. */
  crossBorderHolidayCalendar?: readonly CrossBorderHolidayCalendarCode[];
  /** MG — DelFurnas 50 m + cabeça-d'água 30 mm. */
  geotechnicalCanyonSafetyProtocol?: boolean;
  /** Ouro Preto — drop-off no topo. */
  topDownDropOffRequired?: boolean;
  tideStationReference?: TideStationReference;
  marineSafetyStationReference?: MarineSafetyStationReference;
  mountainWeatherReference?: MountainWeatherReference;
  borderAndHydrologyReference?: BorderAndHydrologyReference;
  safetyAndLogisticsReference?: SafetyAndLogisticsReference;
  decoyBundleBenchmark4Days: DecoyBundleBenchmark4Days;
  climatologicalNormals60YearsINMET: MonthlyClimateNorm[];
  hotelPickupPods: HotelPickupPod[];
  microSurgeCombinedCeiling: number;
  microSurgeFormula: string;
  microSurgeEvents: MicroSurgeEvent[];
  mandatoryClosuresAndLocks: MandatoryClosureLock[];
  seoArchitecture10Layers: SeoArchitectureLayer[];
  toursCatalog: TourCatalogItem[];
}