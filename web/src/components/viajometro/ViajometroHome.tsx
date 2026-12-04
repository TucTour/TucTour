"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  PlaneTakeoff,
  RotateCcw,
  Sparkles,
  Sun,
  Swords,
  Users,
  Wallet,
} from "lucide-react";
import {
  NO_FLIGHT_ORIGIN_CODE,
  estimateTripBudgetByOrigin,
  getOriginAirportByCode,
} from "@/data/viajometro/airports-and-routes";
import type {
  BudgetTier,
  ComfortProfile,
  CompanionProfile,
  MonthNumber,
  SeasonalPhenomenon,
  TripTypeCategory,
  ViajometroCityModel,
} from "@/data/viajometro/types";
import {
  BUDGET_FILTERS,
  COMFORT_FILTERS,
  COMPANION_FILTERS,
  TRIP_TYPE_FILTERS,
  getBiomePresentation,
} from "@/lib/viajometro/biome-adapter";
import {
  MONTH_NAMES_FULL,
  MONTH_NAMES_SHORT,
  matchesBudgetFilter,
} from "@/lib/viajometro/city-adapter";
import {
  getPodiumBadgeMeta,
  parseIsoParts,
  rankCitiesWithPillars,
  summarizeDateRange,
  toIsoDate,
} from "@/lib/viajometro/daily-score-engine";
import { formatIsoToBr } from "@/lib/viajometro/affiliate-links";
import {
  readSavedOriginCode,
  saveOriginCode,
} from "@/lib/viajometro/origin-storage";
import { BrandLogoSlot } from "./BrandLogoSlot";
import {
  DestinationSearchBar,
  filterDestinationOptions,
  type DestinationSearchOption,
} from "./DestinationSearchBar";
import { DestinationImage } from "./DestinationImage";
import { OriginAirportSelector } from "./OriginAirportSelector";
import { TucTourEmblem } from "./TucTourEmblem";
import {
  TucMascotProvider,
  TucSectionPerchBar,
  TucWizardPerchBar,
} from "./TucMascotGuide";
import {
  getHomeTucMessage,
  type HomeTucTargetId,
} from "@/lib/viajometro/tuc-messages";

const HOME_SCROLL_TARGETS = ["home-results"];
import { ViajometroBrandMark } from "./ViajometroBrandMark";

interface ViajometroHomeProps {
  cities: ViajometroCityModel[];
}

const WEEKDAYS_SHORT = ["D", "S", "T", "Q", "Q", "S", "S"];

type WizardStepId = 1 | 2 | 3 | 4;

const WIZARD_STEPS: Array<{
  id: WizardStepId;
  shortTitle: string;
  question: string;
}> = [
  { id: 1, shortTitle: "Quando?", question: "Quando você pensa em viajar?" },
  {
    id: 2,
    shortTitle: "Estilos",
    question: "Que tipos de viagem você curte? (pode escolher vários)",
  },
  { id: 3, shortTitle: "Quem vai?", question: "Quem vai nessa viagem com você?" },
  {
    id: 4,
    shortTitle: "Orçamento",
    question: "Qual estilo econômico e ritmo você prefere?",
  },
];

function splitHighlightsForCard(
  activePhenomena: SeasonalPhenomenon[],
  lowTideBadge: string | null
): {
  heroBadge: string | null;
  naturalChip: SeasonalPhenomenon | null;
  eventChip: SeasonalPhenomenon | null;
} {
  const positiveNaturals = activePhenomena.filter(
    (ph) => ph.kind === "positive" && ph.category !== "evento"
  );
  const positiveEvents = activePhenomena.filter(
    (ph) => ph.kind === "positive" && ph.category === "evento"
  );
  const firstNatural = positiveNaturals[0] ?? null;
  const firstEvent = positiveEvents[0] ?? null;

  return {
    heroBadge: lowTideBadge ?? firstNatural?.shortTag ?? firstEvent?.shortTag ?? null,
    naturalChip: firstNatural,
    eventChip: firstEvent,
  };
}

export function ViajometroHome({ cities }: ViajometroHomeProps) {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState<WizardStepId>(1);
  const [scrollTucTarget, setScrollTucTarget] = useState<HomeTucTargetId | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTripTypes, setSelectedTripTypes] = useState<TripTypeCategory[]>([]);
  const [companionFilter, setCompanionFilter] = useState<CompanionProfile | "todos">("todos");
  const [budgetFilter, setBudgetFilter] = useState<BudgetTier | "todos">("todos");
  const [comfortFilter, setComfortFilter] = useState<ComfortProfile | "todos">("todos");
  const [originCode, setOriginCode] = useState<string | null>(null);
  const [step4Touched, setStep4Touched] = useState(false);
  const [dateMode, setDateMode] = useState<"flexible" | "exact">("flexible");
  const [monthWindowPage, setMonthWindowPage] = useState<0 | 1>(0);

  // Valores iniciais determinísticos para SSR, sincronizados com `new Date()` no cliente
  const [todayParts, setTodayParts] = useState<{
    year: number;
    month: MonthNumber;
    day: number;
    iso: string;
  }>({
    year: 2026,
    month: 11,
    day: 22,
    iso: "2026-11-22",
  });

  const [selectedMonth, setSelectedMonth] = useState<MonthNumber>(11);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [checkInIso, setCheckInIso] = useState<string | null>(null);
  const [checkOutIso, setCheckOutIso] = useState<string | null>(null);
  const [calViewYear, setCalViewYear] = useState<number>(2026);
  const [calViewMonth, setCalViewMonth] = useState<MonthNumber>(11);

  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1) as MonthNumber;
    const day = now.getDate();
    const iso = toIsoDate(year, month, day);
    setTodayParts({ year, month, day, iso });
    const daysRemaining = new Date(year, month, 0).getDate() - day;
    const defaultMonth =
      daysRemaining < 4 ? (((month % 12) + 1) as MonthNumber) : month;
    const defaultYear = daysRemaining < 4 && month === 12 ? year + 1 : year;
    setSelectedMonth(defaultMonth);
    setSelectedYear(defaultYear);
    setCalViewYear(defaultYear);
    setCalViewMonth(defaultMonth);
    const savedOrigin = readSavedOriginCode();
    if (savedOrigin) setOriginCode(savedOrigin);
  }, []);

  function handleChangeOrigin(code: string | null) {
    setOriginCode(code);
    setStep4Touched(true);
    saveOriginCode(code);
  }

  // Lista completa dos próximos 24 meses dividida em 2 páginas de 12 meses
  const next24Months = useMemo(() => {
    return Array.from({ length: 24 }, (_, idx) => {
      const dt = new Date(todayParts.year, todayParts.month - 1 + idx, 1);
      const m = (dt.getMonth() + 1) as MonthNumber;
      const y = dt.getFullYear();
      return {
        month: m,
        year: y,
        shortLabel: MONTH_NAMES_SHORT[m],
        fullLabel: MONTH_NAMES_FULL[m],
      };
    });
  }, [todayParts]);

  const visible12Months = useMemo(() => {
    const start = monthWindowPage === 0 ? 0 : 12;
    return next24Months.slice(start, start + 12);
  }, [next24Months, monthWindowPage]);

  const visibleWindowLabel = useMemo(() => {
    const first = visible12Months[0];
    const last = visible12Months[visible12Months.length - 1];
    if (!first || !last) return "";
    return `${first.shortLabel}/${first.year} – ${last.shortLabel}/${last.year}`;
  }, [visible12Months]);

  const max24MonthLimit = useMemo(() => {
    const last = next24Months[next24Months.length - 1];
    if (!last) return { year: todayParts.year + 2, month: todayParts.month, maxIso: "2028-12-31" };
    const totalDays = new Date(last.year, last.month, 0).getDate();
    return {
      year: last.year,
      month: last.month,
      maxIso: toIsoDate(last.year, last.month, totalDays),
    };
  }, [next24Months, todayParts.year, todayParts.month]);

  const canGoPrevCal =
    calViewYear > todayParts.year ||
    (calViewYear === todayParts.year && calViewMonth > todayParts.month);

  const canGoNextCal =
    calViewYear < max24MonthLimit.year ||
    (calViewYear === max24MonthLimit.year && calViewMonth < max24MonthLimit.month);

  const exactCalCells = useMemo(() => {
    const firstWd = new Date(calViewYear, calViewMonth - 1, 1).getDay();
    const daysInMonth = new Date(calViewYear, calViewMonth, 0).getDate();
    const cells: Array<{ day: number; iso: string; isPast: boolean } | null> = [];
    for (let i = 0; i < firstWd; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIsoDate(calViewYear, calViewMonth, day);
      cells.push({ day, iso, isPast: iso < todayParts.iso });
    }
    return cells;
  }, [calViewYear, calViewMonth, todayParts.iso]);

  function handleExactDayClick(iso: string, isPast: boolean) {
    if (isPast) return;
    const [y, m] = iso.split("-").map(Number);

    if (!checkInIso || (checkInIso && checkOutIso) || iso <= checkInIso) {
      setCheckInIso(iso);
      setCheckOutIso(null);
      setSelectedYear(y);
      setSelectedMonth(m as MonthNumber);
      return;
    }

    setCheckOutIso(iso);
    const [sy, sm] = checkInIso.split("-").map(Number);
    setSelectedYear(sy);
    setSelectedMonth(sm as MonthNumber);
  }

  function handleNativeCheckInChange(val: string) {
    if (!val) {
      setCheckInIso(null);
      setCheckOutIso(null);
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val) || val < todayParts.iso) return;
    const [y, m] = val.split("-").map(Number);
    setCheckInIso(val);
    setSelectedYear(y);
    setSelectedMonth(m as MonthNumber);
    setCalViewYear(y);
    setCalViewMonth(m as MonthNumber);
    if (checkOutIso && checkOutIso <= val) {
      setCheckOutIso(null);
    }
  }

  function handleNativeCheckOutChange(val: string) {
    if (!val) {
      setCheckOutIso(null);
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val) || val < todayParts.iso) return;
    if (!checkInIso) {
      const [y, m] = val.split("-").map(Number);
      setCheckInIso(val);
      setSelectedYear(y);
      setSelectedMonth(m as MonthNumber);
      setCalViewYear(y);
      setCalViewMonth(m as MonthNumber);
      return;
    }
    if (val > checkInIso) {
      setCheckOutIso(val);
    }
  }

  function toggleTripType(id: TripTypeCategory) {
    setSelectedTripTypes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const searchOptions = useMemo<DestinationSearchOption[]>(
    () =>
      cities.map((c) => ({
        slug: c.slug,
        name: c.name,
        state: c.state,
        stateName: c.stateName,
        region: c.region,
        biome: c.biome,
      })),
    [cities]
  );

  // Ranking personalizado (clima + maré/fenômenos + eventos + bolso + logística + perfil/estilos)
  const rankedCards = useMemo(() => {
    const q = searchQuery.trim();
    const matchingSlugs = q
      ? new Set(filterDestinationOptions(searchOptions, q).map((opt) => opt.slug))
      : null;

    const filtered = cities.filter((city) => {
      if (
        selectedTripTypes.length > 0 &&
        !selectedTripTypes.some((style) => city.tripTypes.includes(style))
      ) {
        return false;
      }
      if (matchingSlugs && !matchingSlugs.has(city.slug)) {
        return false;
      }
      return true;
    });

    const personalFilters = {
      companion: companionFilter,
      budget: budgetFilter,
      comfort: comfortFilter,
      tripTypes: selectedTripTypes,
    };

    const estimatedTravelers =
      companionFilter === "solo" ? 1 : companionFilter === "familia" ? 3 : 2;

    if (dateMode === "exact" && checkInIso) {
      const startMonth = parseIsoParts(checkInIso).month;
      return filtered
        .filter((city) => matchesBudgetFilter(city, startMonth, budgetFilter))
        .map((city) => {
          const summary = summarizeDateRange(
            city,
            checkInIso,
            checkOutIso,
            personalFilters
          );
          const monthRecord =
            city.months.find((m) => m.month === summary.primaryMonth) ??
            city.months[0];
          const podium = getPodiumBadgeMeta(summary.averageScore);
          const lowTideBadge =
            city.tideProfile?.dependsOnLowTide &&
            summary.idealLowTideDaysCount > 0 &&
            summary.bestPreciseTide
              ? `🌊 Maré ${summary.bestPreciseTide.daytimeLowM.toFixed(1).replace(".", ",")}m`
              : null;

          const matchedTripTypesCount =
            selectedTripTypes.length > 0
              ? selectedTripTypes.filter((t) => city.tripTypes.includes(t)).length
              : 0;

          const highlights = splitHighlightsForCard(
            summary.activePhenomena,
            lowTideBadge
          );

          const dynBudget = estimateTripBudgetByOrigin({
            city,
            month: summary.primaryMonth,
            seasonalMultiplier: summary.effectiveMultiplier,
            nightsCount: Math.max(1, summary.nightsCount || 3),
            travelersCount: estimatedTravelers,
            originCode,
            budgetTier: budgetFilter,
          });

          return {
            city,
            record: monthRecord,
            score: summary.averageScore,
            exactScore: summary.averageExactScore,
            estimatedTripTotalBRL: dynBudget.totalBRL,
            budgetDays: dynBudget.daysCount,
            budgetTravelers: dynBudget.travelersCount,
            podium,
            matchReason: summary.matchReason,
            matchedTripTypesCount,
            ...highlights,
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

    return rankCitiesWithPillars(filtered, selectedMonth, personalFilters).map(
      ({
        city,
        record,
        score,
        exactScore,
        matchReason,
        matchedTripTypesCount,
        activePhenomena,
      }) => {
        const podium = getPodiumBadgeMeta(score);
        const highlights = splitHighlightsForCard(activePhenomena, null);
        const monthMult =
          record.seasonalMultiplier ??
          (record.season === "alta" ? 1.28 : record.season === "baixa" ? 0.85 : 1);
        const dynBudget = estimateTripBudgetByOrigin({
          city,
          month: selectedMonth,
          seasonalMultiplier: monthMult,
          nightsCount: 3,
          travelersCount: estimatedTravelers,
          originCode,
          budgetTier: budgetFilter,
        });
        const finalEstimateBRL = dynBudget.totalBRL;

        return {
          city,
          record,
          score,
          exactScore,
          estimatedTripTotalBRL: finalEstimateBRL,
          budgetDays: dynBudget.daysCount,
          budgetTravelers: dynBudget.travelersCount,
          matchReason,
          matchedTripTypesCount,
          podium,
          ...highlights,
        };
      }
    );
  }, [
    cities,
    searchQuery,
    selectedTripTypes,
    companionFilter,
    budgetFilter,
    comfortFilter,
    originCode,
    dateMode,
    checkInIso,
    checkOutIso,
    selectedMonth,
    searchOptions,
  ]);

  function buildCityHref(slug: string): string {
    const params = new URLSearchParams();
    if (dateMode === "exact" && checkInIso) {
      params.set("checkin", checkInIso);
      if (checkOutIso) params.set("checkout", checkOutIso);
    } else {
      params.set("month", String(selectedMonth));
      params.set("year", String(selectedYear));
    }
    if (companionFilter !== "todos") {
      params.set("companion", companionFilter);
    }
    if (budgetFilter !== "todos") {
      params.set("budget", budgetFilter);
    }
    if (comfortFilter !== "todos") {
      params.set("comfort", comfortFilter);
    }
    if (originCode) {
      params.set("from", originCode);
    }
    if (selectedTripTypes.length > 0) {
      params.set("vibe", selectedTripTypes.join(","));
    }
    return `/viajometro/${slug}?${params.toString()}`;
  }

  const hasActiveFilters =
    selectedTripTypes.length > 0 ||
    companionFilter !== "todos" ||
    budgetFilter !== "todos" ||
    comfortFilter !== "todos" ||
    originCode !== null ||
    searchQuery.trim().length > 0;

  function resetAllFilters() {
    setSelectedTripTypes([]);
    setCompanionFilter("todos");
    setBudgetFilter("todos");
    setComfortFilter("todos");
    handleChangeOrigin(null);
    setStep4Touched(false);
    setSearchQuery("");
  }

  function scrollToResults() {
    const el = document.getElementById("explorar-destinos");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const periodHeadline =
    dateMode === "exact" && checkInIso
      ? checkOutIso
        ? `${formatIsoToBr(checkInIso)} a ${formatIsoToBr(checkOutIso)}`
        : formatIsoToBr(checkInIso)
      : `${MONTH_NAMES_FULL[selectedMonth]} de ${selectedYear}`;

  const currentWizardStep = WIZARD_STEPS.find((s) => s.id === activeStep) ?? WIZARD_STEPS[0];

  const activeCompanionLabel =
    COMPANION_FILTERS.find((c) => c.id === companionFilter) ?? null;
  const activeBudgetLabel =
    BUDGET_FILTERS.find((b) => b.id === budgetFilter) ?? null;
  const activeComfortLabel =
    COMFORT_FILTERS.find((c) => c.id === comfortFilter) ?? null;
  const activeOriginAirport = getOriginAirportByCode(originCode);
  const isRoadOrigin = originCode === NO_FLIGHT_ORIGIN_CODE;

  const activeTucTarget: HomeTucTargetId =
    scrollTucTarget ?? (`wizard-step-${activeStep}` as HomeTucTargetId);

  const homeTucMessage = useMemo(
    () =>
      getHomeTucMessage({
        activeTarget: activeTucTarget,
        periodHeadline,
        rankedCount: rankedCards.length,
        selectedTripTypesCount: selectedTripTypes.length,
        companionLabel: activeCompanionLabel?.label ?? null,
      }),
    [
      activeTucTarget,
      periodHeadline,
      rankedCards.length,
      selectedTripTypes.length,
      activeCompanionLabel?.label,
    ]
  );

  function goToWizardStep(stepId: WizardStepId) {
    setScrollTucTarget(null);
    setActiveStep(stepId);
  }

  return (
    <TucMascotProvider
      activeTargetId={activeTucTarget}
      message={homeTucMessage}
      scrollTargets={HOME_SCROLL_TARGETS}
      onScrollTargetChange={(id) => setScrollTucTarget(id as HomeTucTargetId | null)}
    >
      <div className="min-h-screen overflow-x-clip bg-tt-bg text-tt-primary">
      {/* CABEÇALHO LUMINOSO */}
      <header className="sticky top-0 z-30 border-b tt-border-subtle bg-tt-surface/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3">
          <BrandLogoSlot href="/" />
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/viajometro/comparar"
              className="hidden items-center gap-1.5 rounded-full border tt-border-accent tt-tint-accent px-3 py-1.5 text-xs font-bold text-tt-accent transition-colors hover:bg-tt-accent hover:text-white md:inline-flex"
            >
              <Swords className="h-3.5 w-3.5" aria-hidden="true" />
              Duelo 1×1
            </Link>
            <Link
              href="/conheca-o-tuc"
              className="hidden items-center gap-1.5 rounded-full border tt-border-toucan tt-tint-toucan px-3 py-1.5 text-xs font-bold text-tt-toucan-deep transition-colors hover:bg-tt-toucan/15 md:inline-flex"
            >
              Conheça o Tuc
            </Link>
            <span className="hidden rounded-full tt-tint-gold border tt-border-gold px-3 py-1 text-xs font-bold text-tt-primary md:inline-flex">
              ☀️ {cities.length} destinos pelo Brasil
            </span>
            <a
              href="#explorar-destinos"
              className="inline-flex min-h-10 items-center gap-1 rounded-full bg-tt-primary px-3 py-1.5 text-[11px] font-bold text-tt-surface shadow-2xs transition-opacity hover:opacity-95 sm:min-h-9 sm:px-4 sm:text-xs"
            >
              <span className="hidden sm:inline">Ver destinos</span>
              <span className="sm:hidden">Destinos</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* HERO SOLAR & MOTOR DE DESCOBERTA */}
      <section className="tt-solar-hero border-b tt-border-subtle">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-5">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border tt-border-toucan bg-tt-surface/95 px-3 py-1 shadow-xs">
              <ViajometroBrandMark size="sm" variant="light" />
              <span className="h-4 w-[1px] bg-tt-gold/60" aria-hidden="true" />
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold text-tt-toucan-deep sm:text-xs">
                <Sun className="h-3.5 w-3.5 shrink-0 text-tt-toucan" aria-hidden="true" />
                <span className="sm:hidden">Planejador de viagens</span>
                <span className="hidden sm:inline">Seu planejador inteligente de viagens</span>
              </span>
            </div>

            <h1 className="mt-2.5 text-2xl leading-[1.12] font-black tracking-tight text-tt-primary sm:text-4xl">
              Descubra o destino perfeito para os dias das suas{" "}
              <span className="tt-brand-serif italic text-tt-toucan-deep">férias</span>
            </h1>

            <p className="mx-auto mt-2 max-w-2xl text-xs leading-snug tt-muted-text sm:text-sm">
              Cruzamos clima histórico, marés, fenômenos naturais, eventos da época e orçamento
              para indicar quando e para onde ir no Brasil sem surpresas.
            </p>

            {/* Barra de busca inteligente com sugestões de todos os destinos atendidos */}
            <div className="mx-auto mt-3.5 max-w-xl">
              <DestinationSearchBar
                variant="hero"
                options={searchOptions}
                value={searchQuery}
                onValueChange={setSearchQuery}
                onSelectDestination={(opt) => router.push(buildCityHref(opt.slug))}
                placeholder="Buscar destino (ex: Gramado, Pipa...)"
                ariaLabel="Buscar destino atendido no Brasil"
              />
            </div>
          </div>

          {/* BARRA DE POUSO EM FLUXO NORMAL + QUESTIONÁRIO SEQUENCIAL DE 4 PASSOS */}
          <div className="mx-auto mt-3.5 max-w-4xl">
            <TucWizardPerchBar activeStep={activeStep} />

            <div
              data-tuc-wizard-rail
              className="overflow-hidden rounded-3xl border tt-border-subtle bg-tt-surface shadow-md"
            >
            {/* Barra de progresso contínua no topo */}
            <div
              className="h-1.5 w-full overflow-hidden rounded-t-3xl bg-tt-bg"
              aria-hidden="true"
            >
              <div
                className="h-full bg-gradient-to-r from-tt-accent via-tt-toucan to-tt-mango transition-all duration-300"
                style={{ width: `${(activeStep / 4) * 100}%` }}
              />
            </div>

            {/* Navegação pelos 4 passos */}
            <div className="border-b tt-border-subtle bg-tt-bg/60 px-3 pt-2.5 pb-2 sm:px-5">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="grid flex-1 grid-cols-2 gap-1.5 sm:grid-cols-4"
                  role="tablist"
                  aria-label="Etapas para encontrar seu destino ideal"
                >
                  {WIZARD_STEPS.map((step) => {
                    const isCurrent = activeStep === step.id;
                    const isCompleted =
                      (step.id === 1 && (dateMode === "flexible" || Boolean(checkInIso))) ||
                      (step.id === 2 && selectedTripTypes.length > 0) ||
                      (step.id === 3 && companionFilter !== "todos") ||
                      (step.id === 4 &&
                        (budgetFilter !== "todos" ||
                          comfortFilter !== "todos" ||
                          (step4Touched && originCode !== null)));

                    return (
                      <button
                        key={step.id}
                        id={`wizard-tab-${step.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-controls="wizard-tabpanel"
                        data-tuc-perch={`wizard-step-${step.id}`}
                        onClick={() => goToWizardStep(step.id)}
                        className={`flex min-h-10 items-center justify-start gap-1.5 rounded-xl border px-2.5 py-1.5 text-left transition-all sm:px-3 ${
                          isCurrent
                            ? "border-tt-accent bg-tt-surface text-tt-primary shadow-2xs ring-1 ring-tt-accent/25"
                            : isCompleted
                              ? "tt-border-subtle bg-tt-surface/80 text-tt-primary hover:tt-border-accent"
                              : "border-transparent bg-transparent tt-muted-text hover:bg-tt-surface/60 hover:text-tt-primary"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                            isCurrent
                              ? "bg-tt-accent text-white"
                              : isCompleted
                                ? "bg-emerald-600 text-white"
                                : "bg-tt-primary/10 text-tt-primary"
                          }`}
                        >
                          {isCompleted && !isCurrent ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            step.id
                          )}
                        </span>
                        <span className="truncate text-[11px] font-extrabold sm:text-xs">
                          {step.shortTitle}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    title="Limpar filtros ativos"
                    className="hidden min-h-10 shrink-0 items-center justify-center gap-1 rounded-xl border tt-border-subtle bg-tt-surface px-2.5 py-1 text-[11px] font-bold text-tt-primary transition-colors hover:tt-border-accent sm:inline-flex"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                    <span>Limpar</span>
                  </button>
                )}
              </div>

              {/* Resumo compacto sempre visível do que foi selecionado */}
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-full border tt-border-subtle bg-tt-surface px-3 py-1 font-bold text-tt-primary hover:tt-border-accent"
                >
                  <CalendarDays className="h-3 w-3 text-tt-accent" aria-hidden="true" />
                  {periodHeadline}
                </button>

                {selectedTripTypes.map((typeId) => {
                  const meta = TRIP_TYPE_FILTERS.find((f) => f.id === typeId);
                  if (!meta) return null;
                  return (
                    <button
                      key={typeId}
                      type="button"
                      onClick={() => toggleTripType(typeId)}
                      title="Remover estilo"
                      className="inline-flex min-h-8 items-center gap-1 rounded-full bg-tt-primary px-3 py-1 font-bold text-white"
                    >
                      {meta.emoji} {meta.label}
                      <span aria-hidden="true" className="opacity-75">
                        ×
                      </span>
                    </button>
                  );
                })}

                {activeCompanionLabel && (
                  <button
                    type="button"
                    onClick={() => setActiveStep(3)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full tt-tint-accent border tt-border-accent px-3 py-1 font-bold text-tt-accent"
                  >
                    {activeCompanionLabel.emoji} {activeCompanionLabel.label}
                  </button>
                )}

                {activeBudgetLabel && (
                  <button
                    type="button"
                    onClick={() => setActiveStep(4)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full tt-tint-gold border tt-border-gold px-3 py-1 font-bold text-tt-primary"
                  >
                    {activeBudgetLabel.emoji} {activeBudgetLabel.label}
                  </button>
                )}

                {activeComfortLabel && (
                  <button
                    type="button"
                    onClick={() => setActiveStep(4)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full tt-tint-accent border tt-border-accent px-3 py-1 font-bold text-tt-accent"
                  >
                    {activeComfortLabel.emoji} {activeComfortLabel.label}
                  </button>
                )}

                {(activeOriginAirport || isRoadOrigin) && (
                  <button
                    type="button"
                    onClick={() => setActiveStep(4)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full border tt-border-subtle bg-tt-surface px-3 py-1 font-bold text-tt-primary hover:tt-border-accent"
                  >
                    {isRoadOrigin
                      ? "🚗 Sem aéreo"
                      : `✈️ Saindo de ${activeOriginAirport?.code}`}
                  </button>
                )}

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    title="Limpar filtros ativos"
                    className="inline-flex min-h-8 items-center gap-1 rounded-full border tt-border-subtle bg-tt-surface px-3 py-1 font-bold text-tt-primary hover:tt-border-accent sm:hidden"
                  >
                    <RotateCcw className="h-3 w-3 text-tt-accent" aria-hidden="true" />
                    Limpar
                  </button>
                )}
              </div>
            </div>

            {/* Corpo da Etapa Atual */}
            <div
              id="wizard-tabpanel"
              role="tabpanel"
              aria-labelledby={`wizard-tab-${activeStep}`}
              className="p-3.5 sm:p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-full tt-tint-accent px-2.5 text-[11px] font-extrabold text-tt-accent">
                    Passo {activeStep} de 4
                  </span>
                  <h2 className="text-sm font-extrabold text-tt-primary sm:text-lg">
                    {currentWizardStep.question}
                  </h2>
                </div>

                {activeStep === 1 && (
                  <div
                    className="grid grid-cols-2 gap-1 rounded-xl tt-tint-primary p-1 sm:w-auto"
                    role="tablist"
                    aria-label="Modo de escolha da data"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={dateMode === "flexible"}
                      onClick={() => setDateMode("flexible")}
                      className={`min-h-8 rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                        dateMode === "flexible"
                          ? "bg-tt-surface text-tt-primary shadow-2xs"
                          : "tt-muted-text hover:text-tt-primary"
                      }`}
                    >
                      Mês flexível (24m)
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={dateMode === "exact"}
                      onClick={() => setDateMode("exact")}
                      className={`min-h-8 rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                        dateMode === "exact"
                          ? "bg-tt-surface text-tt-primary shadow-2xs"
                          : "tt-muted-text hover:text-tt-primary"
                      }`}
                    >
                      Datas exatas
                    </button>
                  </div>
                )}
              </div>

              {/* ETAPA 1 — QUANDO (ATÉ 24 MESES COM SETAS OU DATAS EXATAS) */}
              {activeStep === 1 && (
                <div className="mt-2.5">
                  {dateMode === "flexible" ? (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border tt-border-subtle bg-tt-bg/70 px-3 py-1.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-extrabold text-tt-primary">
                            {monthWindowPage === 0
                              ? "Próximos 12 meses"
                              : "De 13 a 24 meses à frente"}
                          </span>
                          <span className="rounded-full bg-tt-surface px-2 py-0.5 text-[11px] font-bold tt-muted-text">
                            {visibleWindowLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={monthWindowPage === 0}
                            onClick={() => setMonthWindowPage(0)}
                            aria-label="Ver primeiros 12 meses"
                            className="inline-flex h-8 items-center gap-1 rounded-xl border tt-border-subtle bg-tt-surface px-2.5 text-xs font-bold text-tt-primary transition-colors hover:tt-border-accent disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            <span className="hidden sm:inline">12m atuais</span>
                          </button>

                          <button
                            type="button"
                            disabled={monthWindowPage === 1}
                            onClick={() => setMonthWindowPage(1)}
                            aria-label="Avançar para planejar até 24 meses à frente"
                            className="inline-flex h-8 items-center gap-1 rounded-xl border tt-border-accent bg-tt-surface px-2.5 text-xs font-extrabold text-tt-accent shadow-2xs transition-colors hover:bg-tt-accent hover:text-white disabled:cursor-not-allowed disabled:border-transparent disabled:opacity-40"
                          >
                            <span>+12 meses (até 24m)</span>
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
                        {visible12Months.map((item) => {
                          const isActive =
                            selectedMonth === item.month && selectedYear === item.year;
                          return (
                            <button
                              key={`${item.year}-${item.month}`}
                              type="button"
                              onClick={() => {
                                setSelectedMonth(item.month);
                                setSelectedYear(item.year);
                              }}
                              className={`flex min-h-11 flex-col items-center justify-center rounded-xl border px-1.5 py-1 text-center transition-all ${
                                isActive
                                  ? "border-tt-accent bg-tt-accent text-white shadow-sm"
                                  : "tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent hover:bg-white"
                              }`}
                            >
                              <span className="text-xs font-extrabold sm:text-sm">
                                {item.shortLabel}
                              </span>
                              <span
                                className={`text-[10px] font-semibold ${
                                  isActive ? "text-white/90" : "tt-muted-text"
                                }`}
                              >
                                {item.year}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-[310px_1fr] md:items-center">
                      {/* Mobile: calendário nativo do smartphone */}
                      <div className="min-w-0 space-y-3 rounded-2xl border tt-border-subtle bg-tt-bg p-3.5 md:hidden">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-tt-primary">
                            Escolha suas datas (até 24m)
                          </span>
                          <span className="text-[11px] font-semibold tt-muted-text">
                            Calendário do celular
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <label className="block min-w-0">
                            <span className="mb-1 block text-[11px] font-bold tt-muted-text">
                              Data de ida
                            </span>
                            <input
                              type="date"
                              min={todayParts.iso}
                              max={max24MonthLimit.maxIso}
                              value={checkInIso ?? ""}
                              onChange={(e) => handleNativeCheckInChange(e.target.value)}
                              onClick={(e) => {
                                try {
                                  e.currentTarget.showPicker?.();
                                } catch {}
                              }}
                              aria-label="Data de ida"
                              className="min-h-11 w-full min-w-0 rounded-xl border tt-border-subtle bg-tt-surface px-3 py-2 text-sm font-bold text-tt-primary focus:border-tt-accent focus:outline-none"
                            />
                          </label>
                          <label className="block min-w-0">
                            <span className="mb-1 block text-[11px] font-bold tt-muted-text">
                              Data de volta (opcional)
                            </span>
                            <input
                              type="date"
                              min={checkInIso ?? todayParts.iso}
                              max={max24MonthLimit.maxIso}
                              value={checkOutIso ?? ""}
                              onChange={(e) => handleNativeCheckOutChange(e.target.value)}
                              onClick={(e) => {
                                try {
                                  e.currentTarget.showPicker?.();
                                } catch {}
                              }}
                              aria-label="Data de volta (opcional)"
                              className="min-h-11 w-full min-w-0 rounded-xl border tt-border-subtle bg-tt-surface px-3 py-2 text-sm font-bold text-tt-primary focus:border-tt-accent focus:outline-none"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Desktop: calendário visual */}
                      <div className="hidden rounded-2xl border tt-border-subtle bg-tt-bg p-3.5 md:block">
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            disabled={!canGoPrevCal}
                            onClick={() =>
                              calViewMonth === 1
                                ? (setCalViewYear((y) => y - 1), setCalViewMonth(12))
                                : setCalViewMonth((m) => (m - 1) as MonthNumber)
                            }
                            aria-label="Mês anterior"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border tt-border-subtle bg-tt-surface disabled:opacity-30"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <span className="text-xs font-extrabold text-tt-primary">
                            {MONTH_NAMES_FULL[calViewMonth]} {calViewYear}
                          </span>
                          <button
                            type="button"
                            disabled={!canGoNextCal}
                            onClick={() =>
                              calViewMonth === 12
                                ? (setCalViewYear((y) => y + 1), setCalViewMonth(1))
                                : setCalViewMonth((m) => (m + 1) as MonthNumber)
                            }
                            aria-label="Próximo mês"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border tt-border-subtle bg-tt-surface disabled:opacity-30"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[10px] font-bold tt-muted-text">
                          {WEEKDAYS_SHORT.map((d, i) => (
                            <span key={`${d}-${i}`}>{d}</span>
                          ))}
                        </div>

                        <div className="mt-1 grid grid-cols-7 gap-1">
                          {exactCalCells.map((cell, idx) => {
                            if (!cell) return <span key={`e-${idx}`} className="h-8" />;
                            const isEdge =
                              cell.iso === checkInIso || cell.iso === checkOutIso;
                            const inRange =
                              Boolean(checkInIso && checkOutIso) &&
                              cell.iso > (checkInIso ?? "") &&
                              cell.iso < (checkOutIso ?? "");
                            return (
                              <button
                                key={cell.iso}
                                type="button"
                                disabled={cell.isPast}
                                onClick={() => handleExactDayClick(cell.iso, cell.isPast)}
                                className={`flex h-8 items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                                  cell.isPast
                                    ? "cursor-not-allowed text-tt-primary/25 line-through"
                                    : isEdge
                                      ? "bg-tt-accent text-white"
                                      : inRange
                                        ? "tt-tint-accent text-tt-primary"
                                        : "bg-tt-surface text-tt-primary hover:tt-tint-accent"
                                }`}
                              >
                                {cell.day}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="min-w-0 space-y-2.5 rounded-2xl bg-tt-bg p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold uppercase tracking-wide text-tt-accent">
                              {checkInIso
                                ? "Campeões para suas datas"
                                : "Campeões do período"}
                            </p>
                            <p className="mt-0.5 text-sm font-extrabold text-tt-primary">
                              {checkInIso
                                ? checkOutIso
                                  ? `Ida ${formatIsoToBr(checkInIso)} → Volta ${formatIsoToBr(checkOutIso)}`
                                  : `Ida ${formatIsoToBr(checkInIso)}`
                                : `Selecione um dia no calendário (${MONTH_NAMES_FULL[selectedMonth]})`}
                            </p>
                          </div>
                          {checkInIso && (
                            <button
                              type="button"
                              onClick={() => {
                                setCheckInIso(null);
                                setCheckOutIso(null);
                              }}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border tt-border-subtle bg-tt-surface px-2.5 py-1 text-xs font-bold text-tt-primary hover:tt-border-accent"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              Limpar
                            </button>
                          )}
                        </div>

                        {rankedCards.length > 0 && (
                          <div className="space-y-1.5">
                            {rankedCards.slice(0, 3).map((item, idx) => (
                              <Link
                                key={item.city.slug}
                                href={buildCityHref(item.city.slug)}
                                className="flex min-w-0 items-center justify-between gap-2 rounded-xl border tt-border-subtle bg-tt-surface px-3 py-2 hover:tt-border-accent"
                              >
                                <span className="truncate text-xs font-bold text-tt-primary">
                                  <strong className="mr-1.5 text-tt-accent">{idx + 1}º</strong>
                                  {item.city.name} ({item.city.state})
                                </span>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${item.podium.badgeClass}`}
                                >
                                  {item.podium.medal} {item.score}
                                </span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ETAPA 2 — ESTILOS DE VIAGEM (10 OPÇÕES COM SELEÇÃO MÚLTIPLA) */}
              {activeStep === 2 && (
                <div className="mt-4 space-y-3">
                  <p className="text-xs tt-muted-text">
                    Marque um ou mais interesses — priorizamos os destinos que reúnem tudo o que
                    você selecionou.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={selectedTripTypes.length === 0}
                      onClick={() => setSelectedTripTypes([])}
                      className={`min-h-10 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                        selectedTripTypes.length === 0
                          ? "bg-tt-primary text-white shadow-xs"
                          : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                      }`}
                    >
                      ✨ Todos os estilos ({cities.length})
                    </button>

                    {TRIP_TYPE_FILTERS.map((opt) => {
                      const active = selectedTripTypes.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleTripType(opt.id)}
                          className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                            active
                              ? "bg-tt-primary text-white shadow-xs ring-2 ring-tt-primary/20"
                              : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>
                            {opt.emoji} {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ETAPA 3 — QUEM VAI */}
              {activeStep === 3 && (
                <div className="mt-4 space-y-3">
                  <p className="text-xs tt-muted-text">
                    Cada companhia valoriza critérios diferentes — desde conforto para famílias até
                    clima romântico ou vida noturna.
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    <button
                      type="button"
                      onClick={() => setCompanionFilter("todos")}
                      className={`flex min-h-12 items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                        companionFilter === "todos"
                          ? "border-tt-accent bg-tt-accent text-white shadow-xs"
                          : "tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                      }`}
                    >
                      <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>✨ Qualquer grupo</span>
                    </button>

                    {COMPANION_FILTERS.map((opt) => {
                      const active = companionFilter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCompanionFilter(opt.id)}
                          className={`flex min-h-12 items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                            active
                              ? "border-tt-accent bg-tt-accent text-white shadow-xs"
                              : "tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                          }`}
                        >
                          <span className="text-base">{opt.emoji}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ETAPA 4 — ORÇAMENTO, ORIGEM & CONFORTO */}
              {activeStep === 4 && (
                <div className="mt-4 space-y-4">
                  <div className="grid gap-4 md:grid-cols-2 md:items-start">
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-tt-primary">
                        <PlaneTakeoff className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                        De onde você vai sair? (para estimar aéreo e pacote)
                      </p>
                      <OriginAirportSelector
                        value={originCode}
                        onChange={handleChangeOrigin}
                        ariaLabel="Selecione seu aeroporto ou cidade de saída"
                      />
                    </div>

                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-tt-primary">
                        <Wallet className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                        Faixa de investimento na viagem
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setBudgetFilter("todos")}
                          className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                            budgetFilter === "todos"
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
                            onClick={() => setBudgetFilter(opt.id)}
                            className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                              budgetFilter === opt.id
                                ? "bg-tt-primary text-white shadow-2xs"
                                : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                            }`}
                          >
                            {opt.emoji} {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-t tt-border-subtle pt-3">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-tt-primary">
                      <Compass className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                      Conforto & acessibilidade nos passeios
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setComfortFilter("todos")}
                        className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                          comfortFilter === "todos"
                            ? "bg-tt-accent text-white"
                            : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                        }`}
                      >
                        ✨ Qualquer
                      </button>
                      {COMFORT_FILTERS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setComfortFilter(opt.id)}
                          className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                            comfortFilter === opt.id
                              ? "bg-tt-accent text-white shadow-2xs"
                              : "border tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                          }`}
                        >
                          {opt.emoji} {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Rodapé do Questionário Sequencial */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t tt-border-subtle pt-2.5">
                <div className="flex items-center gap-2">
                  {activeStep > 1 && (
                    <button
                      type="button"
                      onClick={() => goToWizardStep((activeStep - 1) as WizardStepId)}
                      className="inline-flex min-h-11 items-center gap-1 rounded-xl border tt-border-subtle bg-tt-bg px-3 py-2 text-xs font-bold text-tt-primary hover:tt-border-accent sm:min-h-10"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Voltar
                    </button>
                  )}
                  <span className="text-xs font-semibold tt-muted-text">
                    {rankedCards.length}{" "}
                    {rankedCards.length === 1 ? "destino encontrado" : "destinos encontrados"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {activeStep < 4 ? (
                    <>
                      <button
                        type="button"
                        onClick={scrollToResults}
                        className="hidden min-h-10 items-center rounded-xl px-3 py-2 text-xs font-bold text-tt-accent hover:underline sm:inline-flex"
                      >
                        Ver ranking agora
                      </button>
                      <button
                        type="button"
                        onClick={() => goToWizardStep((activeStep + 1) as WizardStepId)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-tt-primary px-4 py-2 text-xs font-extrabold text-white shadow-xs transition-opacity hover:opacity-95 sm:min-h-10"
                      >
                        Próximo passo
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={scrollToResults}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-tt-accent px-4 py-2 text-xs font-extrabold text-white shadow-xs transition-opacity hover:opacity-95 sm:min-h-10"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Ver {rankedCards.length} destinos recomendados
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* GRADE FOTOGRÁFICA DE DESTINOS */}
      <main
        id="explorar-destinos"
        data-tuc-section="home-results"
        className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6"
      >
        <TucSectionPerchBar perchId="home-results" />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-black tracking-tight text-tt-primary sm:text-2xl">
              Melhores destinos para {periodHeadline}
            </h2>
            <p className="mt-1 text-xs font-medium tt-muted-text sm:text-sm">
              Clima, marés, fenômenos naturais, eventos da época e estimativa de orçamento para a
              sua escolha.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <span className="rounded-full tt-podium-ouro px-2.5 py-0.5">🥇 Ouro 88+</span>
            <span className="rounded-full tt-podium-prata px-2.5 py-0.5">🥈 Prata 75–87</span>
            <span className="rounded-full tt-podium-bronze px-2.5 py-0.5">🥉 Bronze 62–74</span>
            <span className="rounded-full tt-podium-economico px-2.5 py-0.5">
              🛡️ Mais tranquilo &lt;62
            </span>
            <span className="ml-1 text-xs font-semibold tt-muted-text">
              · {rankedCards.length} {rankedCards.length === 1 ? "destino" : "destinos"}
            </span>
            <Link
              href="/viajometro/comparar"
              className="inline-flex min-h-8 items-center gap-1 rounded-full border tt-border-toucan tt-tint-toucan px-3 py-1 text-[11px] font-extrabold text-tt-toucan-deep transition-colors hover:bg-tt-toucan-deep hover:text-white md:hidden"
            >
              <Swords className="h-3 w-3" aria-hidden="true" />
              Duelo 1×1
            </Link>
          </div>
        </div>

        {rankedCards.length === 0 ? (
          <div className="mt-4 rounded-3xl border tt-border-subtle bg-tt-surface p-8 text-center shadow-xs">
            <p className="text-base font-bold text-tt-primary">
              Nenhum destino combina todos esses filtros ao mesmo tempo.
            </p>
            <p className="mt-1 text-xs tt-muted-text">
              Tente ampliar a faixa de orçamento ou remover algum filtro para ver mais opções!
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-tt-accent px-4 py-2 text-xs font-bold text-white"
            >
              Mostrar todos os {cities.length} destinos
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rankedCards.map(
              (
                {
                  city,
                  record,
                  score,
                  podium,
                  estimatedTripTotalBRL,
                  budgetDays,
                  budgetTravelers,
                  heroBadge,
                  naturalChip,
                  eventChip,
                  matchReason,
                },
                index
              ) => {
                const biome = getBiomePresentation(city.biome);

                return (
                  <Link
                    key={city.slug}
                    href={buildCityHref(city.slug)}
                    className="group flex flex-col overflow-hidden rounded-3xl border tt-border-subtle bg-tt-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    {/* Foto vibrante do destino */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <DestinationImage
                        src={city.cardImageUrl}
                        alt={city.imageAlt}
                        biome={city.biome}
                        priority={index < 3}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
                        aria-hidden="true"
                      />

                      {/* Selo metálico do Pódio + destaque principal na foto */}
                      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${podium.badgeClass}`}
                        >
                          {podium.medal} {podium.label} · {score}
                        </span>
                        {heroBadge && (
                          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-tt-primary shadow-xs">
                            {heroBadge}
                          </span>
                        )}
                      </div>

                      {/* Posição ordinal no ranking */}
                      <span className="absolute right-3 bottom-3 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                        {index + 1}º em {MONTH_NAMES_SHORT[selectedMonth]}/{String(selectedYear).slice(-2)}
                      </span>
                    </div>

                    {/* Corpo enxuto com fenômenos naturais e eventos destaques */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-tt-accent">
                            {biome.badgeLabel}
                          </span>
                          <span className="text-xs font-bold tt-muted-text">
                            {record.tempMinC}°–{record.tempMaxC}°C
                          </span>
                        </div>

                        <h3 className="mt-1 text-lg font-extrabold tracking-tight text-tt-primary transition-colors group-hover:text-tt-accent">
                          {city.name}{" "}
                          <span className="font-semibold tt-muted-text">({city.state})</span>
                        </h3>

                        <p className="mt-1.5 text-sm font-medium text-tt-primary/80">
                          {record.biomeConditionLabel}
                        </p>

                        {/* Destaques da época: fenômeno natural + evento cultural/religioso/festivo */}
                        {(naturalChip || eventChip) && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {naturalChip && naturalChip.shortTag !== heroBadge && (
                              <span className="inline-flex items-center rounded-full tt-tint-gold border tt-border-gold px-2.5 py-0.5 text-[11px] font-bold text-tt-primary">
                                {naturalChip.shortTag}
                              </span>
                            )}
                            {eventChip && eventChip.shortTag !== heroBadge && (
                              <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-950">
                                {eventChip.shortTag}
                              </span>
                            )}
                          </div>
                        )}

                        <p className="mt-2 text-[11px] font-semibold tt-muted-text">
                          Est. {budgetDays}d (
                          {budgetTravelers === 1
                            ? "1 pessoa"
                            : budgetTravelers === 2
                              ? "casal"
                              : `${budgetTravelers} pessoas`}
                          {isRoadOrigin
                            ? " · sem aéreo"
                            : activeOriginAirport
                              ? ` · de ${activeOriginAirport.code}`
                              : ""}
                          ):{" "}
                          <strong className="whitespace-nowrap text-tt-primary">
                            ~R${"\u00A0"}{estimatedTripTotalBRL.toLocaleString("pt-BR")}
                          </strong>
                          {city.scarcityProfile.advanceBookingTier === "alta"
                            ? " · Reserve antes"
                            : ""}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t tt-border-subtle pt-3 text-xs font-bold">
                        <span className="truncate tt-muted-text">
                          {matchReason
                            ? matchReason
                            : city.budgetTier === "economico"
                              ? "💰 Faixa Econômica"
                              : city.budgetTier === "conforto"
                                ? "👑 Faixa Conforto"
                                : "💎 Faixa Padrão"}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-tt-accent transition-transform group-hover:translate-x-0.5">
                          Ver detalhes
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              }
            )}
          </div>
        )}
      </main>

      {/* BANNER EDITORIAL: CONHEÇA O TUC E AS ESPÉCIES DO BRASIL */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <div className="tt-solar-hero flex flex-col justify-between gap-4 rounded-3xl border tt-border-toucan p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border tt-border-toucan bg-tt-surface shadow-2xs">
              <TucTourEmblem className="h-8 w-9" />
            </div>
            <div>
              <p className="text-[11px] font-extrabold tracking-wide text-tt-toucan-deep uppercase">
                Nosso mascote brasileiro
              </p>
              <h2 className="mt-0.5 text-base font-black text-tt-primary sm:text-lg">
                Por que um tucano guia a TucTour?
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed tt-muted-text">
                Conheça a história do Tuc e descubra destaques reais entre as 22 espécies de
                tucanos e araçaris que dão cor às matas e serras do Brasil.
              </p>
            </div>
          </div>
          <Link
            href="/conheca-o-tuc"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-tt-toucan-deep px-4 py-2.5 text-xs font-extrabold text-white shadow-2xs transition-opacity hover:opacity-95 sm:text-sm"
          >
            Conheça o Tuc e as espécies do Brasil
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* RODAPÉ LEVE E TRANSPARENTE COM MARCA OFICIAL */}
      <footer className="mt-12 border-t tt-border-subtle bg-tt-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-8 text-center sm:px-6">
          <BrandLogoSlot href="/" />
          <p className="mx-auto max-w-xl text-xs leading-relaxed tt-muted-text">
            Recomendações calculadas com estimativas de clima por mês, maré calculada por porto
            (não é a tábua oficial), calendário de eventos regionais, acessibilidade dos passeios, oferta de guias
            credenciados e previsão de 14 dias (Open-Meteo). Valores de hotel e aéreo são
            estimativas sazonais de referência.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold">
            <Link
              href="/viajometro/comparar"
              className="text-tt-accent transition-colors hover:underline"
            >
              Duelo 1×1
            </Link>
            <span className="opacity-30" aria-hidden="true">•</span>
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
          <p className="text-[11px] tt-muted-text">
            TucTour | Viajômetro · Alguns links levam a parceiros e podemos receber comissão, sem
            custo extra para você.
          </p>
        </div>
      </footer>
      </div>
    </TucMascotProvider>
  );
}
