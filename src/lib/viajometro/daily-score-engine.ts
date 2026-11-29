import {
  ARGENTINA_FIXED_HOLIDAYS,
  BR_REFERENCE_4DAYS_TRIP_BRL,
  CITY_REGIONAL_HOLIDAYS,
  PARAGUAY_FIXED_HOLIDAYS,
} from "@/data/viajometro/external-intelligence";
import type {
  BiomeType,
  CityMicroSurgeRule,
  MonthNumber,
  SeasonalPhenomenon,
  TideStationProfile,
  ViajometroCityModel,
  WeekdayClosureRule,
} from "@/data/viajometro/types";
import { getBiomePresentation } from "./biome-adapter";
import {
  MONTH_NAMES_FULL,
  MONTH_NAMES_SHORT,
  getMonthRecord,
  matchesBudgetFilter,
  type PersonalizedScoreFilters,
} from "./city-adapter";
import type { LiveDailyForecast } from "./live-weather-service";

/** Ciclo sinódico astronômico real da Lua (em dias) */
const SYNODIC_MONTH_DAYS = 29.530588853;
/** Ciclo anomalístico lunar (perigeu → perigeu) */
const ANOMALISTIC_MONTH_DAYS = 27.55455;
/** Referência astronômica oficial de Lua Nova: 06/01/2000 18:14 UTC */
const KNOWN_NEW_MOON_UTC_MS = Date.UTC(2000, 0, 6, 18, 14, 0);
/** Referência recente de perigeu lunar para modular amplitude N2 */
const KNOWN_PERIGEE_UTC_MS = Date.UTC(2026, 10, 24, 14, 0, 0);
const MS_PER_DAY = 86_400_000;

export type ScoreTier = "ouro" | "prata" | "bronze" | "economico";
export type TideWindowStatus = "SPRING_IDEAL" | "TRANSITION" | "NEAP_HIGH";
export type PillarId = "clima" | "fenomenos" | "bolso" | "logistica" | "perfil";

export interface PillarItem {
  id: PillarId;
  label: string;
  emoji: string;
  score: number;
  weightPct: number;
  shortReason: string;
}

export interface FivePillarBreakdown {
  pillars: PillarItem[];
  weightsLabel: string | null;
  weightedExactScore: number;
  finalScore: number;
}

export interface PodiumBadgeMeta {
  tier: ScoreTier;
  medal: string;
  label: string;
  shortAction: string;
  badgeClass: string;
  calendarCellClass: string;
  calendarRangeClass: string;
  panelWrapperClass: string;
  scoreTextClass: string;
  pillOutlineClass: string;
  dotClass: string;
  canvasColor: string;
}

export interface LunarPhaseInfo {
  ageDays: number;
  phaseName: string;
  emoji: string;
  tideStatus: TideWindowStatus;
  /** Verdadeiro quando a baixa-mar diurna atende os recifes/piscinas naturais */
  isIdealLowTide: boolean;
  shortLabel: string;
  friendlyTip: string;
}

export interface PreciseTideInfo extends LunarPhaseInfo {
  stationName: string;
  regime: "MACROMARE" | "MESOMARE" | "MICROMARE";
  daytimeLowM: number;
  daytimeLowTime: string;
  isPrimeDaytimeWindow: boolean;
  dailyHighM: number;
  dailyHighTime: string;
  attractionName: string | null;
  attractionMaxTideM: number | null;
  meetsAttractionLimit: boolean;
  floodAlert: boolean;
}

export interface DailyScoreResult {
  isoDate: string;
  year: number;
  month: MonthNumber;
  day: number;
  weekday: number;
  score: number;
  exactScore: number;
  tier: ScoreTier;
  tierLabel: string;
  microIcon: string;
  lunar: LunarPhaseInfo | null;
  preciseTide: PreciseTideInfo | null;
  holidayName: string | null;
  crossBorderHolidayName: string | null;
  weekdayRule: WeekdayClosureRule | null;
  activeEvents: CityMicroSurgeRule[];
  activePhenomena: SeasonalPhenomenon[];
  effectiveMultiplier: number;
  liveForecast: LiveDailyForecast | null;
  pillars: FivePillarBreakdown;
  shortHeadline: string;
  friendlyInsight: string;
}

export interface LiveWeatherTripSummary {
  daysCovered: number;
  avgTempMinC: number;
  avgTempMaxC: number;
  totalPrecipitationMm: number;
  maxPrecipitationProbPct: number;
  maxWindKnots: number;
  maxWaveHeightM: number | null;
  maxUvIndex: number;
  roughSeaAlert: string | null;
  dominantCondition: string;
}

export interface DateRangeSummary {
  startIso: string;
  endIso: string;
  daysCount: number;
  nightsCount: number;
  averageScore: number;
  averageExactScore: number;
  effectiveCostBRL: number;
  estimatedTripTotalBRL: number;
  effectiveMultiplier: number;
  matchReason: string | null;
  tier: ScoreTier;
  tierLabel: string;
  ouroDaysCount: number;
  prataDaysCount: number;
  bronzeDaysCount: number;
  economicoDaysCount: number;
  idealLowTideDaysCount: number;
  floodAlertDaysCount: number;
  bestLunarDay: DailyScoreResult | null;
  dominantLunar: LunarPhaseInfo | null;
  bestPreciseTide: PreciseTideInfo | null;
  holidays: Array<{ isoDate: string; name: string }>;
  weekdayAlerts: Array<{ shortTag: string; friendlyNote: string }>;
  activeEvents: CityMicroSurgeRule[];
  activePhenomena: SeasonalPhenomenon[];
  durationAdvisory: string | null;
  liveWeatherSummary: LiveWeatherTripSummary | null;
  pillars: FivePillarBreakdown;
  primaryMonth: MonthNumber;
  tempMinC: number;
  tempMaxC: number;
  rainfallMm: number;
  headline: string;
  friendlyParagraph: string;
  needsPlanB: boolean;
  days: DailyScoreResult[];
}

export interface CityQuickShortcut {
  id: "best-overall" | "best-value" | "lowest-price";
  label: string;
  emoji: string;
  month: MonthNumber;
  year: number;
  monthLabel: string;
  score: number;
  hint: string;
}

export interface MonthPillarEvaluation {
  city: ViajometroCityModel;
  month: MonthNumber;
  score: number;
  exactScore: number;
  effectiveCostBRL: number;
  estimatedTripTotalBRL: number;
  matchReason: string | null;
  activePhenomena: SeasonalPhenomenon[];
  pillars: FivePillarBreakdown;
}

export function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseIsoParts(iso: string): {
  year: number;
  month: MonthNumber;
  day: number;
} {
  const [y, m, d] = iso.split("-").map(Number);
  return {
    year: y,
    month: Math.min(12, Math.max(1, m)) as MonthNumber,
    day: d,
  };
}

function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, val));
}

function formatHourDecimal(hourDec: number): string {
  const wrapped = ((hourDec % 24) + 24) % 24;
  let hh = Math.floor(wrapped);
  let mm = Math.round((wrapped - hh) * 60);
  if (mm >= 60) {
    mm = 0;
    hh = (hh + 1) % 24;
  }
  return `${String(hh).padStart(2, "0")}h${String(mm).padStart(2, "0")}`;
}

function resolveMoonPhaseMeta(ageDays: number): {
  phaseName: string;
  emoji: string;
} {
  if (ageDays < 1.85 || ageDays >= 27.68) {
    return { phaseName: "Lua Nova", emoji: "🌑" };
  }
  if (ageDays < 5.54) return { phaseName: "Lua Crescente", emoji: "🌒" };
  if (ageDays < 9.23) return { phaseName: "Quarto Crescente", emoji: "🌓" };
  if (ageDays < 12.92) return { phaseName: "Crescente Gibosa", emoji: "🌔" };
  if (ageDays < 16.61) return { phaseName: "Lua Cheia", emoji: "🌕" };
  if (ageDays < 20.3) return { phaseName: "Minguante Gibosa", emoji: "🌖" };
  if (ageDays < 23.99) return { phaseName: "Quarto Minguante", emoji: "🌗" };
  return { phaseName: "Lua Minguante", emoji: "🌘" };
}

/**
 * Fallback astronômico genérico mantido por compatibilidade.
 */
export function calculateLunarPhase(
  year: number,
  month: number,
  day: number
): LunarPhaseInfo {
  const targetUtc = Date.UTC(year, month - 1, day, 12, 0, 0);
  const diffDays = (targetUtc - KNOWN_NEW_MOON_UTC_MS) / MS_PER_DAY;
  const ageDays =
    ((diffDays % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;

  const halfCycle = SYNODIC_MONTH_DAYS / 2;
  const distToNewMoon = Math.min(ageDays, SYNODIC_MONTH_DAYS - ageDays);
  const distToFullMoon = Math.abs(ageDays - halfCycle);
  const minSyzygyDistance = Math.min(distToNewMoon, distToFullMoon);
  const { phaseName, emoji } = resolveMoonPhaseMeta(ageDays);

  if (minSyzygyDistance <= 3.2) {
    return {
      ageDays,
      phaseName,
      emoji,
      tideStatus: "SPRING_IDEAL",
      isIdealLowTide: true,
      shortLabel: "Maré Baixa Ideal",
      friendlyTip: `${emoji} ${phaseName}: maré bem baixinha e sequinha (ideal para ver os peixinhos nas piscinas naturais!).`,
    };
  }

  if (minSyzygyDistance <= 5.2) {
    return {
      ageDays,
      phaseName,
      emoji,
      tideStatus: "TRANSITION",
      isIdealLowTide: false,
      shortLabel: "Maré Intermediária",
      friendlyTip: `${emoji} ${phaseName}: maré gostosa para praia, passeios de barco e banho de mar calmo.`,
    };
  }

  return {
    ageDays,
    phaseName,
    emoji,
    tideStatus: "NEAP_HIGH",
    isIdealLowTide: false,
    shortLabel: "Maré Mais Alta",
    friendlyTip: `${emoji} ${phaseName} (maré morta): as piscinas naturais ficam mais fundas — dia perfeito para praias abertas, passeios de buggy e mirantes!`,
  };
}

/**
 * Motor maregráfico multi-harmônico calibrado por porto (DHN):
 * combina M2, S2, modulação elíptica N2 e desigualdade diurna K1/O1 em passo de 15 min
 * para determinar altura e horário reais da baixa-mar diurna e preamar máxima.
 */
export function calculatePreciseDailyTide(
  profile: TideStationProfile,
  year: number,
  month: number,
  day: number
): PreciseTideInfo {
  // Meia-noite local BRT (UTC-3) expressa em epoch UTC ms
  const midnightLocalMs = Date.UTC(year, month - 1, day, 3, 0, 0);
  const middayMs = midnightLocalMs + 12 * 3600_000;
  const ageDays =
    (((middayMs - KNOWN_NEW_MOON_UTC_MS) / MS_PER_DAY) % SYNODIC_MONTH_DAYS +
      SYNODIC_MONTH_DAYS) %
    SYNODIC_MONTH_DAYS;
  const { phaseName, emoji } = resolveMoonPhaseMeta(ageDays);

  const z0 = (profile.meanSpringLowM + profile.meanSpringHighM) / 2;
  const springHalfRange = (profile.meanSpringHighM - profile.meanSpringLowM) / 2;
  const semidiurnalDiff = Math.max(0.05, z0 - profile.meanNeapLowM);
  const ampM2 = (springHalfRange + semidiurnalDiff) / 2;
  const ampS2 = Math.max(0.05, (springHalfRange - semidiurnalDiff) / 2);
  const ampN2 = ampM2 * 0.08;
  const ampDiurnal = profile.diurnalInequalityM;

  const refLowHour =
    profile.baseMorningSpringLowHour +
    profile.phaseLagHours +
    profile.tideOffsetMin / 60;

  let daytimeLowM = 99;
  let daytimeLowHour = refLowHour;
  let dailyHighM = -99;
  let dailyHighHour = 12;

  for (let step = 0; step <= 95; step += 1) {
    const localHour = step * 0.25;
    const tMs = midnightLocalMs + localHour * 3600_000;
    const daysSinceNew = (tMs - KNOWN_NEW_MOON_UTC_MS) / MS_PER_DAY;
    const daysSincePerigee = (tMs - KNOWN_PERIGEE_UTC_MS) / MS_PER_DAY;

    const psiSynodic = (2 * Math.PI * daysSinceNew) / SYNODIC_MONTH_DAYS;
    const psiAnomalistic = (2 * Math.PI * daysSincePerigee) / ANOMALISTIC_MONTH_DAYS;

    const thetaS2 = ((2 * Math.PI) / 12.0) * (localHour - refLowHour) + Math.PI;
    const thetaM2 = thetaS2 - 2 * psiSynodic;
    const thetaN2 = thetaM2 - psiAnomalistic;
    const thetaDiurnal =
      ((2 * Math.PI) / 24.0) * (localHour - refLowHour + 2.2) - psiSynodic;

    const rawLevel =
      z0 +
      ampM2 * 0.92 * Math.cos(thetaM2) +
      ampN2 * Math.cos(thetaN2) +
      ampS2 * Math.cos(thetaS2) +
      ampDiurnal * Math.cos(thetaDiurnal);
    const heightM = Math.max(0, rawLevel);

    if (heightM > dailyHighM) {
      dailyHighM = heightM;
      dailyHighHour = localHour;
    }

    if (localHour >= 6.0 && localHour <= 17.5 && heightM < daytimeLowM) {
      daytimeLowM = heightM;
      daytimeLowHour = localHour;
    }
  }

  const lowRounded = Number(daytimeLowM.toFixed(2));
  const highRounded = Number(dailyHighM.toFixed(2));
  const daytimeLowTime = formatHourDecimal(daytimeLowHour);
  const dailyHighTime = formatHourDecimal(dailyHighHour);
  const isPrimeDaytimeWindow = daytimeLowHour >= 7.5 && daytimeLowHour <= 14.5;

  const limit = profile.attractionMaxTideM ?? 0.4;
  const meetsAttractionLimit = profile.dependsOnLowTide
    ? lowRounded <= limit && daytimeLowHour >= 6.5 && daytimeLowHour <= 16.5
    : profile.attractionMaxTideM !== null
      ? lowRounded <= limit
      : false;

  const floodAlert = Boolean(
    profile.dependsOnFloodAlert &&
      profile.historicCenterFloodTideM !== null &&
      highRounded >= profile.historicCenterFloodTideM
  );

  let tideStatus: TideWindowStatus = "NEAP_HIGH";
  if (meetsAttractionLimit && isPrimeDaytimeWindow) {
    tideStatus = "SPRING_IDEAL";
  } else if (
    (meetsAttractionLimit && !isPrimeDaytimeWindow) ||
    lowRounded <= limit + 0.18
  ) {
    tideStatus = "TRANSITION";
  }

  const isIdealLowTide = tideStatus === "SPRING_IDEAL";
  const heightPt = lowRounded.toFixed(1).replace(".", ",");
  const highPt = highRounded.toFixed(1).replace(".", ",");
  const limitPt = limit.toFixed(1).replace(".", ",");

  let shortLabel = "Maré Mais Alta";
  let friendlyTip = "";

  if (profile.dependsOnFloodAlert) {
    shortLabel = floodAlert
      ? `Atenção à maré cheia (${highPt}m)`
      : `Maré tranquila (${highPt}m máx.)`;
    friendlyTip = floodAlert
      ? `${emoji} ${phaseName}: maré alta prevista em torno de ${highPt}m às ${dailyHighTime} — algumas ruas de pedra do Centro Histórico podem formar lâmina d'água, enquanto os passeios de barco seguem normalmente.`
      : `${emoji} ${phaseName}: variação de maré tranquila (${heightPt}m a ${highPt}m) para caminhar no Centro Histórico e embarcar cedo.`;
  } else if (!profile.dependsOnLowTide) {
    shortLabel = profile.attractionName
      ? meetsAttractionLimit
        ? `Travessia a pé livre (${heightPt}m)`
        : `Maré ${heightPt}m às ${daytimeLowTime}`
      : `Maré ${heightPt}m · calma no porto`;
    friendlyTip =
      profile.attractionName && profile.attractionMaxTideM
        ? meetsAttractionLimit
          ? `${emoji} ${phaseName}: maré de ${heightPt}m às ${daytimeLowTime} (${profile.stationName}) — ótimo horário para ${profile.attractionName}.`
          : `${emoji} ${phaseName}: maré mínima diurna em ${heightPt}m às ${daytimeLowTime}; para ${profile.attractionName} pode haver apoio rápido de barquinho credenciado.`
        : `${emoji} ${phaseName}: amplitude suave de maré (${heightPt}m a ${highPt}m) — o fator principal para barcos neste destino é vento e altura de ondas.`;
  } else if (isIdealLowTide) {
    shortLabel = `Maré ${heightPt}m às ${daytimeLowTime}`;
    friendlyTip = `${emoji} ${phaseName}: baixa-mar diurna de ${heightPt}m às ${daytimeLowTime} (${profile.stationName}) — excelente para ${profile.attractionName ?? "piscinas naturais"} (ideal até ${limitPt}m).`;
  } else if (tideStatus === "TRANSITION") {
    shortLabel = `Maré ${heightPt}m às ${daytimeLowTime}`;
    friendlyTip =
      meetsAttractionLimit && !isPrimeDaytimeWindow
        ? `${emoji} ${phaseName}: a maré baixa até ${heightPt}m às ${daytimeLowTime}, fora do pico da manhã — vale ajustar o horário do embarque.`
        : `${emoji} ${phaseName}: maré intermediária (${heightPt}m às ${daytimeLowTime}) — ótima para banho de mar, passeios de orla e mirantes.`;
  } else {
    shortLabel = `Maré alta (${heightPt}m)`;
    friendlyTip = `${emoji} ${phaseName}: baixa-mar diurna fica mais alta (~${heightPt}m às ${daytimeLowTime}) — melhor priorizar praias abertas, buggy e roteiros culturais em vez de piscinas naturais rasas.`;
  }

  return {
    ageDays,
    phaseName,
    emoji,
    tideStatus,
    isIdealLowTide,
    shortLabel,
    friendlyTip,
    stationName: profile.stationName,
    regime: profile.regime,
    daytimeLowM: lowRounded,
    daytimeLowTime,
    isPrimeDaytimeWindow,
    dailyHighM: highRounded,
    dailyHighTime,
    attractionName: profile.attractionName,
    attractionMaxTideM: profile.attractionMaxTideM,
    meetsAttractionLimit,
    floodAlert,
  };
}

/** Algoritmo astronômico de Páscoa (Meeus/Jones/Butcher) para qualquer ano */
function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function addUtcDays(date: Date, days: number): string {
  const next = new Date(date.getTime() + days * MS_PER_DAY);
  return toIsoDate(
    next.getUTCFullYear(),
    next.getUTCMonth() + 1,
    next.getUTCDate()
  );
}

const HOLIDAY_CACHE = new Map<number, Map<string, string>>();

/** Retorna mapa de feriados nacionais brasileiros (fixos + móveis) para qualquer ano */
export function getBrazilianHolidaysForYear(year: number): Map<string, string> {
  const cached = HOLIDAY_CACHE.get(year);
  if (cached) return cached;

  const map = new Map<string, string>([
    [toIsoDate(year, 1, 1), "Ano Novo"],
    [toIsoDate(year, 4, 21), "Tiradentes"],
    [toIsoDate(year, 5, 1), "Dia do Trabalho"],
    [toIsoDate(year, 9, 7), "Independência do Brasil"],
    [toIsoDate(year, 10, 12), "Nossa Sra. Aparecida"],
    [toIsoDate(year, 11, 2), "Finados"],
    [toIsoDate(year, 11, 15), "Proclamação da República"],
    [toIsoDate(year, 11, 20), "Consciência Negra"],
    [toIsoDate(year, 12, 25), "Natal"],
    [toIsoDate(year, 12, 31), "Véspera de Réveillon"],
  ]);

  const easter = getEasterDate(year);
  map.set(addUtcDays(easter, -48), "Carnaval");
  map.set(addUtcDays(easter, -47), "Carnaval");
  map.set(addUtcDays(easter, -2), "Sexta-Feira Santa");
  map.set(addUtcDays(easter, 0), "Páscoa");
  map.set(addUtcDays(easter, 60), "Corpus Christi");

  HOLIDAY_CACHE.set(year, map);
  return map;
}

function resolveEasterDatesForYear(year: number) {
  const easter = getEasterDate(year);
  return {
    preCarnivalStart: addUtcDays(easter, -55),
    preCarnivalEnd: addUtcDays(easter, -50),
    carnivalStart: addUtcDays(easter, -49),
    carnivalThuStart: addUtcDays(easter, -50),
    carnivalEnd: addUtcDays(easter, -44),
    carnivalExtendedEnd: addUtcDays(easter, -41),
    holyWeekStart: addUtcDays(easter, -3),
    easterSunday: addUtcDays(easter, 0),
    corpusStart: addUtcDays(easter, 60),
    corpusEnd: addUtcDays(easter, 63),
  };
}

function dayInDdMmRange(
  month: number,
  day: number,
  startD: number,
  startM: number,
  endD: number,
  endM: number
): boolean {
  const md = month * 100 + day;
  const start = startM * 100 + startD;
  const end = endM * 100 + endD;
  if (start <= end) {
    return md >= start && md <= end;
  }
  return md >= start || md <= end;
}

function matchesMicroSurgeRule(
  ruleRaw: string,
  year: number,
  month: MonthNumber,
  day: number,
  weekday: number,
  isoDate: string,
  preciseTide: PreciseTideInfo | null
): boolean {
  const rule = ruleRaw.toLowerCase();
  const easter = resolveEasterDatesForYear(year);

  // 1) Faixas explicitas DD/MM a DD/MM
  const rangeRegex = /(\d{2})\/(\d{2})\s*a\s*(\d{2})\/(\d{2})/g;
  let rangeMatch: RegExpExecArray | null;
  while ((rangeMatch = rangeRegex.exec(rule)) !== null) {
    const [, sd, sm, ed, em] = rangeMatch.map(Number);
    if (dayInDdMmRange(month, day, sd, sm, ed, em)) {
      return true;
    }
  }

  // 2) Datas isoladas DD/MM mencionadas fora de faixas
  const cleanedForSingleDates = rule.replace(
    /\d{2}\/\d{2}\s*a\s*\d{2}\/\d{2}/g,
    ""
  );
  const singleRegex = /\b(\d{2})\/(\d{2})\b/g;
  let singleMatch: RegExpExecArray | null;
  while ((singleMatch = singleRegex.exec(cleanedForSingleDates)) !== null) {
    const d = Number(singleMatch[1]);
    const m = Number(singleMatch[2]);
    if (month === m && day === d) return true;
  }

  // 3) Regras baseadas em Páscoa
  if (rule.includes("anterior ao carnaval")) {
    if (isoDate >= easter.preCarnivalStart && isoDate <= easter.preCarnivalEnd) {
      return true;
    }
  }
  if (rule.includes("prévias")) {
    if ((month === 1 || month === 2) && (weekday === 0 || weekday === 6)) {
      return true;
    }
  }
  if (rule.includes("carnaval")) {
    const start = rule.includes("quinta")
      ? easter.carnivalThuStart
      : easter.carnivalStart;
    const end = rule.includes("sábado pós")
      ? easter.carnivalExtendedEnd
      : easter.carnivalEnd;
    if (isoDate >= start && isoDate <= end) return true;
    if (rule.includes("universitário") && month === 2) return true;
  }
  if (rule.includes("semana santa") || rule.includes("páscoa")) {
    if (isoDate >= easter.holyWeekStart && isoDate <= easter.easterSunday) {
      return true;
    }
  }
  if (rule.includes("corpus christi")) {
    if (isoDate >= easter.corpusStart && isoDate <= easter.corpusEnd) {
      return true;
    }
  }

  // 4) Regras astronômicas de maré extrema
  if (
    (rule.includes("maré") && rule.includes("0,2")) ||
    rule.includes("maré zero")
  ) {
    if (
      preciseTide &&
      preciseTide.daytimeLowM <= 0.22 &&
      preciseTide.isPrimeDaytimeWindow
    ) {
      const requiresWeekend = rule.includes("sáb") || rule.includes("fds");
      if (!requiresWeekend || weekday === 0 || weekday === 6 || weekday === 5) {
        return true;
      }
    }
  }

  // 5) Regras especiais recorrentes do calendário brasileiro
  if (rule.includes("2ª quinta-feira de janeiro")) {
    if (month === 1 && weekday === 4 && day >= 8 && day <= 14) return true;
  }
  if (rule.includes("último fds de julho")) {
    if (month === 7 && day >= 24 && (weekday === 5 || weekday === 6 || weekday === 0)) {
      return true;
    }
  }
  if (rule.includes("2ª quinzena de agosto")) {
    if (month === 8 && day >= 16) return true;
  }
  if (rule.includes("meados de novembro")) {
    if (month === 11 && day >= 12 && day <= 17) return true;
  }
  if (rule.includes("fim out")) {
    if (month === 10 && day >= 24) return true;
  }
  if (rule.includes("dezembro (datas oficiais carnatal)")) {
    if (month === 12 && day >= 4 && day <= 10) return true;
  }
  if (rule.includes("02/07 e julho")) {
    if (month === 7) return true;
  }
  if (rule.includes("janelas de verão")) {
    if ((month === 1 || month === 2) && (weekday === 5 || weekday === 6 || weekday === 0)) {
      return true;
    }
  }
  if (rule.includes("final de jan / junho")) {
    if ((month === 1 && day >= 20) || (month === 6 && day >= 15 && day <= 24)) {
      return true;
    }
  }
  if (rule.includes("nov–abr") || rule.includes("novembro a abril")) {
    if (
      [11, 12, 1, 2, 3, 4].includes(month) &&
      (weekday === 0 || weekday === 3 || weekday === 5 || weekday === 6)
    ) {
      return true;
    }
  }
  if (rule === "junho" || rule.includes("eventos junho")) {
    if (month === 6) return true;
  }
  if (rule === "julho") {
    if (month === 7) return true;
  }
  if (rule === "agosto") {
    if (month === 8 && day >= 8 && day <= 18) return true;
  }
  if (rule.includes("março +")) {
    if (month === 3 && day >= 18 && day <= 28) return true;
  }
  if (rule.includes("setembro a novembro")) {
    if ([9, 10, 11].includes(month) && (weekday === 5 || weekday === 6 || weekday === 0)) {
      return true;
    }
  }

  return false;
}

function phenomenonMatchesDay(
  phenom: SeasonalPhenomenon,
  month: MonthNumber,
  day: number
): boolean {
  if (phenom.exactWindow) {
    const w = phenom.exactWindow;
    return dayInDdMmRange(
      month,
      day,
      w.startDay,
      w.startMonth,
      w.endDay,
      w.endMonth
    );
  }
  return phenom.months.includes(month);
}

export function getScoreTier(score: number): {
  tier: ScoreTier;
  label: string;
} {
  if (score >= 88) return { tier: "ouro", label: "Ouro" };
  if (score >= 75) return { tier: "prata", label: "Prata" };
  if (score >= 62) return { tier: "bronze", label: "Bronze" };
  return { tier: "economico", label: "Mais tranquilo" };
}

export function getPodiumBadgeMeta(score: number): PodiumBadgeMeta {
  const { tier } = getScoreTier(score);

  if (tier === "ouro") {
    return {
      tier: "ouro",
      medal: "🥇",
      label: "Ouro",
      shortAction: "Época de ouro para ir!",
      badgeClass: "bv-podium-ouro shadow-sm",
      calendarCellClass:
        "bg-amber-50 text-amber-950 border-amber-300/90 hover:bg-amber-100 hover:border-amber-500",
      calendarRangeClass: "bg-amber-200/85 text-amber-950 border-amber-400",
      panelWrapperClass:
        "border-amber-300 bg-gradient-to-b from-amber-50/90 to-white",
      scoreTextClass: "text-amber-700",
      pillOutlineClass:
        "border-amber-300 bg-amber-50 text-amber-950 hover:border-amber-500",
      dotClass: "bg-amber-600",
      canvasColor: "#b07d16",
    };
  }

  if (tier === "prata") {
    return {
      tier: "prata",
      medal: "🥈",
      label: "Prata",
      shortAction: "Ótima escolha para viajar",
      badgeClass: "bv-podium-prata shadow-sm",
      calendarCellClass:
        "bg-slate-50 text-slate-900 border-slate-300/90 hover:bg-slate-100 hover:border-slate-500",
      calendarRangeClass: "bg-slate-200/90 text-slate-950 border-slate-400",
      panelWrapperClass:
        "border-slate-300 bg-gradient-to-b from-slate-50/90 to-white",
      scoreTextClass: "text-slate-700",
      pillOutlineClass:
        "border-slate-300 bg-slate-50 text-slate-900 hover:border-slate-500",
      dotClass: "bg-slate-500",
      canvasColor: "#5b697c",
    };
  }

  if (tier === "bronze") {
    return {
      tier: "bronze",
      medal: "🥉",
      label: "Bronze",
      shortAction: "Boa data com pequenos ajustes",
      badgeClass: "bv-podium-bronze shadow-sm",
      calendarCellClass:
        "bg-orange-50 text-orange-950 border-orange-200/95 hover:bg-orange-100 hover:border-orange-400",
      calendarRangeClass: "bg-orange-200/85 text-orange-950 border-orange-400",
      panelWrapperClass:
        "border-orange-200 bg-gradient-to-b from-orange-50/85 to-white",
      scoreTextClass: "text-orange-800",
      pillOutlineClass:
        "border-orange-200 bg-orange-50 text-orange-950 hover:border-orange-400",
      dotClass: "bg-orange-600",
      canvasColor: "#9a5428",
    };
  }

  return {
    tier: "economico",
    medal: "🛡️",
    label: "Mais tranquilo",
    shortAction: "Tarifas mais baixas + Plano B",
    badgeClass: "bv-podium-economico shadow-sm",
    calendarCellClass:
      "bg-sky-50 text-sky-950 border-sky-200/90 hover:bg-sky-100 hover:border-sky-400",
    calendarRangeClass: "bg-sky-200/85 text-sky-950 border-sky-400",
    panelWrapperClass:
      "border-sky-200 bg-gradient-to-b from-sky-50/90 to-white",
    scoreTextClass: "bv-text-cool",
    pillOutlineClass:
      "border-sky-200 bg-sky-50 text-sky-950 hover:border-sky-400",
    dotClass: "bg-blue-600",
    canvasColor: "#2563eb",
  };
}

interface PillarWeights {
  clima: number;
  fenomenos: number;
  bolso: number;
  logistica: number;
  perfil: number;
  label: string | null;
}

function getPillarWeights(filters: PersonalizedScoreFilters): PillarWeights {
  let clima = 34;
  let fenomenos = 20;
  let bolso = 16;
  let logistica = 14;
  let perfil = 16;
  const labels: string[] = [];

  if (filters.budget === "economico") {
    bolso += 12;
    clima -= 5;
    fenomenos -= 4;
    perfil -= 3;
    labels.push("foco em economia");
  } else if (filters.budget === "conforto") {
    perfil += 6;
    clima += 2;
    bolso -= 8;
    labels.push("foco em conforto");
  } else if (filters.budget === "padrao") {
    bolso += 3;
    clima -= 3;
  }

  if (filters.companion === "casal") {
    perfil += 6;
    fenomenos += 2;
    clima -= 4;
    logistica -= 4;
    labels.push("roteiro de casal");
  } else if (filters.companion === "familia") {
    perfil += 8;
    logistica += 4;
    clima -= 6;
    fenomenos -= 6;
    labels.push("foco em família");
  } else if (filters.companion === "melhor_idade") {
    perfil += 10;
    logistica += 4;
    clima -= 6;
    fenomenos -= 5;
    bolso -= 3;
    labels.push("ritmo leve 60+");
  } else if (filters.companion === "solo") {
    perfil += 5;
    bolso += 3;
    logistica -= 4;
    clima -= 4;
    labels.push("viagem solo");
  }

  if (filters.comfort && filters.comfort !== "todos") {
    perfil += 12;
    logistica += 3;
    clima -= 6;
    fenomenos -= 5;
    bolso -= 4;
    labels.push("acessibilidade prioritária");
  }

  // Normaliza soma exata para 100 mantendo inteiros limpos
  const sum = clima + fenomenos + bolso + logistica + perfil;
  if (sum !== 100) {
    clima += 100 - sum;
  }

  return {
    clima,
    fenomenos,
    bolso,
    logistica,
    perfil,
    label: labels.length > 0 ? `Personalizado (${labels.join(" · ")})` : null,
  };
}

function computeProfilePillarScore(
  city: ViajometroCityModel,
  month: MonthNumber,
  filters: PersonalizedScoreFilters
): { score: number; reason: string; matchReason: string | null } {
  const s = city.profileScores;
  const a = city.accessibilitySummary;
  const monthRec = getMonthRecord(city, month);
  const seaTemp = monthRec.meanSeaWaterTempC ?? 26;

  // Base neutra combinando versatilidade geral + conforto real dos passeios
  let base =
    ((s.coupleRomantic + s.familyWithBabiesKids + s.cultureHistoryGastro) / 15) *
      62 +
    (a.comfortScoreFamily * 0.22 + a.comfortScoreSeniors * 0.16);
  let reason = `${a.airConditionedCount} de ${a.totalTours} passeios com climatização e boa estrutura.`;
  let matchReason: string | null = null;

  if (filters.companion === "casal") {
    base = s.coupleRomantic * 18.2 + a.comfortScorePregnancy * 0.1;
    reason = `Nota ${s.coupleRomantic.toFixed(1).replace(".", ",")}/5 para experiências românticas e de charme.`;
    if (s.coupleRomantic >= 4.88) matchReason = "💑 Perfeito para Casal";
  } else if (filters.companion === "familia") {
    const warmWaterBonus =
      city.biome === "litoral" && seaTemp < 21 ? -6 : city.biome === "litoral" ? 3 : 0;
    base =
      s.familyWithBabiesKids * 14.5 +
      a.comfortScoreFamily * 0.28 +
      warmWaterBonus;
    reason =
      city.biome === "litoral" && seaTemp < 21
        ? `Bom para famílias (${a.pregnancySafeCount}/${a.totalTours} passeios leves), com água do mar mais fria (${seaTemp}°C).`
        : `${a.pregnancySafeCount} de ${a.totalTours} passeios sem tranco forte e ótima recepção infantil.`;
    if (s.familyWithBabiesKids >= 4.2 && warmWaterBonus >= 0) {
      matchReason = "👨‍👩‍👧‍👦 Alta afinidade Família";
    }
  } else if (filters.companion === "melhor_idade") {
    base =
      s.seniorsReducedMobility * 13 +
      a.comfortScoreSeniors * 0.34 +
      (a.noBoatLadderCount / Math.max(1, a.totalTours)) * 12;
    reason = `${a.noBoatLadderCount} de ${a.totalTours} passeios sem escada de barco e ${a.airConditionedCount} com ar-condicionado.`;
    if (a.comfortScoreSeniors >= 74) matchReason = "🌿 Ritmo leve ideal 60+";
  } else if (filters.companion === "solo") {
    base = s.soloFriends * 21.5 + a.weatherProofCount * 1.8;
    reason = `Excelente mix de aventura, cultura e passeios fáceis de encaixar sozinho ou em grupo.`;
    if (s.soloFriends >= 2.75) matchReason = "🎒 Ótimo para Solo & Amigos";
  }

  // Camada de filtro explícito de Conforto & Acessibilidade
  if (filters.comfort === "ritmo_leve") {
    const airRatio = (a.airConditionedCount / Math.max(1, a.totalTours)) * 100;
    const lightRatio = (a.lightEffortCount / Math.max(1, a.totalTours)) * 100;
    base = base * 0.42 + (a.comfortScoreSeniors * 0.45 + airRatio * 0.3 + lightRatio * 0.25) * 0.58;
    reason = `${a.airConditionedCount}/${a.totalTours} passeios climatizados e ${a.lightEffortCount} de ritmo leve.`;
    if (a.comfortScoreSeniors >= 75) matchReason = "🚐 Alto conforto & ar-condicionado";
  } else if (filters.comfort === "sem_escadas") {
    const noLadderPct = (a.noBoatLadderCount / Math.max(1, a.totalTours)) * 100;
    const flatPct = (a.flatTerrainCount / Math.max(1, a.totalTours)) * 100;
    base = base * 0.38 + (noLadderPct * 0.58 + flatPct * 0.42) * 0.62;
    reason = `${a.noBoatLadderCount} de ${a.totalTours} passeios sem escada de barco e ${a.flatTerrainCount} em piso firme.`;
    if (noLadderPct >= 75) matchReason = "🚶 Maioria sem escadas / areia fofa";
  } else if (filters.comfort === "gestante") {
    base = base * 0.36 + a.comfortScorePregnancy * 0.64;
    reason = `${a.pregnancySafeCount} de ${a.totalTours} passeios sem vibração excessiva de lancha/buggy.`;
    if (a.comfortScorePregnancy >= 78) matchReason = "🤰 Passeios suaves para gestantes";
  } else if (filters.comfort === "cadeirante") {
    base = base * 0.3 + a.comfortScoreWheelchair * 0.7;
    reason = `${a.wheelchairTotalCount} passeio(s) com acessibilidade total e ${a.wheelchairPartialCount} com apoio.`;
    if (a.wheelchairTotalCount >= 5) matchReason = "♿ Boa acessibilidade confirmada";
  }

  const selectedTripTypes = filters.tripTypes ?? [];
  if (selectedTripTypes.length > 0) {
    const matchedCount = selectedTripTypes.filter((t) =>
      city.tripTypes.includes(t)
    ).length;
    const matchRatio = matchedCount / selectedTripTypes.length;
    if (matchedCount === selectedTripTypes.length && selectedTripTypes.length > 1) {
      base += 8;
      matchReason = matchReason
        ? `${matchReason} · ${matchedCount}/${selectedTripTypes.length} estilos`
        : `🎯 Combina todos os ${matchedCount} estilos escolhidos`;
    } else if (matchedCount > 0) {
      base += matchRatio * 4;
      if (selectedTripTypes.length > 1 && !matchReason) {
        matchReason = `🎯 Combina ${matchedCount} de ${selectedTripTypes.length} estilos`;
      }
    } else {
      base -= 10;
    }
  }

  return {
    score: Number(clamp(base, 36, 98.5).toFixed(1)),
    reason,
    matchReason,
  };
}

function computePocketPillarScore(
  city: ViajometroCityModel,
  month: MonthNumber,
  effectiveMultiplier: number,
  filters: PersonalizedScoreFilters
): {
  score: number;
  effectiveToursCostBRL: number;
  estimatedTripTotalBRL: number;
  reason: string;
} {
  const monthRec = getMonthRecord(city, month);
  const seasonalMult =
    monthRec.seasonalMultiplier ??
    (monthRec.season === "alta" ? 1.28 : monthRec.season === "baixa" ? 0.85 : 1);
  const ratioChange = effectiveMultiplier / Math.max(0.5, seasonalMult);

  const toursCost = Math.round(city.baseCostBRL * effectiveMultiplier);
  const baseTotal =
    monthRec.estimatedTotal4DaysBRL ?? city.costBenchmark.estimatedTrip4DaysBRL;
  const estimatedTripTotalBRL = Math.round(
    baseTotal * (0.4 + 0.6 * ratioChange)
  );

  // Compara custo da viagem estimada de 4 dias (casal) com referência nacional + economia real do Passaporte VIP
  const deltaRatio =
    (BR_REFERENCE_4DAYS_TRIP_BRL - estimatedTripTotalBRL) /
    BR_REFERENCE_4DAYS_TRIP_BRL;
  const vipEfficiencyBonus = Math.min(
    7,
    (city.costBenchmark.vipSavingsVsAgencyBRL / 550) * 4.5
  );
  let score = 77 + deltaRatio * 46 + vipEfficiencyBonus;

  if (monthRec.season === "baixa" && effectiveMultiplier <= 1.05) {
    score += 7;
  } else if (effectiveMultiplier >= 1.38) {
    score -= 9;
  }

  if (filters.budget === "conforto") {
    // Em estilo Conforto/Premium, valoriza estrutura e economia percentual sem punir hotéis superiores
    score = 72 + Math.min(18, (city.costBenchmark.vipSavingsVsAgencyBRL / 550) * 10);
  }

  const savingsPct = Math.round(
    (city.costBenchmark.vipSavingsVsAgencyBRL /
      Math.max(1, city.costBenchmark.traditionalAgency4DaysBRL)) *
      100
  );

  const reason =
    effectiveMultiplier >= 1.35
      ? `Alta temporada/feriado (+${Math.round((effectiveMultiplier - 1) * 100)}% na procura) · estime ~R$ ${estimatedTripTotalBRL.toLocaleString("pt-BR")} (4 dias).`
      : monthRec.season === "baixa" && effectiveMultiplier <= 1.05
        ? `Tarifas amigáveis (~R$ ${estimatedTripTotalBRL.toLocaleString("pt-BR")} p/ 4 dias) e até ${savingsPct}% abaixo das agências.`
        : `Equilíbrio de tarifa (~R$ ${estimatedTripTotalBRL.toLocaleString("pt-BR")} p/ 4 dias · economia média de ${savingsPct}% em passeios).`;

  return {
    score: Number(clamp(score, 36, 98).toFixed(1)),
    effectiveToursCostBRL: toursCost,
    estimatedTripTotalBRL,
    reason,
  };
}

function buildFivePillarBreakdown(params: {
  biome?: BiomeType;
  climaScore: number;
  climaReason: string;
  fenomenosScore: number;
  fenomenosReason: string;
  bolsoScore: number;
  bolsoReason: string;
  logisticaScore: number;
  logisticaReason: string;
  perfilScore: number;
  perfilReason: string;
  filters: PersonalizedScoreFilters;
}): FivePillarBreakdown {
  const biomeMeta = getBiomePresentation(params.biome ?? "litoral");
  const w = getPillarWeights(params.filters);
  const weightedExact = Number(
    clamp(
      (params.climaScore * w.clima +
        params.fenomenosScore * w.fenomenos +
        params.bolsoScore * w.bolso +
        params.logisticaScore * w.logistica +
        params.perfilScore * w.perfil) /
        100,
      36,
      98.8
    ).toFixed(1)
  );

  return {
    pillars: [
      {
        id: "clima",
        label: "Clima & Bioma",
        emoji: "☀️",
        score: Math.round(params.climaScore),
        weightPct: w.clima,
        shortReason: params.climaReason,
      },
      {
        id: "fenomenos",
        label: biomeMeta.pillarFullLabel,
        emoji: biomeMeta.pillarEmoji,
        score: Math.round(params.fenomenosScore),
        weightPct: w.fenomenos,
        shortReason: params.fenomenosReason,
      },
      {
        id: "bolso",
        label: "Bolso & Custo-Benefício",
        emoji: "💰",
        score: Math.round(params.bolsoScore),
        weightPct: w.bolso,
        shortReason: params.bolsoReason,
      },
      {
        id: "logistica",
        label: "Movimento & Logística",
        emoji: "🗓️",
        score: Math.round(params.logisticaScore),
        weightPct: w.logistica,
        shortReason: params.logisticaReason,
      },
      {
        id: "perfil",
        label: "Perfil & Conforto",
        emoji: "✨",
        score: Math.round(params.perfilScore),
        weightPct: w.perfil,
        shortReason: params.perfilReason,
      },
    ],
    weightsLabel: w.label,
    weightedExactScore: weightedExact,
    finalScore: Math.round(weightedExact),
  };
}

/**
 * Calcula o Score Diário Real em 5 Pilares (0 a 100) integrando:
 * 1) Climatologia histórica INMET + temperatura da água + vazão + Previsão Real 14d (Open-Meteo);
 * 2) Tábua de Marés multi-harmônica calibrada por porto DHN + fenômenos naturais;
 * 3) Eventos locais (`microSurgeEvents`) respeitando o teto 1,45x;
 * 4) Feriados do Brasil, Argentina e Paraguai + regras por dia da semana;
 * 5) Perfil de quem viaja + conforto/acessibilidade real dos passeios.
 */
export function calculateDailyScore(
  city: ViajometroCityModel,
  year: number,
  month: MonthNumber,
  day: number,
  filters: PersonalizedScoreFilters = {
    companion: "todos",
    budget: "todos",
    comfort: "todos",
  },
  liveForecast: LiveDailyForecast | null = null
): DailyScoreResult {
  const isoDate = toIsoDate(year, month, day);
  const mmdd = `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const weekday = new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();
  const monthRecord = getMonthRecord(city, month);

  // 1) Maré calibrada por porto DHN
  const preciseTide = city.tideProfile
    ? calculatePreciseDailyTide(city.tideProfile, year, month, day)
    : null;
  const lunar: LunarPhaseInfo | null = preciseTide;

  // 2) Eventos locais (`microSurgeEvents`) e feriados (BR + regionais + AR/PY)
  const brHolidays = getBrazilianHolidaysForYear(year);
  const regionalHoliday = CITY_REGIONAL_HOLIDAYS[city.slug]?.[mmdd] ?? null;
  const holidayName = brHolidays.get(isoDate) ?? regionalHoliday;

  let crossBorderHolidayName: string | null = null;
  if (city.crossBorderHolidays.includes("AR")) {
    crossBorderHolidayName = ARGENTINA_FIXED_HOLIDAYS[mmdd] ?? null;
  }
  if (!crossBorderHolidayName && city.crossBorderHolidays.includes("PY")) {
    crossBorderHolidayName = PARAGUAY_FIXED_HOLIDAYS[mmdd] ?? null;
  }

  const activeEvents = city.microSurgeEvents.filter((ev) =>
    matchesMicroSurgeRule(
      ev.periodRule,
      year,
      month,
      day,
      weekday,
      isoDate,
      preciseTide
    )
  );
  const maxSurgeMultiplier = activeEvents.reduce(
    (max, ev) => Math.max(max, ev.surgeMultiplier),
    1
  );
  const baseSeasonal =
    monthRecord.seasonalMultiplier ??
    (monthRecord.season === "alta"
      ? 1.28
      : monthRecord.season === "baixa"
        ? 0.85
        : 1);
  const effectiveMultiplier = Number(
    Math.min(1.45, baseSeasonal * maxSurgeMultiplier).toFixed(2)
  );

  // 3) Fenômenos naturais e eventos culturais ativos no dia
  const activePhenomena = city.phenomenaWindows
    .filter((ph) => phenomenonMatchesDay(ph, month, day))
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "positive" ? -1 : 1;
      return b.scoreBonus - a.scoreBonus;
    });

  // 4) Fechamentos de dia da semana
  const weekdayRule =
    city.weekdayClosures.find((rule) => rule.weekdays.includes(weekday)) ?? null;

  // --- PILAR 1: CLIMA & BIOMA ---
  let climaScore = monthRecord.exactBaseScore;
  let climaReason = monthRecord.biomeConditionLabel;

  if (
    city.biome === "litoral" &&
    typeof monthRecord.meanSeaWaterTempC === "number" &&
    monthRecord.meanSeaWaterTempC < 20 &&
    (filters.companion === "familia" || filters.companion === "melhor_idade")
  ) {
    climaScore -= 4;
    climaReason = `Mar bem refrescante (~${monthRecord.meanSeaWaterTempC}°C) e sol gostoso.`;
  }

  if (liveForecast) {
    let liveClima = 93;
    if (liveForecast.precipitationMm >= 20 || liveForecast.precipitationProbPct >= 75) {
      liveClima -= 26;
    } else if (
      liveForecast.precipitationMm >= 6 ||
      liveForecast.precipitationProbPct >= 45
    ) {
      liveClima -= 12;
    } else if (liveForecast.precipitationProbPct <= 20 && liveForecast.precipitationMm < 1) {
      liveClima += 4;
    }

    if (
      city.tideProfile?.windClosureKnots &&
      liveForecast.windMaxKnots >= city.tideProfile.windClosureKnots
    ) {
      liveClima -= 16;
    }
    if (
      city.tideProfile?.waveClosureMeters &&
      liveForecast.waveHeightMaxM !== null &&
      liveForecast.waveHeightMaxM >= city.tideProfile.waveClosureMeters
    ) {
      liveClima -= 16;
    }

    climaScore = climaScore * 0.35 + clamp(liveClima, 35, 98) * 0.65;
    const windLabel =
      city.biome === "litoral"
        ? `vento ${Math.round(liveForecast.windMaxKnots)} nós`
        : `vento ${Math.round(liveForecast.windMaxKnots * 1.852)} km/h`;
    const waveNote =
      city.biome === "litoral" && liveForecast.waveHeightMaxM !== null
        ? ` · ondas ${liveForecast.waveHeightMaxM.toFixed(1).replace(".", ",")}m`
        : "";
    climaReason = `Previsão real: ${liveForecast.weatherLabel} (${liveForecast.tempMinC}°–${liveForecast.tempMaxC}°C, ${windLabel}${waveNote}).`;
  }

  // --- PILAR 2: MARÉ & FENÔMENOS NATURAIS ---
  let fenomenosScore = monthRecord.exactBaseScore;
  let fenomenosReason = monthRecord.biomeConditionLabel;

  if (preciseTide) {
    if (city.tideProfile?.dependsOnLowTide) {
      if (preciseTide.tideStatus === "SPRING_IDEAL") {
        fenomenosScore = 95 - preciseTide.daytimeLowM * 12;
      } else if (preciseTide.tideStatus === "TRANSITION") {
        fenomenosScore = 76;
      } else {
        fenomenosScore = 56;
      }
      fenomenosReason = `${preciseTide.shortLabel} (${preciseTide.stationName}).`;
    } else if (city.tideProfile?.dependsOnFloodAlert) {
      fenomenosScore = preciseTide.floodAlert ? 68 : 88;
      fenomenosReason = preciseTide.shortLabel;
    } else if (city.tideProfile?.attractionMaxTideM) {
      fenomenosScore = preciseTide.meetsAttractionLimit ? 91 : 76;
      fenomenosReason = preciseTide.shortLabel;
    } else {
      fenomenosScore = 84;
      fenomenosReason = `Maré suave (${preciseTide.daytimeLowM.toFixed(1).replace(".", ",")}m) · vento e ondas mandam mais nos barcos.`;
    }
  } else if (city.biome === "cataratas") {
    const flow = monthRecord.iguacuRiverFlowM3s ?? 1500;
    fenomenosScore = flow >= 2100 ? 70 : flow >= 1650 ? 93 : 88;
    fenomenosReason = `Vazão média do Rio Iguaçu (~${flow.toLocaleString("pt-BR")} m³/s).`;
  } else if (city.biome === "serra") {
    fenomenosScore = monthRecord.exactBaseScore;
    fenomenosReason =
      activePhenomena.length > 0
        ? activePhenomena.map((p) => p.shortTag).join(" · ")
        : "Estação charmosa na serra para mirantes e gastronomia.";
  }

  for (const ph of activePhenomena) {
    fenomenosScore += ph.scoreBonus;
  }
  if (activePhenomena.length > 0 && !preciseTide?.isIdealLowTide) {
    fenomenosReason = `${activePhenomena[0].shortTag}: ${activePhenomena[0].detail.slice(0, 72)}...`;
  }

  // --- PILAR 3: BOLSO ---
  const pocket = computePocketPillarScore(
    city,
    month,
    effectiveMultiplier,
    filters
  );

  // --- PILAR 4: MOVIMENTO & LOGÍSTICA ---
  let logisticaScore = 90;
  const logisticNotes: string[] = [];

  if (holidayName) {
    logisticaScore -= 11;
    logisticNotes.push(`feriado de ${holidayName}`);
  }
  if (crossBorderHolidayName) {
    logisticaScore -= 8;
    logisticNotes.push(crossBorderHolidayName);
  }
  if (activeEvents.length > 0) {
    const crowdPenalty = Math.min(
      14,
      Math.round((maxSurgeMultiplier - 1) * 42)
    );
    logisticaScore -= crowdPenalty;
    logisticNotes.push(activeEvents[0].name);
  }
  if (city.fridayIsPrePeakWeekend && weekday === 5) {
    logisticaScore -= 4;
    logisticNotes.push("sexta pré-fim de semana");
  }
  if (weekdayRule) {
    logisticaScore -= 9;
    logisticNotes.push(weekdayRule.shortTag);
  }
  if (city.scarcityProfile.advanceBookingTier === "alta") {
    logisticaScore -= 4;
  } else if (city.scarcityProfile.advanceBookingTier === "tranquila") {
    logisticaScore += 3;
  }

  const logisticaReason =
    logisticNotes.length > 0
      ? `Atenção a: ${logisticNotes.slice(0, 2).join(" + ")}.`
      : city.scarcityProfile.advanceBookingTier === "alta"
        ? "Dia calmo na semana, mas o destino exige reserva antecipada de passeios."
        : "Fluxo tranquilo nas atrações e boa disponibilidade de guias.";

  // --- PILAR 5: PERFIL & CONFORTO ---
  const profilePillar = computeProfilePillarScore(city, month, filters);

  // Consolidação ponderada dos 5 Pilares
  const breakdown = buildFivePillarBreakdown({
    biome: city.biome,
    climaScore: clamp(climaScore, 35, 98),
    climaReason,
    fenomenosScore: clamp(fenomenosScore, 35, 98),
    fenomenosReason,
    bolsoScore: pocket.score,
    bolsoReason: pocket.reason,
    logisticaScore: clamp(logisticaScore, 42, 97),
    logisticaReason,
    perfilScore: profilePillar.score,
    perfilReason: profilePillar.reason,
    filters,
  });

  const finalScore = breakdown.finalScore;
  const exactScore = breakdown.weightedExactScore;
  const { tier, label: tierLabel } = getScoreTier(finalScore);

  let microIcon = "☀️";
  if (liveForecast && liveForecast.precipitationMm >= 12) {
    microIcon = "☔";
  } else if (tier === "economico") {
    microIcon = monthRecord.rainfallMm >= 180 ? "🌧️" : "🛡️";
  } else if (preciseTide?.isIdealLowTide && (tier === "ouro" || tier === "prata")) {
    microIcon = "🌊";
  } else if (holidayName || crossBorderHolidayName) {
    microIcon = "🎉";
  } else if (activeEvents.length > 0) {
    microIcon = "🎪";
  } else if (weekdayRule && tier !== "ouro") {
    microIcon = "🏛️";
  } else if (tier === "prata" || tier === "bronze") {
    microIcon = "🌤️";
  }

  let shortHeadline = monthRecord.biomeConditionLabel;
  if (liveForecast) {
    shortHeadline = `Previsão real: ${liveForecast.weatherLabel}`;
  } else if (preciseTide?.isIdealLowTide && (tier === "ouro" || tier === "prata")) {
    shortHeadline = `Maré de ${preciseTide.daytimeLowM.toFixed(1).replace(".", ",")}m às ${preciseTide.daytimeLowTime} + ótimo clima!`;
  } else if (preciseTide?.floodAlert) {
    shortHeadline = `Maré cheia prevista (${preciseTide.dailyHighM.toFixed(1).replace(".", ",")}m) · barco liberado`;
  } else if (holidayName) {
    shortHeadline = `Feriado de ${holidayName} · clima animado`;
  } else if (activeEvents.length > 0) {
    shortHeadline = `${activeEvents[0].name} · movimento animado`;
  } else if (tier === "economico") {
    shortHeadline = "Mais econômico · leve seu Plano B";
  }

  const insightParts: string[] = [];
  if (tier === "ouro") {
    insightParts.push(
      `Data Ouro para curtir ${city.name}! O clima esperado está super favorável (${monthRecord.tempMinC}° a ${monthRecord.tempMaxC}°C).`
    );
  } else if (tier === "prata") {
    insightParts.push(
      `Data Prata excelente em ${city.name}! Temperatura gostosa (${monthRecord.tempMinC}° a ${monthRecord.tempMaxC}°C) e ótimo aproveitamento.`
    );
  } else if (tier === "bronze") {
    insightParts.push(
      `Boa data (Bronze) para aproveitar ${city.name} com temperatura agradável (${monthRecord.tempMinC}° a ${monthRecord.tempMaxC}°C) e pequenos ajustes de roteiro.`
    );
  } else {
    insightParts.push(
      `Período mais tranquilo e amigo do bolso em ${city.name}! Pode chover em parte do dia, mas os passeios de Plano B garantem diversão.`
    );
  }

  if (preciseTide) {
    insightParts.push(preciseTide.friendlyTip);
  }
  if (activePhenomena.length > 0) {
    insightParts.push(`${activePhenomena[0].emoji} ${activePhenomena[0].detail}`);
  }
  if (holidayName || crossBorderHolidayName) {
    insightParts.push(
      `🎉 ${holidayName ?? crossBorderHolidayName}: a cidade fica mais movimentada — vale reservar passeios e hospedagem antes.`
    );
  }
  if (activeEvents.length > 0) {
    insightParts.push(`🎪 ${activeEvents[0].name}: ${activeEvents[0].friendlyNote}`);
  }
  if (weekdayRule) {
    insightParts.push(`🏛️ Dica do dia: ${weekdayRule.friendlyNote}`);
  }

  return {
    isoDate,
    year,
    month,
    day,
    weekday,
    score: finalScore,
    exactScore,
    tier,
    tierLabel,
    microIcon,
    lunar,
    preciseTide,
    holidayName,
    crossBorderHolidayName,
    weekdayRule,
    activeEvents,
    activePhenomena,
    effectiveMultiplier,
    liveForecast,
    pillars: breakdown,
    shortHeadline,
    friendlyInsight: insightParts.join(" "),
  };
}

/**
 * Resume um dia único ou intervalo (Check-in → Check-out) aplicando
 * inteligência real de viagem inteira sobre os 5 Pilares:
 * - Regra das Piscinas Naturais em viagens >= 3 dias (basta 1–2 dias de maré boa!)
 * - Verificação de estadia mínima recomendada sem correria
 * - Peso proporcional de fechamentos de dia da semana
 * - Integração de eventos locais, fenômenos naturais e Previsão Real 14d (Open-Meteo)
 */
export function summarizeDateRange(
  city: ViajometroCityModel,
  startIso: string,
  endIso?: string | null,
  filters: PersonalizedScoreFilters = {
    companion: "todos",
    budget: "todos",
    comfort: "todos",
  },
  liveForecastMap: Record<string, LiveDailyForecast> | null = null
): DateRangeSummary {
  const effectiveEnd = endIso && endIso >= startIso ? endIso : startIso;
  const startParts = parseIsoParts(startIso);
  const endParts = parseIsoParts(effectiveEnd);

  const startUtc = Date.UTC(
    startParts.year,
    startParts.month - 1,
    startParts.day,
    12,
    0,
    0
  );
  const endUtc = Date.UTC(
    endParts.year,
    endParts.month - 1,
    endParts.day,
    12,
    0,
    0
  );

  const totalDays = Math.min(
    45,
    Math.max(1, Math.round((endUtc - startUtc) / MS_PER_DAY) + 1)
  );

  const days: DailyScoreResult[] = [];
  for (let i = 0; i < totalDays; i += 1) {
    const dt = new Date(startUtc + i * MS_PER_DAY);
    const y = dt.getUTCFullYear();
    const m = (dt.getUTCMonth() + 1) as MonthNumber;
    const d = dt.getUTCDate();
    const iso = toIsoDate(y, m, d);
    days.push(
      calculateDailyScore(
        city,
        y,
        m,
        d,
        filters,
        liveForecastMap?.[iso] ?? null
      )
    );
  }

  const primaryMonth = startParts.month;
  const primaryRecord = getMonthRecord(city, primaryMonth);

  const getPillarAvg = (id: PillarId) =>
    days.reduce(
      (sum, item) =>
        sum + (item.pillars.pillars.find((p) => p.id === id)?.score ?? 75),
      0
    ) / days.length;

  const avgClima = getPillarAvg("clima");
  let avgFenomenos = getPillarAvg("fenomenos");
  const avgBolso = getPillarAvg("bolso");
  let avgLogistica = getPillarAvg("logistica");
  const avgPerfil = getPillarAvg("perfil");

  const idealLowTideDays = days.filter((d) => d.preciseTide?.isIdealLowTide);
  const floodAlertDaysCount = days.filter((d) => d.preciseTide?.floodAlert).length;

  // Inteligência de Viagem Inteira #1: em viagem de 3+ dias, ter 1 ou 2 dias de maré baixa resolve as piscinas naturais!
  if (city.tideProfile?.dependsOnLowTide && days.length >= 3) {
    const sortedTideScores = days
      .map(
        (d) =>
          d.pillars.pillars.find((p) => p.id === "fenomenos")?.score ?? 70
      )
      .sort((a, b) => b - a);
    const bestTwo =
      (sortedTideScores[0] + (sortedTideScores[1] ?? sortedTideScores[0])) / 2;
    avgFenomenos = bestTwo * 0.68 + avgFenomenos * 0.32;
  }

  // Inteligência de Viagem Inteira #2: duração mínima viável quando usuário seleciona ida + volta
  let durationAdvisory: string | null = null;
  if (days.length >= 2 && days.length < city.tripDurationBounds.minViableDays) {
    const penalty = days.length === 2 ? 5 : 2.5;
    avgLogistica -= penalty;
    durationAdvisory = `Você selecionou ${days.length} ${days.length === 1 ? "dia" : "dias"}: para aproveitar ${city.name} sem correria nos deslocamentos, recomendamos pelo menos ${city.tripDurationBounds.minViableDays} dias (estadia ideal: ${city.idealTripLength}).`;
  }

  // Eventos, feriados e fenômenos consolidados do período
  const eventMap = new Map<string, CityMicroSurgeRule>();
  const phenomMap = new Map<string, SeasonalPhenomenon>();
  let maxMultiplierInRange = 1;
  for (const d of days) {
    if (d.effectiveMultiplier > maxMultiplierInRange) {
      maxMultiplierInRange = d.effectiveMultiplier;
    }
    for (const ev of d.activeEvents) eventMap.set(ev.id, ev);
    for (const ph of d.activePhenomena) phenomMap.set(ph.id, ph);
  }
  const activeEvents = Array.from(eventMap.values());
  const activePhenomena = Array.from(phenomMap.values());

  const pocketRange = computePocketPillarScore(
    city,
    primaryMonth,
    maxMultiplierInRange,
    filters
  );
  const profileRange = computeProfilePillarScore(city, primaryMonth, filters);

  // Resumo da previsão real (quando houver dias cobertos nos próximos 14 dias)
  const liveDays = days
    .map((d) => d.liveForecast)
    .filter((f): f is LiveDailyForecast => Boolean(f));

  let liveWeatherSummary: LiveWeatherTripSummary | null = null;
  if (liveDays.length > 0) {
    const avgMin = Math.round(
      liveDays.reduce((s, f) => s + f.tempMinC, 0) / liveDays.length
    );
    const avgMax = Math.round(
      liveDays.reduce((s, f) => s + f.tempMaxC, 0) / liveDays.length
    );
    const totalRain = Number(
      liveDays.reduce((s, f) => s + f.precipitationMm, 0).toFixed(1)
    );
    const maxProb = Math.max(...liveDays.map((f) => f.precipitationProbPct));
    const maxWind = Number(
      Math.max(...liveDays.map((f) => f.windMaxKnots)).toFixed(1)
    );
    const waveValues = liveDays
      .map((f) => f.waveHeightMaxM)
      .filter((w): w is number => w !== null);
    const maxWave =
      waveValues.length > 0
        ? Number(Math.max(...waveValues).toFixed(2))
        : null;
    const maxUv = Math.max(...liveDays.map((f) => f.uvIndexMax));

    let roughSeaAlert: string | null = null;
    if (
      city.tideProfile?.windClosureKnots &&
      maxWind >= city.tideProfile.windClosureKnots
    ) {
      roughSeaAlert = `Vento previsto de até ${Math.round(maxWind)} nós — passeios de barco em mar aberto podem exigir rota abrigada ou troca pelo Plano B.`;
    } else if (
      city.tideProfile?.waveClosureMeters &&
      maxWave !== null &&
      maxWave >= city.tideProfile.waveClosureMeters
    ) {
      roughSeaAlert = `Ondulação prevista de até ${maxWave.toFixed(1).replace(".", ",")}m — prefira passeios terrestres ou baías protegidas.`;
    }

    liveWeatherSummary = {
      daysCovered: liveDays.length,
      avgTempMinC: avgMin,
      avgTempMaxC: avgMax,
      totalPrecipitationMm: totalRain,
      maxPrecipitationProbPct: maxProb,
      maxWindKnots: maxWind,
      maxWaveHeightM: maxWave,
      maxUvIndex: maxUv,
      roughSeaAlert,
      dominantCondition: liveDays[0].weatherLabel,
    };
  }

  const firstDayPillars = days[0].pillars.pillars;
  const bestPreciseTide =
    days
      .map((d) => d.preciseTide)
      .filter((t): t is PreciseTideInfo => Boolean(t))
      .sort((a, b) => a.daytimeLowM - b.daytimeLowM)[0] ?? null;

  const phenomenaReasonRange =
    city.tideProfile?.dependsOnLowTide && idealLowTideDays.length > 0 && bestPreciseTide
      ? `${idealLowTideDays.length} ${idealLowTideDays.length === 1 ? "dia" : "dias"} com maré ótima (até ${bestPreciseTide.daytimeLowM.toFixed(1).replace(".", ",")}m às ${bestPreciseTide.daytimeLowTime}).`
      : activePhenomena.length > 0
        ? `${activePhenomena[0].shortTag} ativo no período.`
        : firstDayPillars.find((p) => p.id === "fenomenos")?.shortReason ??
          primaryRecord.biomeConditionLabel;

  const breakdown = buildFivePillarBreakdown({
    biome: city.biome,
    climaScore: clamp(avgClima, 35, 98),
    climaReason: liveWeatherSummary
      ? `Previsão real de ${liveWeatherSummary.daysCovered} ${liveWeatherSummary.daysCovered === 1 ? "dia" : "dias"}: ${liveWeatherSummary.avgTempMinC}°–${liveWeatherSummary.avgTempMaxC}°C · chuva total ${liveWeatherSummary.totalPrecipitationMm.toString().replace(".", ",")}mm.`
      : firstDayPillars.find((p) => p.id === "clima")?.shortReason ??
        primaryRecord.biomeConditionLabel,
    fenomenosScore: clamp(avgFenomenos, 35, 98),
    fenomenosReason: phenomenaReasonRange,
    bolsoScore: clamp(avgBolso, 35, 98),
    bolsoReason: pocketRange.reason,
    logisticaScore: clamp(avgLogistica, 40, 97),
    logisticaReason:
      durationAdvisory !== null
        ? `Estadia curta (${days.length} dias) · ideal de ${city.idealTripLength}.`
        : firstDayPillars.find((p) => p.id === "logistica")?.shortReason ??
          "Logística equilibrada no período.",
    perfilScore: clamp(avgPerfil, 35, 98.5),
    perfilReason: profileRange.reason,
    filters,
  });

  const averageExactScore = breakdown.weightedExactScore;
  const averageScore = breakdown.finalScore;
  const { tier, label: tierLabel } = getScoreTier(averageScore);

  const ouroDaysCount = days.filter((d) => d.tier === "ouro").length;
  const prataDaysCount = days.filter((d) => d.tier === "prata").length;
  const bronzeDaysCount = days.filter((d) => d.tier === "bronze").length;
  const economicoDaysCount = days.filter((d) => d.tier === "economico").length;

  const bestLunarDay =
    idealLowTideDays.length > 0
      ? [...idealLowTideDays].sort(
          (a, b) =>
            (a.preciseTide?.daytimeLowM ?? 1) -
              (b.preciseTide?.daytimeLowM ?? 1) || b.exactScore - a.exactScore
        )[0]
      : null;

  const dominantLunar = days[Math.floor(days.length / 2)]?.lunar ?? null;

  const holidays = days
    .filter((d) => Boolean(d.holidayName || d.crossBorderHolidayName))
    .map((d) => ({
      isoDate: d.isoDate,
      name: (d.holidayName ?? d.crossBorderHolidayName) as string,
    }));

  const seenRules = new Set<string>();
  const weekdayAlerts: Array<{ shortTag: string; friendlyNote: string }> = [];
  for (const d of days) {
    if (d.weekdayRule && !seenRules.has(d.weekdayRule.shortTag)) {
      seenRules.add(d.weekdayRule.shortTag);
      weekdayAlerts.push({
        shortTag: d.weekdayRule.shortTag,
        friendlyNote: d.weekdayRule.friendlyNote,
      });
    }
  }

  let headline = "";
  if (tier === "ouro") {
    headline =
      idealLowTideDays.length > 0
        ? `Período Ouro! Clima firme e ${idealLowTideDays.length} ${idealLowTideDays.length === 1 ? "dia" : "dias"} de maré baixa perfeita.`
        : `Período Ouro para curtir o melhor de ${city.name}!`;
  } else if (tier === "prata") {
    headline =
      city.tideProfile?.dependsOnLowTide && idealLowTideDays.length === 0
        ? `Ótimo período Prata! Combine praias abertas, mirantes e boa gastronomia.`
        : `Período Prata com ótimo clima e excelente aproveitamento!`;
  } else if (tier === "bronze") {
    headline = `Período Bronze para viajar com clima agradável e ritmo leve.`;
  } else {
    headline = `Viagem mais econômica! Com um bom Plano B, você curte muito sem filas.`;
  }

  let friendlyParagraph = "";
  if (days.length === 1) {
    friendlyParagraph = days[0].friendlyInsight;
  } else {
    const parts: string[] = [];
    if (tier === "ouro") {
      parts.push(
        `Suas datas têm clima super convidativo (${primaryRecord.tempMinC}° a ${primaryRecord.tempMaxC}°C) e ${ouroDaysCount} ${ouroDaysCount === 1 ? "dia" : "dias"} em nível Ouro.`
      );
    } else if (tier === "prata") {
      parts.push(
        `Nesses ${days.length} dias em ${city.name}, o clima médio fica entre ${primaryRecord.tempMinC}° e ${primaryRecord.tempMaxC}°C — ótimo equilíbrio para curtir os principais passeios.`
      );
    } else if (tier === "bronze") {
      parts.push(
        `Em ${days.length} dias em ${city.name}, espere temperaturas entre ${primaryRecord.tempMinC}° e ${primaryRecord.tempMaxC}°C com algumas variações do tempo fáceis de ajustar.`
      );
    } else {
      parts.push(
        `Essas datas costumam ter hospedagens bem mais amigáveis em ${city.name}. Como a chance de chuva é maior, vale intercalar passeios ao ar livre nas aberturas de sol com nossos planos B cobertos.`
      );
    }

    if (city.tideProfile?.dependsOnLowTide) {
      if (idealLowTideDays.length > 0 && bestLunarDay && bestLunarDay.preciseTide) {
        parts.push(
          `🌊 Destaque das marés (${bestLunarDay.preciseTide.stationName}): você pega ${idealLowTideDays.length} ${idealLowTideDays.length === 1 ? "dia" : "dias"} de baixa-mar ideal — o melhor será ${String(bestLunarDay.day).padStart(2, "0")}/${String(bestLunarDay.month).padStart(2, "0")} com ${bestLunarDay.preciseTide.daytimeLowM.toFixed(1).replace(".", ",")}m às ${bestLunarDay.preciseTide.daytimeLowTime}!`
        );
      } else {
        parts.push(
          `🌤️ Nestas datas a maré baixa diurna fica um pouco mais alta nas piscinas naturais — excelente oportunidade para priorizar praias abertas, passeios de buggy e mirantes!`
        );
      }
    }

    friendlyParagraph = parts.join(" ");
  }

  return {
    startIso,
    endIso: effectiveEnd,
    daysCount: days.length,
    nightsCount: Math.max(0, days.length - 1),
    averageScore,
    averageExactScore,
    effectiveCostBRL: pocketRange.effectiveToursCostBRL,
    estimatedTripTotalBRL: pocketRange.estimatedTripTotalBRL,
    effectiveMultiplier: maxMultiplierInRange,
    matchReason: profileRange.matchReason,
    tier,
    tierLabel,
    ouroDaysCount,
    prataDaysCount,
    bronzeDaysCount,
    economicoDaysCount,
    idealLowTideDaysCount: idealLowTideDays.length,
    floodAlertDaysCount,
    bestLunarDay,
    dominantLunar,
    bestPreciseTide,
    holidays,
    weekdayAlerts,
    activeEvents,
    activePhenomena,
    durationAdvisory,
    liveWeatherSummary,
    pillars: breakdown,
    primaryMonth,
    tempMinC: liveWeatherSummary?.avgTempMinC ?? primaryRecord.tempMinC,
    tempMaxC: liveWeatherSummary?.avgTempMaxC ?? primaryRecord.tempMaxC,
    rainfallMm: primaryRecord.rainfallMm,
    headline,
    friendlyParagraph,
    needsPlanB:
      tier === "economico" ||
      economicoDaysCount > 0 ||
      Boolean(primaryRecord.climateShield) ||
      Boolean(liveWeatherSummary?.roughSeaAlert),
    days,
  };
}

/**
 * Avalia um mês inteiro pelos mesmos 5 Pilares Transparentes usados no calendário diário,
 * garantindo consistência total entre Home, Visão 12 Meses e Seleção de Datas.
 */
export function evaluateMonthWithPillars(
  city: ViajometroCityModel,
  month: MonthNumber,
  filters: PersonalizedScoreFilters = {
    companion: "todos",
    budget: "todos",
    comfort: "todos",
  }
): MonthPillarEvaluation {
  const monthRecord = getMonthRecord(city, month);
  const seasonalMult =
    monthRecord.seasonalMultiplier ??
    (monthRecord.season === "alta"
      ? 1.28
      : monthRecord.season === "baixa"
        ? 0.85
        : 1);

  let climaScore = monthRecord.exactBaseScore;
  let climaReason = monthRecord.biomeConditionLabel;

  if (
    city.biome === "litoral" &&
    typeof monthRecord.meanSeaWaterTempC === "number" &&
    monthRecord.meanSeaWaterTempC < 20 &&
    (filters.companion === "familia" || filters.companion === "melhor_idade")
  ) {
    climaScore -= 4;
    climaReason = `Mar bem refrescante (~${monthRecord.meanSeaWaterTempC}°C) e sol gostoso.`;
  }

  const activePhenomena = city.phenomenaWindows
    .filter((ph) => ph.months.includes(month))
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "positive" ? -1 : 1;
      return b.scoreBonus - a.scoreBonus;
    });
  let fenomenosScore = monthRecord.exactBaseScore;
  if (city.tideProfile?.dependsOnLowTide) {
    // No nível mensal, todo mês possui ~12 dias de maré viva (Lua Nova + Lua Cheia); o clima decide a visibilidade
    fenomenosScore = Math.min(96, monthRecord.exactBaseScore * 0.88 + 11);
  }
  for (const ph of activePhenomena) {
    fenomenosScore += ph.scoreBonus;
  }

  const fenomenosReason =
    activePhenomena.length > 0
      ? activePhenomena.map((p) => p.shortTag).join(" · ")
      : city.tideProfile?.dependsOnLowTide
        ? `Cerca de 12 dias no mês com maré ideal (até ${(city.tideProfile.attractionMaxTideM ?? 0.4).toFixed(1).replace(".", ",")}m) para piscinas naturais.`
        : monthRecord.biomeConditionLabel;

  const pocket = computePocketPillarScore(city, month, seasonalMult, filters);

  let logisticaScore = 88;
  if (monthRecord.season === "alta") logisticaScore -= 9;
  else if (monthRecord.season === "baixa") logisticaScore += 5;

  if (city.scarcityProfile.advanceBookingTier === "alta") logisticaScore -= 5;
  else if (city.scarcityProfile.advanceBookingTier === "tranquila") {
    logisticaScore += 4;
  }

  const logisticaReason =
    monthRecord.season === "alta"
      ? "Alta temporada — garanta reservas antecipadas nas atrações principais."
      : monthRecord.season === "baixa"
        ? "Mês mais sossegado nas filas, passeios e restaurantes."
        : "Movimento equilibrado com ótima fluidez nos roteiros.";

  const profilePillar = computeProfilePillarScore(city, month, filters);

  const pillars = buildFivePillarBreakdown({
    biome: city.biome,
    climaScore: clamp(climaScore, 35, 98),
    climaReason,
    fenomenosScore: clamp(fenomenosScore, 35, 98),
    fenomenosReason,
    bolsoScore: pocket.score,
    bolsoReason: pocket.reason,
    logisticaScore: clamp(logisticaScore, 42, 97),
    logisticaReason,
    perfilScore: profilePillar.score,
    perfilReason: profilePillar.reason,
    filters,
  });

  return {
    city,
    month,
    score: pillars.finalScore,
    exactScore: pillars.weightedExactScore,
    effectiveCostBRL: pocket.effectiveToursCostBRL,
    estimatedTripTotalBRL: pocket.estimatedTripTotalBRL,
    matchReason: profilePillar.matchReason,
    activePhenomena,
    pillars,
  };
}

export function rankCitiesWithPillars(
  cities: ViajometroCityModel[],
  month: MonthNumber,
  filters: PersonalizedScoreFilters = {
    companion: "todos",
    budget: "todos",
    comfort: "todos",
  }
) {
  const requestedTypes = filters.tripTypes ?? [];
  return cities
    .filter((city) => matchesBudgetFilter(city, month, filters.budget))
    .map((city) => {
      const record = getMonthRecord(city, month);
      const evaluation = evaluateMonthWithPillars(city, month, filters);
      const matchedTripTypesCount =
        requestedTypes.length > 0
          ? requestedTypes.filter((t) => city.tripTypes.includes(t)).length
          : 0;
      return {
        city,
        record,
        score: evaluation.score,
        exactScore: evaluation.exactScore,
        effectiveCostBRL: evaluation.effectiveCostBRL,
        estimatedTripTotalBRL: evaluation.estimatedTripTotalBRL,
        matchReason: evaluation.matchReason,
        matchedTripTypesCount,
        activePhenomena: evaluation.activePhenomena,
        pillars: evaluation.pillars,
      };
    })
    .sort(
      (a, b) =>
        b.matchedTripTypesCount - a.matchedTripTypesCount ||
        b.exactScore - a.exactScore ||
        a.record.rainfallMm - b.record.rainfallMm ||
        a.estimatedTripTotalBRL - b.estimatedTripTotalBRL
    );
}

/**
 * Calcula os 3 atalhos inteligentes do Hero da página da cidade:
 * 1) Melhor Data do Ano
 * 2) Melhor Custo-Benefício
 * 3) Menor Tarifa
 */
export function getCityQuickShortcuts(
  city: ViajometroCityModel,
  todayYear: number,
  todayMonth: MonthNumber,
  filters: PersonalizedScoreFilters = {
    companion: "todos",
    budget: "todos",
    comfort: "todos",
  }
): CityQuickShortcut[] {
  function resolveNextYearForMonth(targetMonth: MonthNumber): number {
    return targetMonth >= todayMonth ? todayYear : todayYear + 1;
  }

  const evaluations = city.months.map((m) => ({
    record: m,
    eval: evaluateMonthWithPillars(city, m.month, filters),
  }));

  const bestOverall = [...evaluations].sort(
    (a, b) =>
      b.eval.exactScore - a.eval.exactScore ||
      a.record.rainfallMm - b.record.rainfallMm
  )[0];

  const nonHighDistinct = evaluations.filter(
    (e) =>
      e.record.season !== "alta" && e.record.month !== bestOverall.record.month
  );
  const nonHigh = evaluations.filter((e) => e.record.season !== "alta");
  const bestValuePool =
    nonHighDistinct.length > 0
      ? nonHighDistinct
      : nonHigh.length > 0
        ? nonHigh
        : evaluations;
  const bestValue = [...bestValuePool].sort(
    (a, b) =>
      b.eval.exactScore +
      (b.record.priceLevel === "economico" ? 7 : 3) -
      (a.eval.exactScore + (a.record.priceLevel === "economico" ? 7 : 3))
  )[0];

  const lowSeasonDistinct = evaluations.filter(
    (e) =>
      e.record.season === "baixa" &&
      e.record.month !== bestOverall.record.month &&
      e.record.month !== bestValue.record.month
  );
  const lowSeason = evaluations.filter((e) => e.record.season === "baixa");
  const lowestPricePool =
    lowSeasonDistinct.length > 0
      ? lowSeasonDistinct
      : lowSeason.length > 0
        ? lowSeason
        : bestValuePool;
  const lowestPrice = [...lowestPricePool].sort(
    (a, b) =>
      a.eval.estimatedTripTotalBRL - b.eval.estimatedTripTotalBRL ||
      b.eval.exactScore - a.eval.exactScore
  )[0];

  return [
    {
      id: "best-overall",
      label: "Melhor Data do Ano",
      emoji: "✨",
      month: bestOverall.record.month,
      year: resolveNextYearForMonth(bestOverall.record.month),
      monthLabel: `${MONTH_NAMES_SHORT[bestOverall.record.month]}/${String(resolveNextYearForMonth(bestOverall.record.month)).slice(-2)}`,
      score: bestOverall.eval.score,
      hint: `${MONTH_NAMES_FULL[bestOverall.record.month]} · nota ${bestOverall.eval.score}`,
    },
    {
      id: "best-value",
      label: "Melhor Custo-Benefício",
      emoji: "💎",
      month: bestValue.record.month,
      year: resolveNextYearForMonth(bestValue.record.month),
      monthLabel: `${MONTH_NAMES_SHORT[bestValue.record.month]}/${String(resolveNextYearForMonth(bestValue.record.month)).slice(-2)}`,
      score: bestValue.eval.score,
      hint: `${MONTH_NAMES_FULL[bestValue.record.month]} · clima + preço justo`,
    },
    {
      id: "lowest-price",
      label: "Menor Tarifa",
      emoji: "💰",
      month: lowestPrice.record.month,
      year: resolveNextYearForMonth(lowestPrice.record.month),
      monthLabel: `${MONTH_NAMES_SHORT[lowestPrice.record.month]}/${String(resolveNextYearForMonth(lowestPrice.record.month)).slice(-2)}`,
      score: lowestPrice.eval.score,
      hint: `${MONTH_NAMES_FULL[lowestPrice.record.month]} · baixa temporada`,
    },
  ];
}

export interface RecommendedDateRange {
  startIso: string;
  endIso: string;
  viewYear: number;
  viewMonth: MonthNumber;
  daysCount: number;
  nightsCount: number;
  averageScore: number;
  idealLowTideDaysCount: number;
  reason: string;
}

function addDaysUtcIso(isoDate: string, days: number): string {
  const { year, month, day } = parseIsoParts(isoDate);
  const dt = new Date(Date.UTC(year, month - 1, day + days, 12, 0, 0));
  return toIsoDate(
    dt.getUTCFullYear(),
    (dt.getUTCMonth() + 1) as MonthNumber,
    dt.getUTCDate()
  );
}

/**
 * Seleciona automaticamente a janela contínua de `targetDays` dias (ex.: 7 dias)
 * com melhor equilíbrio de nota climática, janelas de maré seca, menor risco
 * de maré de alagamento e tarifa mais vantajosa dentro do mês desejado.
 */
export function findBestRecommendedDateRange(
  city: ViajometroCityModel,
  year: number,
  month: MonthNumber,
  todayIso: string,
  filters: PersonalizedScoreFilters = {
    companion: "todos",
    budget: "todos",
    comfort: "todos",
  },
  targetDays = 7
): RecommendedDateRange {
  const safeDays = Math.max(2, Math.min(14, targetDays));
  const totalDaysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  let candidateYear = year;
  let candidateMonth = month;

  let futureDays: number[] = [];
  for (let d = 1; d <= totalDaysInMonth; d += 1) {
    if (toIsoDate(year, month, d) >= todayIso) {
      futureDays.push(d);
    }
  }

  if (futureDays.length === 0) {
    const nextMonth = (month === 12 ? 1 : month + 1) as MonthNumber;
    const nextYear = month === 12 ? year + 1 : year;
    candidateYear = nextYear;
    candidateMonth = nextMonth;
    const nextDaysInMonth = new Date(
      Date.UTC(nextYear, nextMonth, 0)
    ).getUTCDate();
    futureDays = Array.from({ length: nextDaysInMonth }, (_, i) => i + 1);
  }

  let bestCandidate: {
    startIso: string;
    endIso: string;
    summary: DateRangeSummary;
    rankScore: number;
  } | null = null;

  for (const day of futureDays) {
    const startIso = toIsoDate(candidateYear, candidateMonth, day);
    const endIso = addDaysUtcIso(startIso, safeDays - 1);
    const summary = summarizeDateRange(city, startIso, endIso, filters, null);

    let rankScore = summary.averageExactScore;
    if (city.tideProfile?.dependsOnLowTide) {
      rankScore += Math.min(6, summary.idealLowTideDaysCount * 1.15);
      if (summary.bestPreciseTide) {
        rankScore -= summary.bestPreciseTide.daytimeLowM * 3;
      }
    }
    if (city.tideProfile?.dependsOnFloodAlert) {
      rankScore -= summary.floodAlertDaysCount * 2.5;
    }
    rankScore -= (summary.effectiveMultiplier - 1) * 4;

    if (
      !bestCandidate ||
      rankScore > bestCandidate.rankScore ||
      (rankScore === bestCandidate.rankScore &&
        summary.averageExactScore > bestCandidate.summary.averageExactScore)
    ) {
      bestCandidate = { startIso, endIso, summary, rankScore };
    }
  }

  if (!bestCandidate) {
    const fallbackStart = todayIso;
    const fallbackEnd = addDaysUtcIso(fallbackStart, safeDays - 1);
    const fallbackSummary = summarizeDateRange(
      city,
      fallbackStart,
      fallbackEnd,
      filters,
      null
    );
    bestCandidate = {
      startIso: fallbackStart,
      endIso: fallbackEnd,
      summary: fallbackSummary,
      rankScore: fallbackSummary.averageExactScore,
    };
  }

  const { summary } = bestCandidate;
  let reason = `Melhor janela de ${summary.daysCount} dias em ${MONTH_NAMES_FULL[candidateMonth]} (${summary.averageScore}/100) pelo equilíbrio entre clima e tarifas.`;
  if (city.tideProfile?.dependsOnLowTide && summary.idealLowTideDaysCount > 0) {
    reason = `Sugestão para ${summary.daysCount} dias em ${MONTH_NAMES_FULL[candidateMonth]}: reúne ${summary.idealLowTideDaysCount} ${
      summary.idealLowTideDaysCount === 1 ? "dia" : "dias"
    } de maré seca ideal e ótima pontuação (${summary.averageScore}/100).`;
  } else if (summary.activePhenomena.length > 0) {
    reason = `Sugestão para ${summary.daysCount} dias em ${MONTH_NAMES_FULL[candidateMonth]} (${summary.averageScore}/100) · destaque para ${summary.activePhenomena[0].shortTag}.`;
  }

  return {
    startIso: bestCandidate.startIso,
    endIso: bestCandidate.endIso,
    viewYear: candidateYear,
    viewMonth: candidateMonth,
    daysCount: summary.daysCount,
    nightsCount: summary.nightsCount,
    averageScore: summary.averageScore,
    idealLowTideDaysCount: summary.idealLowTideDaysCount,
    reason,
  };
}
