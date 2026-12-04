"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CalendarRange,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  FileDown,
  SlidersHorizontal,
  Swords,
} from "lucide-react";
import { estimateTripBudgetByOrigin } from "@/data/viajometro/airports-and-routes";
import type {
  BudgetTier,
  ComfortProfile,
  CompanionProfile,
  MonthNumber,
  ViajometroCityModel,
} from "@/data/viajometro/types";
import {
  BUDGET_FILTERS,
  COMPANION_FILTERS,
  getBiomePresentation,
  getComfortFiltersForBiome,
  getHeroEnvironmentalSeal,
} from "@/lib/viajometro/biome-adapter";
import {
  MONTH_NAMES_SHORT,
  getMonthRecord,
  type PersonalizedScoreFilters,
} from "@/lib/viajometro/city-adapter";
import {
  evaluateMonthWithPillars,
  findBestRecommendedDateRange,
  getCityQuickShortcuts,
  getPodiumBadgeMeta,
  getScoreTier,
  parseIsoParts,
  summarizeDateRange,
  toIsoDate,
} from "@/lib/viajometro/daily-score-engine";
import {
  readSavedOriginCode,
  saveOriginCode,
} from "@/lib/viajometro/origin-storage";
import { URL_DO_SITE } from "@/lib/site";
import {
  buildLocalGuidesPlannerUrl,
  formatIsoToBr,
} from "@/lib/viajometro/affiliate-links";
import { trackViajometroEvent } from "@/lib/viajometro/analytics";
import {
  fetchLiveForecastForCity,
  type LiveDailyForecast,
} from "@/lib/viajometro/live-weather-service";
import { buildSimulationShareUrl } from "@/lib/viajometro/share-simulation";
import { BiomeIcon } from "./BiomeIcon";
import { BrandLogoSlot } from "./BrandLogoSlot";
import { CityMonetizationBlocks } from "./CityMonetizationBlocks";
import { DailyScoreCalendar } from "./DailyScoreCalendar";
import {
  DestinationSearchBar,
  type DestinationSearchOption,
} from "./DestinationSearchBar";
import { DestinationImage } from "./DestinationImage";
import { PdfWhatsAppCaptureSection } from "./PdfWhatsAppCaptureSection";
import { ShareSimulationBar, copyTextSafely } from "./ShareSimulationBar";
import {
  TucMascotProvider,
  TucSectionPerchBar,
} from "./TucMascotGuide";
import {
  getCityTucMessage,
  type CityTucTargetId,
} from "@/lib/viajometro/tuc-messages";

const CITY_SCROLL_TARGETS = ["city-calendar", "city-budget", "city-pdf"];

interface CityDestinationViewProps {
  city: ViajometroCityModel;
  allDestinations: DestinationSearchOption[];
}

function defaultTravelersForCompanion(companion: CompanionProfile | "todos"): number {
  if (companion === "solo") return 1;
  if (companion === "familia") return 3;
  return 2;
}

function inferCompanionForTravelers(
  count: number,
  current: CompanionProfile | "todos"
): CompanionProfile {
  if (current === "melhor_idade" && count >= 2) return "melhor_idade";
  if (count <= 1) return "solo";
  if (count === 2) return "casal";
  return "familia";
}

const WEEKDAYS_SHORT_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function CityDestinationView({
  city,
  allDestinations,
}: CityDestinationViewProps) {
  const router = useRouter();
  const [activeCityTucTarget, setActiveCityTucTarget] =
    useState<CityTucTargetId>("city-calendar");
  const biome = getBiomePresentation(city.biome);
  const envSeal = getHeroEnvironmentalSeal(city.biomeProfile);

  // Estado inicial determinístico para SSR, sincronizado com `new Date()` + query params + origem salva no cliente
  const [todayIso, setTodayIso] = useState<string>("2026-11-22");
  const [todayYear, setTodayYear] = useState<number>(2026);
  const [todayMonth, setTodayMonth] = useState<MonthNumber>(11);

  const [viewYear, setViewYear] = useState<number>(2026);
  const [viewMonth, setViewMonth] = useState<MonthNumber>(11);
  const [selectedStartIso, setSelectedStartIso] = useState<string | null>(null);
  const [selectedEndIso, setSelectedEndIso] = useState<string | null>(null);
  const [personalFilters, setPersonalFilters] = useState<PersonalizedScoreFilters>({
    companion: "todos",
    budget: "todos",
    comfort: "todos",
  });
  const [originCode, setOriginCode] = useState<string | null>(null);
  const [travelersCount, setTravelersCount] = useState<number>(2);
  const [mobilePrefsOpen, setMobilePrefsOpen] = useState(false);
  const [isAutoSuggestedRange, setIsAutoSuggestedRange] = useState(false);
  const [autoSuggestionReason, setAutoSuggestionReason] = useState<string | null>(null);
  const [headerCopied, setHeaderCopied] = useState(false);
  const [shareBaseUrl, setShareBaseUrl] = useState(URL_DO_SITE);
  const [liveForecastMap, setLiveForecastMap] = useState<
    Record<string, LiveDailyForecast> | null
  >(null);
  const headerCopyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const budgetFocusLockUntilRef = useRef<number>(0);

  useEffect(() => {
    setLiveForecastMap(null);
    let current = true; // ignore the answer for a city the traveller already left
    fetchLiveForecastForCity(city).then((data) => {
      if (current && data) {
        setLiveForecastMap(data);
      }
    });
    return () => {
      current = false;
    };
  }, [city]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setShareBaseUrl(window.location.origin);
    }
    return () => {
      if (headerCopyTimerRef.current) clearTimeout(headerCopyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = (now.getMonth() + 1) as MonthNumber;
    const d = now.getDate();
    const isoToday = toIsoDate(y, m, d);

    setTodayIso(isoToday);
    setTodayYear(y);
    setTodayMonth(m);

    const params = new URLSearchParams(window.location.search);
    const paramCompanion = params.get("companion");
    const paramBudget = params.get("budget");
    const paramComfort = params.get("comfort");
    const paramFrom = params.get("from");

    const validCompanions: Array<CompanionProfile | "todos"> = [
      "todos",
      "casal",
      "familia",
      "solo",
      "melhor_idade",
    ];
    const validBudgets: Array<BudgetTier | "todos"> = [
      "todos",
      "economico",
      "padrao",
      "conforto",
    ];
    const validComforts: Array<ComfortProfile | "todos"> = [
      "todos",
      "ritmo_leve",
      "sem_escadas",
      "gestante",
      "cadeirante",
    ];

    const resolvedCompanion = validCompanions.includes(
      paramCompanion as CompanionProfile | "todos"
    )
      ? (paramCompanion as CompanionProfile | "todos")
      : "todos";
    const resolvedBudget = validBudgets.includes(
      paramBudget as BudgetTier | "todos"
    )
      ? (paramBudget as BudgetTier | "todos")
      : "todos";
    const resolvedComfort = validComforts.includes(
      paramComfort as ComfortProfile | "todos"
    )
      ? (paramComfort as ComfortProfile | "todos")
      : "todos";

    const paramTravelers = Number(params.get("travelers"));
    const hasExplicitTravelers =
      Number.isInteger(paramTravelers) &&
      paramTravelers >= 1 &&
      paramTravelers <= 8;
    const initialTravelers = hasExplicitTravelers
      ? paramTravelers
      : defaultTravelersForCompanion(resolvedCompanion);
    const syncedCompanion =
      hasExplicitTravelers &&
      (resolvedCompanion !== "todos" || initialTravelers !== 2)
        ? inferCompanionForTravelers(initialTravelers, resolvedCompanion)
        : resolvedCompanion;

    const nextFilters: PersonalizedScoreFilters = {
      companion: syncedCompanion,
      budget: resolvedBudget,
      comfort: resolvedComfort,
    };

    setPersonalFilters(nextFilters);
    setTravelersCount(initialTravelers);

    if (paramFrom && paramFrom.trim().length > 0) {
      const normalizedFrom = paramFrom.trim().toUpperCase();
      setOriginCode(normalizedFrom);
      saveOriginCode(normalizedFrom);
    } else {
      const saved = readSavedOriginCode();
      if (saved) setOriginCode(saved);
    }

    const paramCheckin = params.get("checkin");
    const paramCheckout = params.get("checkout");
    const paramMonth = Number(params.get("month"));
    const paramYear = Number(params.get("year"));

    if (paramCheckin && /^\d{4}-\d{2}-\d{2}$/.test(paramCheckin) && paramCheckin >= isoToday) {
      const parts = parseIsoParts(paramCheckin);
      setViewYear(parts.year);
      setViewMonth(parts.month);
      setSelectedStartIso(paramCheckin);
      if (
        paramCheckout &&
        /^\d{4}-\d{2}-\d{2}$/.test(paramCheckout) &&
        paramCheckout > paramCheckin
      ) {
        setSelectedEndIso(paramCheckout);
      } else {
        setSelectedEndIso(null);
      }
      setIsAutoSuggestedRange(false);
      setAutoSuggestionReason(null);
      return;
    }

    const daysRemainingInCurrentMonth = new Date(y, m, 0).getDate() - d;
    const smartDefaultMonth =
      daysRemainingInCurrentMonth < 4
        ? (((m % 12) + 1) as MonthNumber)
        : m;
    const smartDefaultYear =
      daysRemainingInCurrentMonth < 4 && m === 12 ? y + 1 : y;

    const targetMonth =
      paramMonth >= 1 && paramMonth <= 12
        ? (paramMonth as MonthNumber)
        : smartDefaultMonth;
    const targetYear =
      paramMonth >= 1 && paramMonth <= 12
        ? paramYear >= y && paramYear <= y + 2
          ? paramYear
          : targetMonth >= m
            ? y
            : y + 1
        : smartDefaultYear;

    const suggested = findBestRecommendedDateRange(
      city,
      targetYear,
      targetMonth,
      isoToday,
      nextFilters,
      7
    );

    setViewYear(suggested.viewYear);
    setViewMonth(suggested.viewMonth);
    setSelectedStartIso(suggested.startIso);
    setSelectedEndIso(suggested.endIso);
    setIsAutoSuggestedRange(true);
    setAutoSuggestionReason(suggested.reason);
  }, [city]);

  function handleChangeOrigin(nextCode: string | null) {
    setOriginCode(nextCode);
    saveOriginCode(nextCode);
  }

  function handleChangeCompanion(nextCompanion: CompanionProfile | "todos") {
    setPersonalFilters((prev) => ({ ...prev, companion: nextCompanion }));
    setTravelersCount(defaultTravelersForCompanion(nextCompanion));
  }

  function handleChangeTravelers(nextCount: number) {
    const clamped = Math.max(1, Math.min(8, Math.round(nextCount)));
    setTravelersCount(clamped);
    setPersonalFilters((prev) => ({
      ...prev,
      companion: inferCompanionForTravelers(clamped, prev.companion),
    }));
  }

  function buildCitySwitchHref(targetSlug: string): string {
    const q = new URLSearchParams();
    if (originCode) q.set("from", originCode);
    if (selectedStartIso) q.set("checkin", selectedStartIso);
    if (selectedEndIso) q.set("checkout", selectedEndIso);
    if (viewMonth) q.set("month", String(viewMonth));
    if (viewYear) q.set("year", String(viewYear));
    if (personalFilters.companion !== "todos") {
      q.set("companion", personalFilters.companion);
    }
    if (personalFilters.budget !== "todos") {
      q.set("budget", personalFilters.budget);
    }
    if (personalFilters.comfort && personalFilters.comfort !== "todos") {
      q.set("comfort", personalFilters.comfort);
    }
    if (travelersCount !== 2) {
      q.set("travelers", String(travelersCount));
    }
    const qs = q.toString();
    return qs ? `/viajometro/${targetSlug}?${qs}` : `/viajometro/${targetSlug}`;
  }

  function buildDuelHref(): string {
    const q = new URLSearchParams({ a: city.slug });
    q.set("month", String(viewMonth));
    q.set("year", String(viewYear));
    if (originCode) q.set("from", originCode);
    q.set("travelers", String(travelersCount));
    if (personalFilters.budget !== "todos") {
      q.set("budget", personalFilters.budget);
    }
    return `/viajometro/comparar?${q.toString()}`;
  }

  const quickShortcuts = useMemo(
    () => getCityQuickShortcuts(city, todayYear, todayMonth, personalFilters),
    [city, todayYear, todayMonth, personalFilters]
  );

  const activeSummary = useMemo(
    () =>
      selectedStartIso
        ? summarizeDateRange(
            city,
            selectedStartIso,
            selectedEndIso,
            personalFilters,
            liveForecastMap
          )
        : null,
    [city, selectedStartIso, selectedEndIso, personalFilters, liveForecastMap]
  );

  const activeMonthScore = useMemo(
    () => evaluateMonthWithPillars(city, viewMonth, personalFilters).score,
    [city, viewMonth, personalFilters]
  );

  const pdfSnapshot = useMemo(() => {
    const fallbackMonth = activeSummary ? activeSummary.primaryMonth : viewMonth;
    const fallbackRecord = getMonthRecord(city, fallbackMonth);
    const tripScore = activeSummary ? activeSummary.averageScore : activeMonthScore;
    const tierLabel = activeSummary
      ? activeSummary.tierLabel
      : getScoreTier(activeMonthScore).label;
    const seasonalMultiplier = activeSummary
      ? activeSummary.effectiveMultiplier
      : (fallbackRecord.seasonalMultiplier ??
        (fallbackRecord.season === "alta"
          ? 1.28
          : fallbackRecord.season === "baixa"
            ? 0.85
            : 1));
    const tideOrBiomeSummary = activeSummary?.bestPreciseTide
      ? `${
          city.tideProfile?.dependsOnFloodAlert
            ? `maré alta prevista de ${activeSummary.bestPreciseTide.dailyHighM
                .toFixed(1)
                .replace(".", ",")}m às ${activeSummary.bestPreciseTide.dailyHighTime}`
            : `melhor baixa-mar diurna de ${activeSummary.bestPreciseTide.daytimeLowM
                .toFixed(1)
                .replace(".", ",")}m às ${activeSummary.bestPreciseTide.daytimeLowTime}`
        } (${activeSummary.bestPreciseTide.stationName})`
      : fallbackRecord.biomeConditionLabel;

    const dailyRows = activeSummary
      ? activeSummary.days.map((d) => {
          const dayTide = d.preciseTide
            ? city.tideProfile?.dependsOnFloodAlert
              ? `Maré máx ${d.preciseTide.dailyHighM.toFixed(1).replace(".", ",")}m às ${d.preciseTide.dailyHighTime}`
              : `Baixa-mar ${d.preciseTide.daytimeLowM.toFixed(1).replace(".", ",")}m às ${d.preciseTide.daytimeLowTime}`
            : fallbackRecord.biomeConditionLabel;
          const dayAlert =
            [
              d.holidayName ?? d.crossBorderHolidayName,
              d.activeEvents[0]?.name,
              d.weekdayRule?.shortTag,
            ]
              .filter(Boolean)
              .join(" · ") || null;
          return {
            isoDate: d.isoDate,
            weekdayLabel: WEEKDAYS_SHORT_PT[d.weekday] ?? "Dia",
            score: d.score,
            tierLabel: d.tierLabel,
            tideOrBiome: dayTide,
            alertLabel: dayAlert,
          };
        })
      : [];

    const phenomenaSource = activeSummary
      ? activeSummary.activePhenomena
      : city.phenomenaWindows.filter((ph) => ph.months.includes(fallbackMonth));

    const phenomenaAndEvents = [
      ...phenomenaSource.map((ph) => ({
        badge: ph.category === "evento" ? "Evento da época" : "Fenômeno natural",
        title: ph.title,
        detail: ph.detail,
      })),
      ...(activeSummary?.activeEvents ?? []).map((ev) => ({
        badge: "Evento local",
        title: ev.name,
        detail: ev.friendlyNote,
      })),
      ...(activeSummary?.holidays ?? []).map((h) => ({
        badge: "Feriado",
        title: `${formatIsoToBr(h.isoDate)} — ${h.name}`,
        detail:
          "Feriado no período: procure garantir passeios e hospedagem com antecedência para manter boas tarifas.",
      })),
    ];

    const weekdayAlerts = activeSummary
      ? activeSummary.weekdayAlerts
      : city.weekdayClosures.map((c) => ({
          shortTag: c.shortTag,
          friendlyNote: c.friendlyNote,
        }));

    const weatherProofPlans =
      fallbackRecord.climateShield?.weatherProofPlans ?? [];

    return {
      selectedMonth: fallbackMonth,
      selectedYear: selectedStartIso
        ? parseIsoParts(selectedStartIso).year
        : viewYear,
      tripScore,
      tierLabel,
      tempMinC: activeSummary ? activeSummary.tempMinC : fallbackRecord.tempMinC,
      tempMaxC: activeSummary ? activeSummary.tempMaxC : fallbackRecord.tempMaxC,
      rainfallMm: activeSummary
        ? activeSummary.rainfallMm
        : fallbackRecord.rainfallMm,
      seasonalMultiplier,
      nightsCount: activeSummary
        ? Math.max(1, activeSummary.nightsCount || 3)
        : 3,
      tideOrBiomeSummary,
      dailyRows,
      phenomenaAndEvents,
      weekdayAlerts,
      weatherProofPlans,
    };
  }, [activeMonthScore, activeSummary, city, selectedStartIso, viewMonth, viewYear]);

  const mobileStickyBudget = useMemo(
    () =>
      estimateTripBudgetByOrigin({
        city,
        month: pdfSnapshot.selectedMonth,
        seasonalMultiplier: pdfSnapshot.seasonalMultiplier,
        nightsCount: pdfSnapshot.nightsCount,
        travelersCount,
        originCode,
        budgetTier: personalFilters.budget,
      }),
    [
      city,
      pdfSnapshot.selectedMonth,
      pdfSnapshot.seasonalMultiplier,
      pdfSnapshot.nightsCount,
      travelersCount,
      originCode,
      personalFilters.budget,
    ]
  );

  const mobileStickyPodium = getPodiumBadgeMeta(pdfSnapshot.tripScore);

  const cityTucMessage = useMemo(
    () =>
      getCityTucMessage({
        activeTarget: activeCityTucTarget,
        cityName: city.name,
        bestScoreLabel: `Período atual em ${pdfSnapshot.tripScore}/100 (${pdfSnapshot.tierLabel})`,
        travelersCount,
      }),
    [
      activeCityTucTarget,
      city.name,
      pdfSnapshot.tripScore,
      pdfSnapshot.tierLabel,
      travelersCount,
    ]
  );

  function handleFocusBudgetNest() {
    budgetFocusLockUntilRef.current = performance.now() + 2600;
    setActiveCityTucTarget("city-budget");
  }

  async function handleHeaderCopyLink() {
    const url = buildSimulationShareUrl({
      baseUrl: shareBaseUrl,
      city,
      checkInIso: selectedStartIso,
      checkOutIso: selectedEndIso,
      month: pdfSnapshot.selectedMonth,
      year: pdfSnapshot.selectedYear,
      originCode,
      travelersCount,
      companion: personalFilters.companion,
      budget: personalFilters.budget,
      comfort: personalFilters.comfort,
      tripScore: pdfSnapshot.tripScore,
      tierLabel: pdfSnapshot.tierLabel,
      nightsCount: pdfSnapshot.nightsCount,
      estimatedTotalBRL: mobileStickyBudget.totalBRL,
    });
    await copyTextSafely(url);
    setHeaderCopied(true);
    trackViajometroEvent("share_link_copy", {
      city_slug: city.slug,
      travelers: travelersCount,
      origin: originCode ?? "none",
    });
    if (headerCopyTimerRef.current) clearTimeout(headerCopyTimerRef.current);
    headerCopyTimerRef.current = setTimeout(() => setHeaderCopied(false), 2500);
  }

  function scrollToPdfSection() {
    document
      .getElementById("cronograma-pdf")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleManualRangeSelect(start: string | null, end: string | null) {
    setSelectedStartIso(start);
    setSelectedEndIso(end);
    setIsAutoSuggestedRange(false);
    setAutoSuggestionReason(null);
  }

  function handleSuggestBestWeek() {
    const suggested = findBestRecommendedDateRange(
      city,
      viewYear,
      viewMonth,
      todayIso,
      personalFilters,
      7
    );
    setViewYear(suggested.viewYear);
    setViewMonth(suggested.viewMonth);
    setSelectedStartIso(suggested.startIso);
    setSelectedEndIso(suggested.endIso);
    setIsAutoSuggestedRange(true);
    setAutoSuggestionReason(suggested.reason);
  }

  function jumpToMonth(targetYear: number, targetMonth: MonthNumber, scrollToCalendar = false) {
    const suggested = findBestRecommendedDateRange(
      city,
      targetYear,
      targetMonth,
      todayIso,
      personalFilters,
      7
    );
    setViewYear(suggested.viewYear);
    setViewMonth(suggested.viewMonth);
    setSelectedStartIso(suggested.startIso);
    setSelectedEndIso(suggested.endIso);
    setIsAutoSuggestedRange(true);
    setAutoSuggestionReason(suggested.reason);

    if (scrollToCalendar) {
      const el = document.getElementById("calendario-diario");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <TucMascotProvider
      activeTargetId={activeCityTucTarget}
      message={cityTucMessage}
      scrollTargets={CITY_SCROLL_TARGETS}
      onScrollTargetChange={(id) => {
        if (performance.now() < budgetFocusLockUntilRef.current) return;
        setActiveCityTucTarget((id as CityTucTargetId | null) ?? "city-calendar");
      }}
    >
      <div className="min-h-screen overflow-x-clip bg-tt-bg text-tt-primary">
      {/* CABEÇALHO ENXUTO — FOCO TOTAL NA CIDADE + TROCA RÁPIDA DE DESTINO */}
      <header className="sticky top-0 z-30 border-b tt-border-subtle bg-tt-surface/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex shrink-0 items-center gap-3">
            <BrandLogoSlot href="/" />
            <Link
              href="/"
              className="hidden items-center gap-1 rounded-full border tt-border-subtle bg-tt-bg px-3 py-1.5 text-xs font-bold text-tt-primary transition-colors hover:tt-border-accent lg:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
              Explorar outros destinos
            </Link>
          </div>

          <div className="hidden md:block md:w-72 lg:w-80">
            <DestinationSearchBar
              variant="compact"
              options={allDestinations}
              currentCitySlug={city.slug}
              onSelectDestination={(opt) => router.push(buildCitySwitchHref(opt.slug))}
              placeholder="Trocar destino (ex: Gramado, Bonito...)"
              ariaLabel="Trocar para outro destino atendido"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleHeaderCopyLink}
              className={`hidden min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors sm:inline-flex ${
                headerCopied
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
              }`}
            >
              {headerCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                  <span>Copiar link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={scrollToPdfSection}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-tt-primary px-3.5 py-1.5 text-[11px] font-bold text-[#E6D2A4] shadow-2xs transition-opacity hover:opacity-95 sm:min-h-9 sm:px-4 sm:text-xs"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Baixar PDF</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:space-y-10 sm:px-6 sm:py-8">
        {/* Retorno + Busca rápida no mobile */}
        <div className="space-y-2.5 md:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-tt-accent hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Voltar para todos os destinos
          </Link>
          <DestinationSearchBar
            variant="compact"
            options={allDestinations}
            currentCitySlug={city.slug}
            onSelectDestination={(opt) => router.push(buildCitySwitchHref(opt.slug))}
            placeholder="Ir para outra cidade (ex: João Pessoa...)"
            ariaLabel="Buscar outro destino atendido"
          />
        </div>

        {/* 1. HERO FOTOGRÁFICO EXCLUSIVO DA CIDADE */}
        <section className="relative overflow-hidden rounded-[32px] shadow-lg">
          <div className="relative min-h-[380px] w-full sm:min-h-[430px]">
            <div className="absolute inset-0">
              <DestinationImage
                src={city.heroImageUrl}
                alt={city.imageAlt}
                biome={city.biome}
                priority
              />
            </div>
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#011440]/92 via-[#011440]/56 to-[#011440]/38"
              aria-hidden="true"
            />

            <div className="relative z-10 flex min-h-[380px] flex-col justify-between p-5 text-white sm:min-h-[430px] sm:p-9">
              {/* Topo: Selo Ambiental + Duração + Antecedência */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1 text-xs font-extrabold text-tt-primary shadow-xs">
                  <BiomeIcon iconName={biome.iconName} className="h-3.5 w-3.5 text-tt-accent" />
                  {envSeal}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#011E69]/80 px-3 py-1 text-xs font-bold text-white shadow-xs backdrop-blur-md">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Estadia ideal: {city.idealTripLength}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E6D2A4]/45 bg-[#011E69]/85 px-3 py-1 text-xs font-bold text-[#F6E6C2] shadow-xs backdrop-blur-md">
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                  {city.scarcityProfile.advanceBookingLabel}
                </span>
              </div>

              {/* Base: H1 + frase leve + 3 atalhos rápidos */}
              <div className="mt-8 space-y-5">
                <div className="max-w-3xl">
                  <h1 className="text-2xl leading-[1.12] font-black tracking-tight text-white sm:text-5xl">
                    Quando ir para {city.name}?{" "}
                    <span className="tt-brand-serif block text-[#E6D2A4] sm:inline">
                      Viajômetro &amp; Melhores Datas
                    </span>
                  </h1>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
                    {city.tagline}
                  </p>
                </div>

                {/* 3 Atalhos Rápidos Clicáveis */}
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {quickShortcuts.map((shortcut) => (
                    <button
                      key={shortcut.id}
                      type="button"
                      onClick={() => jumpToMonth(shortcut.year, shortcut.month, true)}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-white/25 bg-white/14 px-4 py-3 text-left text-white backdrop-blur-md transition-all hover:bg-white/24"
                    >
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-white/80">
                          {shortcut.emoji} {shortcut.label}
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold">
                          {shortcut.hint}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-xl bg-white/92 px-2.5 py-1 text-xs font-black text-tt-primary">
                        {shortcut.monthLabel}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BARRA DE PERSONALIZAÇÃO (recolhível no mobile para leitura ágil) */}
        <section
          aria-label="Personalizar recomendação para seu perfil"
          className="rounded-3xl border tt-border-subtle bg-tt-surface p-4 shadow-xs sm:p-5"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-tt-accent" aria-hidden="true" />
                <span className="text-xs font-extrabold uppercase tracking-wide text-tt-primary">
                  Personalizar para seu perfil
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMobilePrefsOpen((prev) => !prev)}
                aria-expanded={mobilePrefsOpen}
                className="inline-flex min-h-8 items-center gap-1 rounded-full border tt-border-subtle bg-tt-bg px-3 py-1 text-[11px] font-bold text-tt-primary md:hidden"
              >
                {mobilePrefsOpen ? "Ocultar" : "Ajustar"}
                {mobilePrefsOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:self-auto">
              <Link
                href={buildDuelHref()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border tt-border-toucan tt-tint-toucan px-3.5 py-1.5 text-xs font-extrabold text-tt-toucan-deep transition-colors hover:bg-tt-toucan-deep hover:text-white"
              >
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                Duelo 1×1
              </Link>
              <Link
                href={buildLocalGuidesPlannerUrl(city, {
                  checkInIso: selectedStartIso,
                  checkOutIso: selectedEndIso,
                  month: pdfSnapshot.selectedMonth,
                  year: pdfSnapshot.selectedYear,
                  adults: travelersCount,
                })}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border tt-border-accent tt-tint-accent px-3.5 py-1.5 text-xs font-bold text-tt-accent transition-colors hover:bg-tt-accent hover:text-white"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Abrir roteiro completo com guia credenciado
              </Link>
            </div>
          </div>

          <div
            className={`mt-3 space-y-2.5 border-t tt-border-subtle pt-3 ${
              mobilePrefsOpen ? "block" : "hidden md:block"
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-extrabold tt-muted-text">
                Quem vai:
              </span>
              <button
                type="button"
                onClick={() => handleChangeCompanion("todos")}
                className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  personalFilters.companion === "todos"
                    ? "bg-tt-accent text-white"
                    : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                }`}
              >
                ✨ Qualquer
              </button>
              {COMPANION_FILTERS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChangeCompanion(opt.id)}
                  className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                    personalFilters.companion === opt.id
                      ? "bg-tt-accent text-white"
                      : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                  }`}
                >
                  {opt.emoji} {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-extrabold tt-muted-text">
                Orçamento:
              </span>
              <button
                type="button"
                onClick={() =>
                  setPersonalFilters((prev) => ({ ...prev, budget: "todos" }))
                }
                className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  personalFilters.budget === "todos"
                    ? "bg-tt-primary text-white"
                    : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                }`}
              >
                ✨ Todos
              </button>
              {BUDGET_FILTERS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setPersonalFilters((prev) => ({ ...prev, budget: opt.id }))
                  }
                  className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                    personalFilters.budget === opt.id
                      ? "bg-tt-primary text-white"
                      : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                  }`}
                >
                  {opt.emoji} {opt.label}
                </button>
              ))}

              <span className="mx-1 hidden h-4 w-[1px] bg-tt-primary/15 sm:inline-block" />

              <span className="mr-1 text-[11px] font-extrabold tt-muted-text">
                Conforto:
              </span>
              <button
                type="button"
                onClick={() =>
                  setPersonalFilters((prev) => ({ ...prev, comfort: "todos" }))
                }
                className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  (personalFilters.comfort ?? "todos") === "todos"
                    ? "bg-tt-accent text-white"
                    : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                }`}
              >
                ✨ Livre
              </button>
              {getComfortFiltersForBiome(city.biome).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setPersonalFilters((prev) => ({ ...prev, comfort: opt.id }))
                  }
                  className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                    personalFilters.comfort === opt.id
                      ? "bg-tt-accent text-white"
                      : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                  }`}
                >
                  {opt.emoji} {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 2. CORAÇÃO DA PÁGINA — CALENDÁRIO COLORIDO DE SCORE DIÁRIO */}
        <div
          id="calendario-diario"
          data-tuc-section="city-calendar"
          className="scroll-mt-20"
        >
          <TucSectionPerchBar perchId="city-calendar" />
          <DailyScoreCalendar
            city={city}
            todayIso={todayIso}
            viewYear={viewYear}
            viewMonth={viewMonth}
            onChangeView={(y, m) => {
              setViewYear(y);
              setViewMonth(m);
            }}
            selectedStartIso={selectedStartIso}
            selectedEndIso={selectedEndIso}
            onSelectRange={handleManualRangeSelect}
            personalFilters={personalFilters}
            liveForecastMap={liveForecastMap}
            originCode={originCode}
            onChangeOrigin={handleChangeOrigin}
            travelersCount={travelersCount}
            onChangeTravelers={handleChangeTravelers}
            onChangeBudgetTier={(tier) =>
              setPersonalFilters((prev) => ({ ...prev, budget: tier }))
            }
            isAutoSuggestedRange={isAutoSuggestedRange}
            autoSuggestionReason={autoSuggestionReason}
            onSuggestBestWeek={handleSuggestBestWeek}
            onScrollToPdfSection={scrollToPdfSection}
            onFocusBudgetNest={handleFocusBudgetNest}
          />
        </div>

        {/* 2.2 COMPARTILHAMENTO COM SIMULAÇÃO PRONTA (DUPLA / FAMÍLIA / WHATSAPP) */}
        <ShareSimulationBar
          city={city}
          checkInIso={selectedStartIso}
          checkOutIso={selectedEndIso}
          month={pdfSnapshot.selectedMonth}
          year={pdfSnapshot.selectedYear}
          originCode={originCode}
          travelersCount={travelersCount}
          companion={personalFilters.companion}
          budget={personalFilters.budget}
          comfort={personalFilters.comfort}
          tripScore={pdfSnapshot.tripScore}
          tierLabel={pdfSnapshot.tierLabel}
          nightsCount={pdfSnapshot.nightsCount}
          estimatedTotalBRL={mobileStickyBudget.totalBRL}
        />

        {/* 2.5 DESTAQUE PRINCIPAL: ENTREGA OPCIONAL DO CRONOGRAMA EM PDF + WHATSAPP (LGPD) */}
        <div data-tuc-section="city-pdf">
          <TucSectionPerchBar perchId="city-pdf" />
          <PdfWhatsAppCaptureSection
            city={city}
            selectedMonth={pdfSnapshot.selectedMonth}
            selectedYear={pdfSnapshot.selectedYear}
            checkInIso={selectedStartIso}
            checkOutIso={selectedEndIso}
            originCode={originCode}
            travelersCount={travelersCount}
            budgetTier={personalFilters.budget}
            tripScore={pdfSnapshot.tripScore}
            tierLabel={pdfSnapshot.tierLabel}
            tempMinC={pdfSnapshot.tempMinC}
            tempMaxC={pdfSnapshot.tempMaxC}
            rainfallMm={pdfSnapshot.rainfallMm}
            seasonalMultiplier={pdfSnapshot.seasonalMultiplier}
            nightsCount={pdfSnapshot.nightsCount}
            tideOrBiomeSummary={pdfSnapshot.tideOrBiomeSummary}
            dailyRows={pdfSnapshot.dailyRows}
            phenomenaAndEvents={pdfSnapshot.phenomenaAndEvents}
            weekdayAlerts={pdfSnapshot.weekdayAlerts}
            weatherProofPlans={pdfSnapshot.weatherProofPlans}
          />
        </div>

        {/* 3. VISÃO ANUAL COMPLEMENTAR — EXIBIDA QUANDO HÁ DATA SELECIONADA PARA TROCA RÁPIDA */}
        {selectedStartIso !== null && (
          <section
            aria-labelledby="mapa-anual-heading"
            className="rounded-3xl border tt-border-subtle bg-tt-surface p-5 shadow-xs sm:p-6"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-tt-accent">
                  <CalendarRange className="h-3.5 w-3.5" aria-hidden="true" />
                  Visão rápida do ano inteiro
                </span>
                <h2
                  id="mapa-anual-heading"
                  className="mt-0.5 text-lg font-extrabold text-tt-primary sm:text-xl"
                >
                  Pule direto para qualquer mês em {city.name}
                </h2>
              </div>
              <p className="text-xs tt-muted-text">
                Toque no mês para ver o calendário dia a dia acima
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {city.months.map((m) => {
                const defaultYear = m.month >= todayMonth ? todayYear : todayYear + 1;
                const targetYear = viewYear > todayYear + 1 ? viewYear : defaultYear;
                const isSelected = viewMonth === m.month;
                const monthScore = evaluateMonthWithPillars(
                  city,
                  m.month,
                  personalFilters
                ).score;
                const podium = getPodiumBadgeMeta(monthScore);

                return (
                  <button
                    key={m.month}
                    type="button"
                    onClick={() => jumpToMonth(targetYear, m.month, true)}
                    className={`flex flex-col items-start rounded-2xl border p-3 text-left transition-all ${podium.pillOutlineClass} ${
                      isSelected ? "ring-2 ring-tt-primary ring-offset-2" : ""
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="text-sm font-extrabold">
                        {MONTH_NAMES_SHORT[m.month]}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-black">
                        <span className={`h-2 w-2 rounded-full ${podium.dotClass}`} />
                        {podium.medal} {monthScore}
                      </span>
                    </div>
                    <span className="mt-1 text-[11px] font-semibold opacity-80">
                      {m.tempMinC}°–{m.tempMaxC}°C · {m.rainfallMm}mm
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* DICAS DE LUZ E HORÁRIO PARA FOTOS (extraídas do catálogo real) */}
        {city.photoHighlights.length > 0 && (
          <section
            aria-labelledby="fotos-heading"
            className="rounded-3xl border tt-border-subtle bg-tt-surface p-5 shadow-xs sm:p-6"
          >
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-tt-accent" aria-hidden="true" />
              <h2
                id="fotos-heading"
                className="text-lg font-extrabold text-tt-primary sm:text-xl"
              >
                Melhores horários de luz e foto em {city.name}
              </h2>
            </div>
            <div className="mt-3.5 grid gap-3 md:grid-cols-3">
              {city.photoHighlights.map((spot) => (
                <div
                  key={spot.name}
                  className="rounded-2xl border tt-border-subtle bg-tt-bg p-3.5 text-xs"
                >
                  <p className="font-extrabold text-tt-primary">{spot.name}</p>
                  <p className="mt-1 font-bold text-tt-accent">
                    ☀️ {spot.idealTimeWindow}
                  </p>
                  <p className="mt-1 leading-relaxed tt-muted-text">
                    {spot.framingTip}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. BLOCOS DE APOIO DA CIDADE: PACOTE PRONTO, ONDE FICAR, PASSEIOS, CUIDADOS E FAQ */}
        <CityMonetizationBlocks
          city={city}
          selectedMonth={pdfSnapshot.selectedMonth}
          selectedYear={pdfSnapshot.selectedYear}
          checkInIso={selectedStartIso}
          checkOutIso={selectedEndIso}
          originCode={originCode}
          travelersCount={travelersCount}
          nightsCount={pdfSnapshot.nightsCount}
        />
      </main>

      {/* RODAPÉ LEVE COM MARCA OFICIAL */}
      <footer className="mt-12 border-t tt-border-subtle bg-tt-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 pt-7 pb-24 text-center sm:flex-row sm:px-6 sm:text-left lg:py-7">
          <div className="flex flex-col items-center gap-1.5 sm:items-start">
            <BrandLogoSlot href="/" />
            <p className="text-xs tt-muted-text">
              {city.name} ({city.state}) · {city.climateReference} Links de reserva direcionam para
              parceiros oficiais sem custo extra.
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-3 text-xs font-bold sm:justify-start">
              <Link
                href="/conheca-o-tuc"
                className="text-tt-toucan-deep transition-colors hover:underline"
              >
                Conheça o Tuc
              </Link>
              <span className="opacity-30" aria-hidden="true">•</span>
              <Link
                href="/privacidade"
                className="tt-muted-text transition-colors hover:text-tt-primary hover:underline"
              >
                Política de Privacidade
              </Link>
              <span className="opacity-30" aria-hidden="true">•</span>
              <Link
                href="/termos"
                className="tt-muted-text transition-colors hover:text-tt-primary hover:underline"
              >
                Termos de Uso
              </Link>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border tt-border-subtle bg-tt-bg px-4 py-1.5 text-xs font-bold text-tt-primary hover:tt-border-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
            Explorar outros destinos
          </Link>
        </div>
      </footer>

      {/* BARRA FIXA DE RESUMO RÁPIDO NO CELULAR */}
      <div
        aria-label="Resumo rápido da viagem no celular"
        className="fixed inset-x-0 bottom-0 z-30 border-t tt-border-subtle bg-tt-surface/96 px-3.5 py-2 shadow-[0_-4px_20px_rgba(1,30,105,0.10)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("calendario-diario")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="flex min-h-11 min-w-0 items-center gap-2 text-left"
          >
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${mobileStickyPodium.badgeClass}`}
            >
              {mobileStickyPodium.medal} {pdfSnapshot.tripScore}
            </span>
            <span className="truncate text-xs font-bold text-tt-primary tabular-nums whitespace-nowrap">
              {pdfSnapshot.nightsCount + 1} dias · ~R${"\u00A0"}
              {mobileStickyBudget.totalBRL.toLocaleString("pt-BR")}
            </span>
          </button>

          <button
            type="button"
            onClick={scrollToPdfSection}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-tt-primary px-3.5 text-xs font-extrabold text-[#E6D2A4] shadow-2xs transition-opacity hover:opacity-95"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Baixar PDF</span>
          </button>
        </div>
      </div>
      </div>
    </TucMascotProvider>
  );
}
