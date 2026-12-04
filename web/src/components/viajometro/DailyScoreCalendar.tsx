"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  Car,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileDown,
  Filter,
  Luggage,
  Radio,
  RotateCcw,
  Sparkles,
  Sun,
  Swords,
  Waves,
  Wind,
} from "lucide-react";
import {
  NO_FLIGHT_ORIGIN_CODE,
  getDestinationAirport,
  getOriginAirportByCode,
} from "@/data/viajometro/airports-and-routes";
import type { BudgetTier, MonthNumber, ViajometroCityModel } from "@/data/viajometro/types";
import {
  buildBookingAffiliateUrl,
  buildDecolarPackageUrl,
  formatIsoToBr,
  resolveSuggestedDateWindow,
} from "@/lib/viajometro/affiliate-links";
import { getBiomePresentation } from "@/lib/viajometro/biome-adapter";
import {
  MONTH_NAMES_FULL,
  MONTH_NAMES_SHORT,
  getMonthRecord,
  type PersonalizedScoreFilters,
} from "@/lib/viajometro/city-adapter";
import {
  calculateDailyScore,
  evaluateMonthWithPillars,
  getPodiumBadgeMeta,
  summarizeDateRange,
  toIsoDate,
  type DailyScoreResult,
  type ScoreTier,
} from "@/lib/viajometro/daily-score-engine";
import type { LiveDailyForecast } from "@/lib/viajometro/live-weather-service";
import { BiomeIcon } from "./BiomeIcon";
import { PillarBreakdownCard } from "./PillarBreakdownCard";

interface DailyScoreCalendarProps {
  city: ViajometroCityModel;
  todayIso: string;
  viewYear: number;
  viewMonth: MonthNumber;
  onChangeView: (year: number, month: MonthNumber) => void;
  selectedStartIso: string | null;
  selectedEndIso: string | null;
  onSelectRange: (startIso: string | null, endIso: string | null) => void;
  personalFilters?: PersonalizedScoreFilters;
  liveForecastMap?: Record<string, LiveDailyForecast> | null;
  originCode?: string | null;
  onChangeOrigin?: (code: string | null) => void;
  travelersCount?: number;
  onChangeTravelers?: (count: number) => void;
  onChangeBudgetTier?: (tier: BudgetTier) => void;
  isAutoSuggestedRange?: boolean;
  autoSuggestionReason?: string | null;
  onSuggestBestWeek?: () => void;
  onScrollToPdfSection?: () => void;
  onFocusBudgetNest?: () => void;
}

const WEEKDAYS_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function formatMetersPt(meters: number): string {
  return `${meters.toFixed(1).replace(".", ",")}m`;
}

function getTierAccentStripClass(tier: ScoreTier): string {
  if (tier === "ouro") return "bg-amber-500";
  if (tier === "prata") return "bg-slate-400";
  if (tier === "bronze") return "bg-orange-500";
  return "bg-blue-500";
}

function getTierScorePillClass(tier: ScoreTier, isSelected: boolean): string {
  if (isSelected) return "bg-white/20 text-white";
  if (tier === "ouro") return "bg-amber-100/90 text-amber-900";
  if (tier === "prata") return "bg-slate-100 text-slate-800";
  if (tier === "bronze") return "bg-orange-100/90 text-orange-900";
  return "bg-sky-100/90 text-sky-900";
}

function getTierPanelClasses(tier: ScoreTier) {
  const scoreForTier =
    tier === "ouro" ? 90 : tier === "prata" ? 80 : tier === "bronze" ? 68 : 50;
  const meta = getPodiumBadgeMeta(scoreForTier);
  return {
    wrapper: meta.panelWrapperClass,
    badge: meta.badgeClass,
    scoreText: meta.scoreTextClass,
    medal: meta.medal,
  };
}

export function DailyScoreCalendar({
  city,
  todayIso,
  viewYear,
  viewMonth,
  onChangeView,
  selectedStartIso,
  selectedEndIso,
  onSelectRange,
  personalFilters,
  liveForecastMap = null,
  originCode = null,
  onChangeOrigin,
  travelersCount = 2,
  onChangeTravelers,
  onChangeBudgetTier,
  isAutoSuggestedRange = false,
  autoSuggestionReason = null,
  onSuggestBestWeek,
  onScrollToPdfSection,
  onFocusBudgetNest,
}: DailyScoreCalendarProps) {
  const biome = getBiomePresentation(city.biome);
  const hasTideData = Boolean(city.tideProfile);
  const isFloodAlertCoast = Boolean(city.tideProfile?.dependsOnFloodAlert);
  const isTidePrimaryCity = Boolean(
    city.tideProfile &&
      (city.tideProfile.dependsOnLowTide ||
        city.tideProfile.attractionMaxTideM !== null ||
        city.tideProfile.dependsOnFloodAlert)
  );
  const isReefCoast = Boolean(
    city.tideProfile &&
      (city.tideProfile.dependsOnLowTide || city.tideProfile.attractionMaxTideM !== null)
  );

  const [calendarMetric, setCalendarMetric] = useState<"tide" | "score">(
    isTidePrimaryCity ? "tide" : "score"
  );
  const [highlightBestTides, setHighlightBestTides] = useState(false);

  useEffect(() => {
    setCalendarMetric(isTidePrimaryCity ? "tide" : "score");
    setHighlightBestTides(false);
  }, [city.slug, isTidePrimaryCity]);

  const effectiveMetric: "tide" | "score" = hasTideData ? calendarMetric : "score";

  const effectiveFilters: PersonalizedScoreFilters = personalFilters ?? {
    companion: "todos",
    budget: "todos",
    comfort: "todos",
  };

  const [todayYear, todayMonth] = todayIso.split("-").map(Number);

  const canGoPrev =
    viewYear > todayYear || (viewYear === todayYear && viewMonth > todayMonth);
  const maxTargetMonthIndex = todayYear * 12 + (todayMonth - 1) + 23;
  const currentMonthIndex = viewYear * 12 + (viewMonth - 1);
  const canGoNext = currentMonthIndex < maxTargetMonthIndex;
  const maxYear = Math.floor(maxTargetMonthIndex / 12);
  const maxMonthNum = (maxTargetMonthIndex % 12) + 1;
  const maxIso = toIsoDate(
    maxYear,
    maxMonthNum as MonthNumber,
    new Date(maxYear, maxMonthNum, 0).getDate()
  );

  // Calcula todos os dias do mês exibido (clima + maré por porto + eventos + previsão 14d)
  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth - 1, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth, 0).getDate();
    const cells: Array<{ isPast: boolean; data: DailyScoreResult } | null> = [];

    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push(null);
    }

    for (let day = 1; day <= totalDays; day += 1) {
      const iso = toIsoDate(viewYear, viewMonth, day);
      const isPast = iso < todayIso;
      const data = calculateDailyScore(
        city,
        viewYear,
        viewMonth,
        day,
        effectiveFilters,
        liveForecastMap?.[iso] ?? null
      );
      cells.push({ isPast, data });
    }

    return cells;
  }, [city, viewYear, viewMonth, todayIso, effectiveFilters, liveForecastMap]);

  // Melhores janelas de maré no mês exibido para acesso direto em 1 toque
  const bestMonthTideDays = useMemo(() => {
    if (!hasTideData || isFloodAlertCoast || !isTidePrimaryCity) return [];
    const futureTides = calendarCells
      .filter(
        (cell): cell is { isPast: false; data: DailyScoreResult } =>
          Boolean(cell && !cell.isPast && cell.data.preciseTide)
      )
      .filter((cell) => {
        const pt = cell.data.preciseTide!;
        return pt.isIdealLowTide || pt.meetsAttractionLimit;
      })
      .sort(
        (a, b) =>
          a.data.preciseTide!.daytimeLowM - b.data.preciseTide!.daytimeLowM ||
          a.data.day - b.data.day
      )
      .slice(0, 6)
      .sort((a, b) => a.data.day - b.data.day);

    return futureTides.map((cell) => ({
      isoDate: cell.data.isoDate,
      day: cell.data.day,
      lowM: cell.data.preciseTide!.daytimeLowM,
      lowTime: cell.data.preciseTide!.daytimeLowTime,
    }));
  }, [calendarCells, hasTideData, isFloodAlertCoast, isTidePrimaryCity]);

  const floodAlertMonthDays = useMemo(() => {
    if (!isFloodAlertCoast) return [];
    return calendarCells
      .filter(
        (cell): cell is { isPast: false; data: DailyScoreResult } =>
          Boolean(cell && !cell.isPast && cell.data.preciseTide?.floodAlert)
      )
      .slice(0, 5)
      .map((cell) => ({
        isoDate: cell.data.isoDate,
        day: cell.data.day,
        highM: cell.data.preciseTide!.dailyHighM,
        highTime: cell.data.preciseTide!.dailyHighTime,
      }));
  }, [calendarCells, isFloodAlertCoast]);

  const rangeSummary = useMemo(
    () =>
      selectedStartIso
        ? summarizeDateRange(
            city,
            selectedStartIso,
            selectedEndIso,
            effectiveFilters,
            liveForecastMap
          )
        : null,
    [city, selectedStartIso, selectedEndIso, effectiveFilters, liveForecastMap]
  );

  // Nota de cada um dos 12 meses para visão anual comparativa
  const monthlyOverview = useMemo(() => {
    return city.months.map((record) => {
      const targetYear = record.month >= todayMonth ? todayYear : todayYear + 1;
      const evalResult = evaluateMonthWithPillars(
        city,
        record.month,
        effectiveFilters
      );
      const podium = getPodiumBadgeMeta(evalResult.score);
      return {
        record,
        targetYear,
        score: evalResult.score,
        estimatedTripTotalBRL: evalResult.estimatedTripTotalBRL,
        activePhenomena: evalResult.activePhenomena,
        pillars: evalResult.pillars,
        podium,
      };
    });
  }, [city, todayMonth, todayYear, effectiveFilters]);

  const viewedMonthItem =
    monthlyOverview.find((item) => item.record.month === viewMonth) ??
    monthlyOverview[0];

  const primaryMonthRecord = rangeSummary
    ? getMonthRecord(city, rangeSummary.primaryMonth)
    : viewedMonthItem.record;
  const panelClasses = getTierPanelClasses(
    rangeSummary ? rangeSummary.tier : viewedMonthItem.podium.tier
  );

  const tideLimitLabel = formatMetersPt(city.tideProfile?.attractionMaxTideM ?? 0.4);
  const floodThresholdLabel = formatMetersPt(
    city.tideProfile?.historicCenterFloodTideM ?? 1.2
  );

  function handlePrevMonth() {
    if (!canGoPrev) return;
    if (viewMonth === 1) {
      onChangeView(viewYear - 1, 12);
    } else {
      onChangeView(viewYear, (viewMonth - 1) as MonthNumber);
    }
  }

  function handleNextMonth() {
    if (!canGoNext) return;
    if (viewMonth === 12) {
      onChangeView(viewYear + 1, 1);
    } else {
      onChangeView(viewYear, (viewMonth + 1) as MonthNumber);
    }
  }

  function handleDayClick(iso: string, isPast: boolean) {
    if (isPast) return;

    if (!selectedStartIso) {
      onSelectRange(iso, null);
      return;
    }

    if (!selectedEndIso && iso === selectedStartIso) {
      onSelectRange(null, null);
      return;
    }

    if (selectedEndIso || iso < selectedStartIso) {
      onSelectRange(iso, null);
      return;
    }

    onSelectRange(selectedStartIso, iso);
  }

  function handleNativeCheckInChange(val: string) {
    if (!val) {
      onSelectRange(null, null);
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val) || val < todayIso || val > maxIso) return;
    const [y, m] = val.split("-").map(Number);
    onChangeView(y, m as MonthNumber);
    const nextEnd = selectedEndIso && selectedEndIso > val ? selectedEndIso : null;
    onSelectRange(val, nextEnd);
  }

  function handleNativeCheckOutChange(val: string) {
    if (!val) {
      onSelectRange(selectedStartIso, null);
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val) || val < todayIso || val > maxIso) return;
    if (!selectedStartIso) {
      const [y, m] = val.split("-").map(Number);
      onChangeView(y, m as MonthNumber);
      onSelectRange(val, null);
      return;
    }
    if (val > selectedStartIso) {
      onSelectRange(selectedStartIso, val);
    }
  }

  const dateContext = rangeSummary
    ? {
        checkInIso: rangeSummary.startIso,
        checkOutIso:
          rangeSummary.nightsCount > 0 ? rangeSummary.endIso : null,
        month: rangeSummary.primaryMonth,
        year: viewYear,
        adults: travelersCount,
      }
    : {
        month: viewMonth,
        year: viewYear,
        adults: travelersCount,
      };

  const bookingUrl = buildBookingAffiliateUrl(
    city.affiliate.bookingDestination,
    dateContext
  );
  const decolarPackageUrl = buildDecolarPackageUrl({
    originCode,
    destinationSlug: city.slug,
    dates: dateContext,
    adults: travelersCount,
  });
  const resolvedWindow = resolveSuggestedDateWindow(
    dateContext,
    Math.max(1, rangeSummary?.nightsCount || 3)
  );
  const originAirport = getOriginAirportByCode(originCode);
  const destAirport = getDestinationAirport(city.slug);
  const isRoadMode = originCode === NO_FLIGHT_ORIGIN_CODE;

  const duelCompareHref = useMemo(() => {
    const q = new URLSearchParams({
      a: city.slug,
      month: String(rangeSummary ? rangeSummary.primaryMonth : viewMonth),
      year: String(viewYear),
      travelers: String(travelersCount),
    });
    if (originCode) q.set("from", originCode);
    if (effectiveFilters.budget !== "todos") {
      q.set("budget", effectiveFilters.budget);
    }
    return `/viajometro/comparar?${q.toString()}`;
  }, [
    city.slug,
    rangeSummary,
    viewMonth,
    viewYear,
    travelersCount,
    originCode,
    effectiveFilters.budget,
  ]);

  const dateRangeLabel = rangeSummary
    ? rangeSummary.nightsCount > 0
      ? `${formatIsoToBr(rangeSummary.startIso)} a ${formatIsoToBr(rangeSummary.endIso)}`
      : formatIsoToBr(rangeSummary.startIso)
    : "";

  const liveForecastCount = liveForecastMap
    ? Object.keys(liveForecastMap).length
    : 0;

  return (
    <section aria-labelledby="daily-calendar-heading" className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full tt-tint-accent px-3 py-1 text-xs font-bold text-tt-accent">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Calendário Inteligente Dia a Dia
            </span>
            {liveForecastCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full tt-tint-success border tt-border-success px-2.5 py-1 text-[11px] font-bold text-tt-success">
                <Radio className="h-3 w-3" aria-hidden="true" />
                Previsão real 14d conectada
              </span>
            )}
          </div>
          <h2
            id="daily-calendar-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-tt-primary sm:text-3xl"
          >
            Escolha seus dias em {city.name}
          </h2>
          <p className="mt-1 text-sm tt-muted-text">
            {isReefCoast
              ? "Veja a altura da maré em metros direto em cada dia do mês, compare as melhores datas e toque para montar sua viagem."
              : isFloodAlertCoast
                ? "Acompanhe a altura máxima da maré e a classificação diária para planejar caminhadas e passeios de barco."
                : "Toque em 1 dia ou marque ida e volta para ver a classificação da data, eventos locais, feriados e dicas do seu roteiro."}
          </p>
        </div>

        {/* Legenda colorida de Pódio */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-full tt-podium-ouro px-2.5 py-1">
            🥇 Ouro 88+
          </span>
          <span className="inline-flex items-center gap-1 rounded-full tt-podium-prata px-2.5 py-1">
            🥈 Prata 75–87
          </span>
          <span className="inline-flex items-center gap-1 rounded-full tt-podium-bronze px-2.5 py-1">
            🥉 Bronze 62–74
          </span>
          <span className="inline-flex items-center gap-1 rounded-full tt-podium-economico px-2.5 py-1">
            🛡️ Mais tranquilo &lt;62
          </span>
        </div>
      </div>

      {/* Grade principal: Coluna esquerda (Calendário + Marés/Alertas) + Painel à direita */}
      <div className="grid items-start gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        {/* LADO ESQUERDO — CALENDÁRIO MODERNO + GUIAS COMPLEMENTARES */}
        <div className="space-y-4">
          <div className="rounded-3xl border tt-border-subtle bg-tt-surface p-2.5 shadow-sm sm:p-6">
          {/* Mobile: campos nativos que abrem diretamente o calendário do smartphone */}
          <div className="mb-4 space-y-2.5 rounded-2xl border tt-border-subtle bg-tt-bg p-3 md:hidden">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-tt-primary">
                Selecionar datas no celular
              </span>
              <span className="text-[11px] font-semibold tt-muted-text">
                Calendário nativo
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="block min-w-0">
                <span className="mb-1 block text-[11px] font-bold tt-muted-text">
                  Data de ida
                </span>
                <input
                  type="date"
                  min={todayIso}
                  max={maxIso}
                  value={selectedStartIso ?? ""}
                  onChange={(e) => handleNativeCheckInChange(e.target.value)}
                  onClick={(e) => {
                    try {
                      e.currentTarget.showPicker?.();
                    } catch {}
                  }}
                  aria-label="Data de ida"
                  className="min-h-11 min-w-0 w-full rounded-xl border tt-border-subtle bg-tt-surface px-3 py-2 text-sm font-bold text-tt-primary focus:border-tt-accent focus:outline-none"
                />
              </label>
              <label className="block min-w-0">
                <span className="mb-1 block text-[11px] font-bold tt-muted-text">
                  Data de volta (opcional)
                </span>
                <input
                  type="date"
                  min={selectedStartIso ?? todayIso}
                  max={maxIso}
                  value={selectedEndIso ?? ""}
                  onChange={(e) => handleNativeCheckOutChange(e.target.value)}
                  onClick={(e) => {
                    try {
                      e.currentTarget.showPicker?.();
                    } catch {}
                  }}
                  aria-label="Data de volta (opcional)"
                  className="min-h-11 min-w-0 w-full rounded-xl border tt-border-subtle bg-tt-surface px-3 py-2 text-sm font-bold text-tt-primary focus:border-tt-accent focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Controles de mês */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={!canGoPrev}
              aria-label="Mês anterior"
              className="flex h-11 w-11 items-center justify-center rounded-xl border tt-border-subtle bg-tt-bg text-tt-primary transition-colors hover:tt-border-accent disabled:cursor-not-allowed disabled:opacity-35 sm:h-10 sm:w-10"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="text-center">
              <h3 className="text-base font-extrabold text-tt-primary sm:text-xl">
                {MONTH_NAMES_FULL[viewMonth]} de {viewYear}
              </h3>
              <p className="text-xs tt-muted-text">
                {!rangeSummary
                  ? "Toque em um dia para ver os detalhes ou compare os meses ao lado"
                  : !selectedEndIso
                    ? "Toque em outro dia futuro para montar ida e volta"
                    : `Viagem de ${rangeSummary.nightsCount} ${rangeSummary.nightsCount === 1 ? "noite" : "noites"} selecionada`}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={!canGoNext}
              aria-label="Próximo mês"
              className="flex h-11 w-11 items-center justify-center rounded-xl border tt-border-subtle bg-tt-bg text-tt-primary transition-colors hover:tt-border-accent disabled:cursor-not-allowed disabled:opacity-35 sm:h-10 sm:w-10"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Barra de modo (Maré em metros vs Nota do dia) + filtro rápido de marés ideais */}
          {hasTideData && (
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex rounded-xl border tt-border-subtle bg-tt-bg p-1"
                role="tablist"
                aria-label="Visualização das datas no calendário"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectiveMetric === "tide"}
                  onClick={() => setCalendarMetric("tide")}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-extrabold transition-all sm:px-3 ${
                    effectiveMetric === "tide"
                      ? "bg-tt-surface text-teal-800 shadow-2xs ring-1 ring-teal-200"
                      : "tt-muted-text hover:text-tt-primary"
                  }`}
                >
                  <Waves className="h-3.5 w-3.5" aria-hidden="true" />
                  Maré (m)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectiveMetric === "score"}
                  onClick={() => setCalendarMetric("score")}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-extrabold transition-all sm:px-3 ${
                    effectiveMetric === "score"
                      ? "bg-tt-surface text-tt-primary shadow-2xs ring-1 ring-tt-primary/15"
                      : "tt-muted-text hover:text-tt-primary"
                  }`}
                >
                  <span aria-hidden="true">★</span>
                  Nota
                </button>
              </div>

              {!isFloodAlertCoast && isTidePrimaryCity && (
                <button
                  type="button"
                  aria-pressed={highlightBestTides}
                  onClick={() => setHighlightBestTides((prev) => !prev)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all ${
                    highlightBestTides
                      ? "border-teal-700 bg-teal-700 text-white shadow-2xs"
                      : "border-teal-200 bg-teal-50/70 text-teal-900 hover:border-teal-400"
                  }`}
                >
                  <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                  Destacar marés ideais
                </button>
              )}
            </div>
          )}

          {/* Dias da semana */}
          <div className="mt-4 grid grid-cols-7 gap-1 text-center sm:gap-1.5">
            {WEEKDAYS_PT.map((wd) => (
              <span
                key={wd}
                className="py-1 text-[11px] font-bold uppercase tracking-wide tt-muted-text"
              >
                {wd}
              </span>
            ))}
          </div>

          {/* Grade de dias moderna: hierarquia limpa entre Data e Maré/Nota */}
          <div className="mt-1.5 grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return (
                  <div key={`empty-${idx}`} className="h-[62px] sm:h-[78px]" aria-hidden="true" />
                );
              }

              const { isPast, data } = cell;
              const isStart = Boolean(selectedStartIso) && selectedStartIso === data.isoDate;
              const isEnd = Boolean(selectedEndIso) && selectedEndIso === data.isoDate;
              const isSelectedEdge = isStart || isEnd;
              const isInRange =
                Boolean(selectedStartIso && selectedEndIso) &&
                data.isoDate > (selectedStartIso ?? "") &&
                data.isoDate < (selectedEndIso ?? "");
              const isToday = data.isoDate === todayIso;

              if (isPast) {
                return (
                  <button
                    key={data.isoDate}
                    type="button"
                    disabled
                    aria-disabled="true"
                    aria-label={`${data.day} de ${MONTH_NAMES_FULL[data.month]} (data passada indisponível)`}
                    className="flex h-[62px] cursor-not-allowed flex-col items-center justify-center rounded-xl border border-transparent bg-tt-bg/50 text-xs text-tt-primary/50 line-through sm:h-[78px]"
                  >
                    <span>{data.day}</span>
                  </button>
                );
              }

              const pt = data.preciseTide;
              const isDryPeak = Boolean(pt && !isFloodAlertCoast && pt.isIdealLowTide && pt.daytimeLowM <= 0.22);
              const isGoodLowTide = Boolean(pt && !isFloodAlertCoast && !isDryPeak && (pt.isIdealLowTide || pt.meetsAttractionLimit));
              const isAnyGoodLowTide = isDryPeak || isGoodLowTide;
              const isFloodPeak = Boolean(pt && isFloodAlertCoast && pt.floodAlert);

              let cellSurfaceClass =
                "border-tt-primary/12 bg-white text-tt-primary hover:border-tt-accent/60 hover:shadow-2xs";

              if (isSelectedEdge) {
                cellSurfaceClass =
                  "border-tt-primary bg-tt-primary text-white shadow-md ring-2 ring-tt-primary/20 z-10";
              } else if (isInRange) {
                cellSurfaceClass = "border-tt-accent/50 bg-tt-accent/10 text-tt-primary";
              } else if (effectiveMetric === "tide" && pt) {
                if (isDryPeak) {
                  cellSurfaceClass =
                    "border-teal-300/90 bg-teal-50/85 text-tt-primary hover:border-teal-500";
                } else if (isGoodLowTide) {
                  cellSurfaceClass =
                    "border-sky-200/90 bg-sky-50/55 text-tt-primary hover:border-sky-400";
                } else if (isFloodPeak) {
                  cellSurfaceClass =
                    "border-amber-300 bg-amber-50/85 text-tt-primary hover:border-amber-500";
                }
              } else if (data.tier === "ouro") {
                cellSurfaceClass =
                  "border-amber-200/80 bg-amber-50/35 text-tt-primary hover:border-amber-400";
              }

              const dimmedClass =
                highlightBestTides &&
                !isFloodAlertCoast &&
                isTidePrimaryCity &&
                !isAnyGoodLowTide &&
                !isSelectedEdge &&
                !isInRange
                  ? "opacity-35"
                  : "";

              const stripClass = getTierAccentStripClass(data.tier);
              const specialEventEmoji = data.holidayName
                ? "🎉"
                : data.activeEvents.length > 0
                  ? "🎪"
                  : null;

              const tideTitlePart = pt
                ? isFloodAlertCoast
                  ? `, maré máxima ${formatMetersPt(pt.dailyHighM)} às ${pt.dailyHighTime}`
                  : `, baixa-mar ${formatMetersPt(pt.daytimeLowM)} às ${pt.daytimeLowTime}`
                : "";

              const ariaLabel = `${data.day} de ${MONTH_NAMES_FULL[data.month]} de ${data.year}, Score ${data.score}, ${data.tierLabel}${tideTitlePart}`;

              return (
                <button
                  key={data.isoDate}
                  type="button"
                  onClick={() => handleDayClick(data.isoDate, false)}
                  aria-pressed={isSelectedEdge}
                  aria-label={ariaLabel}
                  title={ariaLabel}
                  className={`relative flex h-[62px] flex-col justify-between overflow-hidden rounded-xl border pt-1.5 transition-all sm:h-[78px] sm:pt-2 ${cellSurfaceClass} ${dimmedClass}`}
                >
                  {/* Topo: Data à esquerda + indicador discreto de Pódio/Evento à direita */}
                  <div className="flex w-full items-center justify-between px-1.5 sm:px-2">
                    <span
                      className={`text-xs leading-none font-extrabold tabular-nums sm:text-sm ${
                        isToday && !isSelectedEdge
                          ? "underline decoration-tt-accent decoration-2 underline-offset-2"
                          : ""
                      }`}
                    >
                      {data.day}
                    </span>

                    <div className="flex items-center gap-0.5">
                      {specialEventEmoji && (
                        <span className="hidden text-[10px] leading-none sm:inline" aria-hidden="true">
                          {specialEventEmoji}
                        </span>
                      )}
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isSelectedEdge ? "bg-white/85" : stripClass
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Base: Maré em metros (com horário em sm+) OU Nota com prefixo ★ */}
                  <div className="flex flex-col items-center px-0.5 pb-1 sm:px-1.5">
                    {effectiveMetric === "tide" && pt ? (
                      isFloodAlertCoast ? (
                        <>
                          <span
                            className={`inline-flex items-center justify-center rounded-md px-1 py-0.5 text-[10px] leading-none whitespace-nowrap tabular-nums sm:px-1.5 sm:text-[11px] ${
                              isSelectedEdge
                                ? "bg-white/20 font-extrabold text-white"
                                : isFloodPeak
                                  ? "bg-amber-700 font-extrabold text-white"
                                  : "font-medium text-tt-primary/75"
                            }`}
                          >
                            {formatMetersPt(pt.dailyHighM)}
                          </span>
                          <span
                            className={`mt-0.5 hidden text-[10px] leading-none font-semibold sm:block ${
                              isSelectedEdge ? "text-white/90" : "tt-muted-text"
                            }`}
                          >
                            {pt.dailyHighTime}
                          </span>
                        </>
                      ) : (
                        <>
                          <span
                            className={`inline-flex items-center justify-center rounded-md px-1 py-0.5 text-[10px] leading-none whitespace-nowrap tabular-nums sm:px-1.5 sm:text-[11px] ${
                              isSelectedEdge
                                ? "bg-white/20 font-extrabold text-white"
                                : isDryPeak
                                  ? "bg-teal-700 font-extrabold text-white"
                                  : isGoodLowTide
                                    ? "bg-sky-100 font-bold text-sky-900"
                                    : "font-medium text-tt-primary/75"
                            }`}
                          >
                            {formatMetersPt(pt.daytimeLowM)}
                          </span>
                          <span
                            className={`mt-0.5 hidden text-[10px] leading-none font-semibold sm:block ${
                              isSelectedEdge
                                ? "text-white/90"
                                : isAnyGoodLowTide
                                  ? "text-teal-900/90"
                                  : "text-tt-primary/70"
                            }`}
                          >
                            {pt.daytimeLowTime}
                          </span>
                        </>
                      )
                    ) : (
                      <span
                        className={`inline-flex items-center justify-center gap-0.5 rounded-md px-1 py-0.5 text-[10px] leading-none font-bold whitespace-nowrap tabular-nums sm:px-1.5 sm:text-[11px] ${getTierScorePillClass(
                          data.tier,
                          isSelectedEdge
                        )}`}
                      >
                        <span className="text-[10px] opacity-90" aria-hidden="true">
                          ★
                        </span>
                        {data.score}
                      </span>
                    )}
                  </div>

                  {/* Filete inferior limpo da classificação do dia */}
                  <span
                    className={`h-[3px] w-full shrink-0 ${
                      isSelectedEdge ? "bg-transparent" : stripClass
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Legenda moderna e objetiva no rodapé do calendário */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-tt-bg px-3.5 py-2.5 text-[11px]">
            {effectiveMetric === "tide" && hasTideData ? (
              isFloodAlertCoast ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tt-muted-text">
                  <span className="inline-flex items-center gap-1 font-semibold text-tt-primary">
                    <span className="rounded bg-amber-700 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      {floodThresholdLabel}+
                    </span>
                    Maré alta no Centro Histórico
                  </span>
                  <span>Demais alturas = dia tranquilo · Barra na base = classificação</span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 tt-muted-text">
                  <span className="inline-flex items-center gap-1 font-semibold text-tt-primary">
                    <span className="rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      0,0–0,2m
                    </span>
                    Maré seca excelente
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-tt-primary">
                    <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-900">
                      até {tideLimitLabel}
                    </span>
                    Boa p/ passeios
                  </span>
                  <span>Barra na base = nota do dia</span>
                </div>
              )
            ) : (
              <p className="tt-muted-text">
                ★ = Nota do dia (0–100) · Barra na base = classificação · 🎉 Feriado · 🎪 Evento
              </p>
            )}

            {selectedStartIso && (
              <button
                type="button"
                onClick={() => onSelectRange(null, null)}
                className="inline-flex items-center gap-1 rounded-lg border tt-border-subtle bg-tt-surface px-2.5 py-1 text-xs font-bold text-tt-primary hover:tt-border-accent"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Limpar datas
              </button>
            )}
          </div>
        </div>

        {/* GUIA DEDICADO DAS MELHORES MARÉS DO MÊS (logo abaixo do calendário p/ equilibrar colunas) */}
        {isTidePrimaryCity && !isFloodAlertCoast && (
          <div className="rounded-3xl border border-teal-200/90 bg-tt-surface p-4 shadow-xs sm:p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-teal-950">
                  <Waves className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  Guia rápido: melhores marés em {MONTH_NAMES_FULL[viewMonth]} de {viewYear}
                </p>
                <p className="mt-0.5 text-xs text-teal-900/80">
                  Ideal até {tideLimitLabel}
                  {city.tideProfile?.attractionName
                    ? ` · ${city.tideProfile.attractionName}`
                    : ""}{" "}
                  · Toque em um dia para consultar a leitura exata dele no calendário acima.
                </p>
              </div>
            </div>

            {bestMonthTideDays.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {bestMonthTideDays.map((item) => {
                  const isPicked = selectedStartIso === item.isoDate;
                  return (
                    <button
                      key={item.isoDate}
                      type="button"
                      onClick={() => {
                        onSelectRange(item.isoDate, null);
                        document
                          .getElementById("calendario-diario")
                          ?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold transition-all ${
                        isPicked
                          ? "border-teal-800 bg-teal-800 text-white shadow-2xs"
                          : "border-teal-200 bg-teal-50/60 text-teal-950 hover:border-teal-500 hover:bg-teal-50"
                      }`}
                    >
                      <span>Dia {String(item.day).padStart(2, "0")}</span>
                      <span className={isPicked ? "text-teal-200" : "text-teal-700"}>
                        · {formatMetersPt(item.lowM)}
                      </span>
                      <span className="opacity-75">· {item.lowTime}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2.5 text-xs font-medium text-teal-900/80">
                Consulte o próximo mês no calendário acima para ver novas janelas de maré seca ideais.
              </p>
            )}
          </div>
        )}

        {isFloodAlertCoast && (
          <div className="rounded-3xl border border-amber-200/90 bg-tt-surface p-4 shadow-xs sm:p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-amber-950">
                  <Waves className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  {floodAlertMonthDays.length > 0
                    ? `Atenção às marés altas em ${MONTH_NAMES_FULL[viewMonth]} de ${viewYear}`
                    : `Marés tranquilas em ${MONTH_NAMES_FULL[viewMonth]} de ${viewYear}`}
                </p>
                <p className="mt-0.5 text-xs text-amber-900">
                  Centro Histórico acima de {floodThresholdLabel} · toque em uma data para detalhes.
                </p>
              </div>
            </div>

            {floodAlertMonthDays.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {floodAlertMonthDays.map((item) => (
                  <button
                    key={item.isoDate}
                    type="button"
                    onClick={() => {
                      onSelectRange(item.isoDate, null);
                      document
                        .getElementById("calendario-diario")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50/70 px-3 py-1.5 text-xs font-extrabold text-amber-950 hover:border-amber-500"
                  >
                    <span>Dia {String(item.day).padStart(2, "0")}</span>
                    <span className="text-amber-700">· {formatMetersPt(item.highM)}</span>
                    <span className="opacity-75">· {item.highTime}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-2.5 text-xs font-medium text-amber-900">
                Sem picos de alagamento previstos nas datas futuras deste mês — ótimo para caminhar
                pelas ruas históricas e embarcar cedo.
              </p>
            )}
          </div>
        )}

        {/* RESUMO ENXUTO DE DESTAQUES E ALERTAS — MOVIDO PARA EQUILIBRAR AS 2 COLUNAS */}
        {rangeSummary &&
          (rangeSummary.activePhenomena.length > 0 ||
            rangeSummary.activeEvents.length > 0 ||
            rangeSummary.holidays.length > 0 ||
            rangeSummary.weekdayAlerts.length > 0 ||
            (rangeSummary.needsPlanB && primaryMonthRecord.climateShield)) && (
            <div className="rounded-3xl border tt-border-subtle bg-tt-surface p-4 text-xs shadow-xs sm:p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-tt-primary">
                Destaques &amp; alertas do período
              </p>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {rangeSummary.activePhenomena.map((ph) => {
                  const isEvent = ph.category === "evento";
                  return (
                    <span
                      key={ph.id}
                      title={ph.detail}
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        isEvent
                          ? "border-indigo-200 bg-indigo-50 text-indigo-950"
                          : "tt-tint-gold tt-border-gold text-tt-primary"
                      }`}
                    >
                      {ph.shortTag}
                    </span>
                  );
                })}
                {rangeSummary.activeEvents.map((ev) => (
                  <span
                    key={ev.id}
                    title={ev.friendlyNote}
                    className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-950"
                  >
                    🎪 {ev.name}
                  </span>
                ))}
                {rangeSummary.holidays.map((h) => (
                  <span
                    key={`${h.isoDate}-${h.name}`}
                    className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-950"
                  >
                    🎉 {formatIsoToBr(h.isoDate).slice(0, 5)} · {h.name}
                  </span>
                ))}
                {rangeSummary.weekdayAlerts.length > 0 && (
                  <span
                    title={rangeSummary.weekdayAlerts
                      .map((r) => r.friendlyNote)
                      .join(" | ")}
                    className="inline-flex items-center rounded-full border tt-border-subtle bg-tt-bg px-2.5 py-0.5 text-[11px] font-bold text-tt-primary"
                  >
                    🏛️ {rangeSummary.weekdayAlerts.length}{" "}
                    {rangeSummary.weekdayAlerts.length === 1
                      ? "aviso de funcionamento"
                      : "avisos de funcionamento"}
                  </span>
                )}
                {rangeSummary.needsPlanB && primaryMonthRecord.climateShield && (
                  <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-900">
                    🛡️ Plano B de chuva incluído
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (onScrollToPdfSection) {
                    onScrollToPdfSection();
                  } else {
                    document
                      .getElementById("cronograma-pdf")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
                className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-extrabold text-tt-accent hover:underline"
              >
                <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Ver mapa dia a dia, horários exatos e alertas completos no PDF grátis →
              </button>
            </div>
          )}
        </div>

        {/* LADO DIREITO — VISÃO GERAL DOS MESES OU DETALHAMENTO DA DATA */}
        <aside
          aria-live="polite"
          className={`min-w-0 rounded-3xl border p-4 shadow-sm sm:p-6 ${panelClasses.wrapper}`}
        >
          {rangeSummary ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectRange(null, null)}
                  className="inline-flex items-center gap-1.5 rounded-full border tt-border-subtle bg-tt-surface px-3 py-1 text-xs font-bold text-tt-primary shadow-2xs transition-colors hover:tt-border-accent"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                  Ver nota dos 12 meses
                </button>
                {rangeSummary.liveWeatherSummary && (
                  <span className="inline-flex items-center gap-1 rounded-full tt-tint-success px-2.5 py-1 text-[10px] font-bold text-tt-success">
                    <Radio className="h-3 w-3" aria-hidden="true" />
                    Previsão real (Open-Meteo)
                  </span>
                )}
              </div>

              {isAutoSuggestedRange ? (
                <div
                  title={autoSuggestionReason ?? undefined}
                  className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border tt-border-gold bg-amber-50/75 px-3 py-1.5 text-xs text-tt-primary"
                >
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-tt-primary">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-tt-warning" aria-hidden="true" />
                    Indicação inteligente do Viajômetro ({rangeSummary.daysCount} dias)
                  </span>
                  <span className="text-[11px] font-bold tt-muted-text">
                    Melhor janela do mês
                  </span>
                </div>
              ) : (
                onSuggestBestWeek && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onSuggestBestWeek}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-full border tt-border-gold bg-amber-50/85 px-3 py-1 text-xs font-extrabold text-tt-primary transition-colors hover:bg-amber-100"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-tt-warning" aria-hidden="true" />
                      Sugerir melhor semana em {MONTH_NAMES_FULL[viewMonth]}
                    </button>
                  </div>
                )
              )}

              {/* Topo: Score Médio + Selo */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${panelClasses.badge}`}
                  >
                    {panelClasses.medal} {rangeSummary.tierLabel} · Score{" "}
                    {rangeSummary.averageScore}/100
                  </span>
                  <p className="mt-2.5 text-xs font-bold uppercase tracking-wide tt-muted-text">
                    {rangeSummary.nightsCount > 0
                      ? `${dateRangeLabel} (${rangeSummary.nightsCount} ${rangeSummary.nightsCount === 1 ? "noite" : "noites"})`
                      : `Dia escolhido: ${dateRangeLabel}`}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold leading-snug text-tt-primary sm:text-xl">
                    {rangeSummary.headline}
                  </h3>
                </div>

                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border tt-border-subtle bg-tt-surface shadow-xs">
                  <span
                    className={`text-2xl font-black leading-none ${panelClasses.scoreText}`}
                  >
                    {rangeSummary.averageScore}
                  </span>
                  <span className="mt-0.5 text-[10px] font-bold uppercase tt-muted-text">
                    Score
                  </span>
                </div>
              </div>

              {/* 2 Cartões-chave instantâneos (Clima / Previsão + Maré / Bioma) */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-2xl border tt-border-subtle bg-tt-surface p-3 shadow-2xs">
                  <p className="flex items-center gap-1 text-[11px] font-bold tt-muted-text">
                    <Sun className="h-3.5 w-3.5 text-tt-warning" aria-hidden="true" />
                    {rangeSummary.liveWeatherSummary
                      ? "Previsão real dos próximos dias"
                      : "Clima esperado (estimativa)"}
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-tt-primary">
                    {rangeSummary.tempMinC}° a {rangeSummary.tempMaxC}°C
                  </p>
                  <p className="text-[11px] tt-muted-text">
                    {rangeSummary.liveWeatherSummary
                      ? `${rangeSummary.liveWeatherSummary.dominantCondition} · chuva ~${rangeSummary.liveWeatherSummary.totalPrecipitationMm.toString().replace(".", ",")}mm`
                      : `Chuva média: ${rangeSummary.rainfallMm}mm/mês`}
                  </p>
                </div>

                {city.tideProfile && rangeSummary.bestPreciseTide ? (
                  <div className="rounded-2xl border tt-border-subtle bg-tt-surface p-3 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <p className="flex items-center gap-1 text-[11px] font-bold tt-muted-text">
                        <Waves className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                        {isFloodAlertCoast
                          ? "Maré alta prevista"
                          : rangeSummary.nightsCount > 0
                            ? "Melhor baixa-mar"
                            : "Baixa-mar diurna"}
                      </p>
                      {!isFloodAlertCoast && isTidePrimaryCity && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            rangeSummary.bestPreciseTide.isIdealLowTide ||
                            rangeSummary.bestPreciseTide.meetsAttractionLimit
                              ? "bg-teal-100 text-teal-900"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {rangeSummary.bestPreciseTide.isIdealLowTide ||
                          rangeSummary.bestPreciseTide.meetsAttractionLimit
                            ? `Ideal até ${tideLimitLabel}`
                            : `Acima de ${tideLimitLabel}`}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-tt-primary">
                      {isFloodAlertCoast
                        ? `${formatMetersPt(rangeSummary.bestPreciseTide.dailyHighM)} às ${rangeSummary.bestPreciseTide.dailyHighTime}`
                        : `${formatMetersPt(rangeSummary.bestPreciseTide.daytimeLowM)} às ${rangeSummary.bestPreciseTide.daytimeLowTime}`}
                    </p>
                    <p className="text-[11px] tt-muted-text">
                      {rangeSummary.bestPreciseTide.stationName}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border tt-border-subtle bg-tt-surface p-3 shadow-2xs">
                    <p className="flex items-center gap-1 text-[11px] font-bold tt-muted-text">
                      <BiomeIcon
                        iconName={biome.iconName}
                        className="h-3.5 w-3.5 text-tt-accent"
                      />
                      {biome.metricLabel}
                    </p>
                    <p className="mt-1 text-sm font-extrabold leading-tight text-tt-primary">
                      {primaryMonthRecord.biomeConditionLabel}
                    </p>
                  </div>
                )}
              </div>

              {/* Faixa extra de vento, ondas e UV quando há previsão real 14d (Open-Meteo) */}
              {rangeSummary.liveWeatherSummary && (
                <div className="mt-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-3 text-xs text-tt-primary">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-extrabold text-emerald-900">
                      <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                      {city.biome === "litoral" ? "Vento e mar" : "Vento e UV"} (Open-Meteo ·{" "}
                      {rangeSummary.liveWeatherSummary.daysCovered}d)
                    </span>
                    <span className="font-bold text-emerald-900">
                      Vento até{" "}
                      {city.biome === "litoral"
                        ? `${Math.round(rangeSummary.liveWeatherSummary.maxWindKnots)} nós`
                        : `${Math.round(rangeSummary.liveWeatherSummary.maxWindKnots * 1.852)} km/h`}
                      {city.biome === "litoral" &&
                      rangeSummary.liveWeatherSummary.maxWaveHeightM !== null
                        ? ` · Ondas ${rangeSummary.liveWeatherSummary.maxWaveHeightM.toFixed(1).replace(".", ",")}m`
                        : ` · UV máx ${rangeSummary.liveWeatherSummary.maxUvIndex}`}
                    </span>
                  </div>
                  {rangeSummary.liveWeatherSummary.roughSeaAlert && (
                    <p className="mt-1.5 font-semibold text-amber-900">
                      ⚠️ {rangeSummary.liveWeatherSummary.roughSeaAlert}
                    </p>
                  )}
                </div>
              )}

              {/* Aviso curto sobre duração mínima recomendada */}
              {rangeSummary.durationAdvisory && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs text-amber-950">
                  <strong>⏱️ Sobre a duração:</strong> {rangeSummary.durationAdvisory}
                </div>
              )}

              {/* Detalhamento objetivo da nota e orçamento */}
              <PillarBreakdownCard
                city={city}
                breakdown={rangeSummary.pillars}
                estimatedTripTotalBRL={rangeSummary.estimatedTripTotalBRL}
                compact
                month={rangeSummary.primaryMonth}
                seasonalMultiplier={rangeSummary.effectiveMultiplier}
                nightsCount={Math.max(1, rangeSummary.nightsCount || 3)}
                travelersCount={travelersCount}
                originCode={originCode}
                budgetTier={effectiveFilters.budget}
                onChangeOrigin={onChangeOrigin}
                onChangeTravelers={onChangeTravelers}
                onChangeBudgetTier={onChangeBudgetTier}
                onFocusBudgetNest={onFocusBudgetNest}
              />
            </>
          ) : (
            <>
              {/* VISÃO INICIAL: NOTA DE CADA MÊS (ATÉ 24 MESES) */}
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full tt-tint-accent px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-tt-accent">
                  📊 Resumo de cada mês
                </span>
                <h3 className="mt-2.5 text-lg font-extrabold leading-snug text-tt-primary sm:text-xl">
                  Nota de cada mês em {city.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed tt-muted-text">
                  {hasTideData
                    ? "Compare os meses do ano abaixo ou toque em qualquer dia ao lado para conferir a altura exata da maré, eventos e feriados."
                    : "Compare os meses do ano abaixo ou toque em qualquer dia do calendário ao lado para ver detalhes, eventos e feriados exatos."}
                </p>
                {onSuggestBestWeek && (
                  <button
                    type="button"
                    onClick={onSuggestBestWeek}
                    className="mt-2.5 inline-flex min-h-8 items-center gap-1.5 rounded-full border tt-border-gold bg-amber-50/85 px-3 py-1 text-xs font-extrabold text-tt-primary transition-colors hover:bg-amber-100"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-tt-warning" aria-hidden="true" />
                    Sugerir melhor semana (7 dias) em {MONTH_NAMES_FULL[viewMonth]}
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {monthlyOverview.map(({ record, targetYear, score, podium }) => {
                  const displayYear = viewYear > todayYear + 1 ? viewYear : targetYear;
                  const isFocused = viewMonth === record.month;
                  return (
                    <button
                      key={record.month}
                      type="button"
                      onClick={() => onChangeView(displayYear, record.month)}
                      className={`flex flex-col items-start rounded-2xl border px-2.5 py-2 text-left transition-all ${podium.pillOutlineClass} ${
                        isFocused ? "ring-2 ring-tt-primary ring-offset-1" : ""
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="text-xs font-extrabold">
                          {MONTH_NAMES_SHORT[record.month]}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-black">
                          {podium.medal} {score}
                        </span>
                      </div>
                      <span className="mt-0.5 text-[10px] font-semibold opacity-80">
                        {record.tempMinC}°–{record.tempMaxC}°C
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Destaque rápido do mês exibido */}
              <div className="mt-4 rounded-2xl border tt-border-subtle bg-tt-surface p-3.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-tt-primary">
                    {MONTH_NAMES_FULL[viewMonth]} de {viewYear}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${viewedMonthItem.podium.badgeClass}`}
                  >
                    {viewedMonthItem.podium.medal} {viewedMonthItem.podium.label} ·{" "}
                    {viewedMonthItem.score}/100
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-tt-bg px-2.5 py-2">
                    <p className="text-[10px] font-bold tt-muted-text">Clima esperado</p>
                    <p className="mt-0.5 font-extrabold text-tt-primary">
                      {viewedMonthItem.record.tempMinC}° a {viewedMonthItem.record.tempMaxC}°C
                    </p>
                    <p className="text-[10px] tt-muted-text">
                      Chuva: {viewedMonthItem.record.rainfallMm}mm
                      {typeof viewedMonthItem.record.meanSeaWaterTempC === "number"
                        ? ` · Mar ${viewedMonthItem.record.meanSeaWaterTempC}°C`
                        : ""}
                    </p>
                  </div>
                  <div className="rounded-xl bg-tt-bg px-2.5 py-2">
                    <p className="text-[10px] font-bold tt-muted-text">{biome.metricLabel}</p>
                    <p className="mt-0.5 font-extrabold leading-tight text-tt-primary">
                      {viewedMonthItem.record.biomeConditionLabel}
                    </p>
                  </div>
                </div>

                {viewedMonthItem.activePhenomena.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {viewedMonthItem.activePhenomena.map((ph) => {
                      const isEvent = ph.category === "evento";
                      return (
                        <span
                          key={ph.id}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            isEvent
                              ? "border-indigo-200 bg-indigo-50 text-indigo-950"
                              : "tt-tint-gold tt-border-gold text-tt-primary"
                          }`}
                        >
                          {ph.shortTag}
                        </span>
                      );
                    })}
                  </div>
                )}

                <p className="mt-2.5 text-xs leading-relaxed text-tt-primary">
                  {viewedMonthItem.record.summary}
                </p>
                {viewedMonthItem.record.climateShield && (
                  <p className="mt-1.5 text-[11px] font-semibold text-sky-800">
                    🛡️ {viewedMonthItem.record.climateShield.savingsHint}
                  </p>
                )}
              </div>

              <PillarBreakdownCard
                city={city}
                breakdown={viewedMonthItem.pillars}
                estimatedTripTotalBRL={viewedMonthItem.estimatedTripTotalBRL}
                compact
                month={viewMonth}
                seasonalMultiplier={
                  viewedMonthItem.record.seasonalMultiplier ??
                  (viewedMonthItem.record.season === "alta"
                    ? 1.28
                    : viewedMonthItem.record.season === "baixa"
                      ? 0.85
                      : 1)
                }
                nightsCount={3}
                travelersCount={travelersCount}
                originCode={originCode}
                budgetTier={effectiveFilters.budget}
                onChangeOrigin={onChangeOrigin}
                onChangeTravelers={onChangeTravelers}
                onChangeBudgetTier={onChangeBudgetTier}
                onFocusBudgetNest={onFocusBudgetNest}
              />
            </>
          )}

          {/* Bloco de reserva: Pacote Pronto na Decolar + Montar Separado ou Modo Estrada */}
          <div className="mt-5 space-y-2.5">
            {!decolarPackageUrl && (
              <p className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/90 px-3 py-1.5 text-[11px] font-bold text-emerald-950">
                <Car className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                {isRoadMode
                  ? "Viagem de carro/ônibus — foco em hospedagem e serviços locais"
                  : `Mesmo polo aéreo (${destAirport.iata}) — foco em hospedagem e passeios`}
              </p>
            )}

            {decolarPackageUrl ? (
              <a
                href={decolarPackageUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex min-h-12 w-full flex-col items-center justify-center rounded-2xl bg-tt-primary px-4 py-2.5 text-center text-tt-surface shadow-sm transition-opacity hover:opacity-95"
              >
                <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                  <Luggage className="h-4 w-4 text-[#E6D2A4]" aria-hidden="true" />
                  Ver Pacote Pronto na Decolar (Voo + Hotel)
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-white/80">
                  {originAirport ? originAirport.code : "SAO"} → {destAirport.decolarCode} ·{" "}
                  {formatIsoToBr(resolvedWindow.checkIn)} a{" "}
                  {formatIsoToBr(resolvedWindow.checkOut)} · {travelersCount}{" "}
                  {travelersCount === 1 ? "pessoa" : "pessoas"}
                </span>
              </a>
            ) : (
              <a
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex min-h-12 w-full flex-col items-center justify-center rounded-2xl bg-tt-primary px-4 py-2.5 text-center text-tt-surface shadow-xs transition-opacity hover:opacity-95"
              >
                <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                  <BedDouble className="h-4 w-4 text-[#E6D2A4]" aria-hidden="true" />
                  {rangeSummary
                    ? "Ver Melhores Hotéis no Booking"
                    : `Ver Hotéis em ${MONTH_NAMES_FULL[viewMonth]} (Booking)`}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-white/80">
                  {formatIsoToBr(resolvedWindow.checkIn)} a{" "}
                  {formatIsoToBr(resolvedWindow.checkOut)} · {travelersCount}{" "}
                  {travelersCount === 1 ? "pessoa" : "pessoas"}
                </span>
              </a>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  if (onScrollToPdfSection) {
                    onScrollToPdfSection();
                  } else {
                    document
                      .getElementById("cronograma-pdf")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
                className="flex min-h-10 items-center justify-center gap-1.5 rounded-2xl border tt-border-subtle bg-tt-surface px-3 py-2 text-xs font-bold text-tt-primary transition-colors hover:tt-border-accent"
              >
                <FileDown className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                Cronograma em PDF
              </button>

              <Link
                href={duelCompareHref}
                className="flex min-h-10 items-center justify-center gap-1.5 rounded-2xl border tt-border-toucan tt-tint-toucan px-3 py-2 text-xs font-extrabold text-tt-toucan-deep transition-colors hover:bg-tt-toucan-deep hover:text-white"
              >
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                Duelo 1×1 com outro destino
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
