"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Accessibility,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CalendarClock,
  Check,
  Copy,
  Minus,
  Plus,
  Swords,
  ThermometerSun,
  Trophy,
  Users,
  Wallet,
} from "lucide-react";
import {
  estimateTripBudgetByOrigin,
} from "@/data/viajometro/airports-and-routes";
import type {
  BudgetTier,
  MonthNumber,
  ViajometroCityModel,
} from "@/data/viajometro/types";
import {
  BUDGET_FILTERS,
  getBiomePresentation,
} from "@/lib/viajometro/biome-adapter";
import {
  MONTH_NAMES_FULL,
  MONTH_NAMES_SHORT,
  getMonthRecord,
  type PersonalizedScoreFilters,
} from "@/lib/viajometro/city-adapter";
import {
  evaluateMonthWithPillars,
  getPodiumBadgeMeta,
} from "@/lib/viajometro/daily-score-engine";
import {
  readSavedOriginCode,
  saveOriginCode,
} from "@/lib/viajometro/origin-storage";
import { BrandLogoSlot } from "./BrandLogoSlot";
import { DestinationImage } from "./DestinationImage";
import { OriginAirportSelector } from "./OriginAirportSelector";
import { copyTextSafely } from "./ShareSimulationBar";
import { TucAnimatedRig } from "./TucAnimatedRig";

interface DestinationDuelViewProps {
  cities: ViajometroCityModel[];
}

const CLASSIC_DUELS = [
  {
    id: "maceio-joao-pessoa",
    label: "🏖️ Maceió vs João Pessoa",
    a: "maceio-al",
    b: "joao-pessoa-pb",
  },
  {
    id: "gramado-foz",
    label: "🏔️ Gramado vs Foz",
    a: "gramado-canela-rs",
    b: "foz-do-iguacu-pr",
  },
  {
    id: "porto-maragogi",
    label: "🐠 Porto de Galinhas vs Maragogi",
    a: "porto-de-galinhas-pe",
    b: "maragogi-al",
  },
  {
    id: "bonito-mg",
    label: "🌿 Bonito vs Ouro Preto & MG",
    a: "bonito-ms",
    b: "ouro-preto-tiradentes-capitolio-mg",
  },
] as const;

const DURATION_OPTIONS = [4, 5, 7] as const;

const PILLAR_SHORT_LABELS: Record<string, string> = {
  clima: "Clima",
  bolso: "Bolso",
  logistica: "Logística",
  perfil: "Perfil",
};

function formatBrl(value: number): string {
  return `R$\u00A0${Math.round(value).toLocaleString("pt-BR")}`;
}

function getScoreBarClass(score: number): string {
  if (score >= 88) return "bg-bv-success";
  if (score >= 75) return "bg-bv-accent";
  if (score >= 62) return "bg-bv-warning";
  return "bg-bv-primary/55";
}

function inferCompanion(travelers: number) {
  if (travelers <= 1) return "solo" as const;
  if (travelers === 2) return "casal" as const;
  return "familia" as const;
}

export function DestinationDuelView({ cities }: DestinationDuelViewProps) {
  const searchParams = useSearchParams();

  const defaultSlugA = useMemo(() => {
    return (
      cities.find((c) => c.slug === "fortaleza-ce")?.slug ??
      cities[0]?.slug ??
      ""
    );
  }, [cities]);

  const defaultSlugB = useMemo(() => {
    return (
      cities.find(
        (c) => c.slug === "gramado-canela-rs" && c.slug !== defaultSlugA
      )?.slug ??
      cities.find((c) => c.slug !== defaultSlugA)?.slug ??
      defaultSlugA
    );
  }, [cities, defaultSlugA]);

  const [todayRef, setTodayRef] = useState<{
    year: number;
    month: MonthNumber;
    day: number;
  }>({ year: 2026, month: 11, day: 1 });

  const [slugA, setSlugA] = useState<string>(defaultSlugA);
  const [slugB, setSlugB] = useState<string>(defaultSlugB);
  const [selectedMonth, setSelectedMonth] = useState<MonthNumber>(12);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [daysCount, setDaysCount] = useState<number>(4);
  const [travelersCount, setTravelersCount] = useState<number>(2);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("padrao");
  const [originCode, setOriginCode] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = (now.getMonth() + 1) as MonthNumber;
    const d = now.getDate();
    setTodayRef({ year: y, month: m, day: d });

    const daysRemaining = new Date(y, m, 0).getDate() - d;
    const smartMonth = daysRemaining < 4 ? (((m % 12) + 1) as MonthNumber) : m;
    const smartYear = daysRemaining < 4 && m === 12 ? y + 1 : y;

    const paramA = searchParams.get("a");
    const paramB = searchParams.get("b");
    const paramMonth = Number(searchParams.get("month"));
    const paramYear = Number(searchParams.get("year"));
    const paramDays = Number(searchParams.get("days"));
    const paramTravelers = Number(searchParams.get("travelers"));
    const paramBudget = searchParams.get("budget");
    const paramFrom = searchParams.get("from");

    const validA = cities.find((c) => c.slug === paramA)?.slug ?? defaultSlugA;
    let validB = cities.find((c) => c.slug === paramB)?.slug ?? defaultSlugB;
    if (validB === validA) {
      validB =
        cities.find((c) => c.slug !== validA)?.slug ?? defaultSlugB;
    }

    setSlugA(validA);
    setSlugB(validB);

    if (paramMonth >= 1 && paramMonth <= 12) {
      const mNum = paramMonth as MonthNumber;
      setSelectedMonth(mNum);
      if (paramYear >= y && paramYear <= y + 2) {
        setSelectedYear(paramYear);
      } else {
        setSelectedYear(mNum >= m ? y : y + 1);
      }
    } else {
      setSelectedMonth(smartMonth);
      setSelectedYear(smartYear);
    }

    if ([4, 5, 7].includes(paramDays)) {
      setDaysCount(paramDays);
    }

    if (Number.isInteger(paramTravelers) && paramTravelers >= 1 && paramTravelers <= 8) {
      setTravelersCount(paramTravelers);
    }

    if (
      paramBudget === "economico" ||
      paramBudget === "padrao" ||
      paramBudget === "conforto"
    ) {
      setBudgetTier(paramBudget);
    }

    if (paramFrom && paramFrom.trim().length > 0) {
      const normFrom = paramFrom.trim().toUpperCase();
      setOriginCode(normFrom);
      saveOriginCode(normFrom);
    } else {
      const saved = readSavedOriginCode();
      if (saved) setOriginCode(saved);
    }

    setHasInitialized(true);

    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, [cities, defaultSlugA, defaultSlugB, searchParams]);

  useEffect(() => {
    if (!hasInitialized || typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("a", slugA);
    params.set("b", slugB);
    params.set("month", String(selectedMonth));
    params.set("year", String(selectedYear));
    params.set("days", String(daysCount));
    params.set("travelers", String(travelersCount));
    params.set("budget", budgetTier);
    if (originCode) params.set("from", originCode);
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", nextUrl);
  }, [
    hasInitialized,
    slugA,
    slugB,
    selectedMonth,
    selectedYear,
    daysCount,
    travelersCount,
    budgetTier,
    originCode,
  ]);

  const next24Months = useMemo(() => {
    return Array.from({ length: 24 }, (_, idx) => {
      const dt = new Date(todayRef.year, todayRef.month - 1 + idx, 1);
      const m = (dt.getMonth() + 1) as MonthNumber;
      const y = dt.getFullYear();
      return {
        key: `${y}-${m}`,
        month: m,
        year: y,
        label: `${MONTH_NAMES_FULL[m]} de ${y}`,
      };
    });
  }, [todayRef]);

  const cityA = useMemo(
    () => cities.find((c) => c.slug === slugA) ?? cities[0],
    [cities, slugA]
  );

  const cityB = useMemo(
    () =>
      cities.find((c) => c.slug === slugB) ??
      cities.find((c) => c.slug !== cityA?.slug) ??
      cities[0],
    [cities, slugB, cityA]
  );

  const filters: PersonalizedScoreFilters = useMemo(
    () => ({
      companion: inferCompanion(travelersCount),
      budget: budgetTier,
      comfort: "todos",
    }),
    [travelersCount, budgetTier]
  );

  const nightsCount = Math.max(1, daysCount - 1);

  const analysis = useMemo(() => {
    if (!cityA || !cityB) return null;

    const evalA = evaluateMonthWithPillars(cityA, selectedMonth, filters);
    const evalB = evaluateMonthWithPillars(cityB, selectedMonth, filters);
    const recA = getMonthRecord(cityA, selectedMonth);
    const recB = getMonthRecord(cityB, selectedMonth);

    const budgetA = estimateTripBudgetByOrigin({
      city: cityA,
      month: selectedMonth,
      seasonalMultiplier: recA.seasonalMultiplier ?? 1,
      nightsCount,
      travelersCount,
      originCode,
      budgetTier,
    });

    const budgetB = estimateTripBudgetByOrigin({
      city: cityB,
      month: selectedMonth,
      seasonalMultiplier: recB.seasonalMultiplier ?? 1,
      nightsCount,
      travelersCount,
      originCode,
      budgetTier,
    });

    const scoreDiff = evalA.score - evalB.score;
    const isScoreTie = Math.abs(scoreDiff) <= 1;
    const scoreWinner: "A" | "B" | "tie" = isScoreTie
      ? "tie"
      : scoreDiff > 0
        ? "A"
        : "B";

    const costDiff = budgetA.totalBRL - budgetB.totalBRL;
    const isCostClose = Math.abs(costDiff) < 80;
    const budgetWinner: "A" | "B" | "tie" = isCostClose
      ? "tie"
      : costDiff < 0
        ? "A"
        : "B";

    return {
      evalA,
      evalB,
      recA,
      recB,
      budgetA,
      budgetB,
      podiumA: getPodiumBadgeMeta(evalA.score),
      podiumB: getPodiumBadgeMeta(evalB.score),
      biomeA: getBiomePresentation(cityA.biome),
      biomeB: getBiomePresentation(cityB.biome),
      scoreWinner,
      scoreGap: Math.abs(scoreDiff),
      budgetWinner,
      savingsBRL: Math.abs(costDiff),
    };
  }, [
    cityA,
    cityB,
    selectedMonth,
    filters,
    nightsCount,
    travelersCount,
    originCode,
    budgetTier,
  ]);

  function handleSelectCityA(nextSlug: string) {
    if (nextSlug === slugB) {
      setSlugB(slugA);
    }
    setSlugA(nextSlug);
  }

  function handleSelectCityB(nextSlug: string) {
    if (nextSlug === slugA) {
      setSlugA(slugB);
    }
    setSlugB(nextSlug);
  }

  function handleSwapCities() {
    const prevA = slugA;
    setSlugA(slugB);
    setSlugB(prevA);
  }

  function handleChangeOrigin(nextOrigin: string | null) {
    setOriginCode(nextOrigin);
    saveOriginCode(nextOrigin);
  }

  async function handleCopyShareLink() {
    if (typeof window === "undefined") return;
    const ok = await copyTextSafely(window.location.href);
    if (ok) {
      setCopiedLink(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedLink(false), 2600);
    }
  }

  function buildCityCalendarHref(citySlug: string): string {
    const params = new URLSearchParams({
      month: String(selectedMonth),
      year: String(selectedYear),
      travelers: String(travelersCount),
      budget: budgetTier,
      companion: inferCompanion(travelersCount),
    });
    if (originCode) params.set("from", originCode);
    return `/viajometro/${citySlug}?${params.toString()}`;
  }

  if (!cityA || !cityB || !analysis) {
    return null;
  }

  const sides = [
    {
      key: "A" as const,
      city: cityA,
      evalRes: analysis.evalA,
      record: analysis.recA,
      budget: analysis.budgetA,
      podium: analysis.podiumA,
      biome: analysis.biomeA,
      isScoreWinner: analysis.scoreWinner === "A",
      isBudgetWinner: analysis.budgetWinner === "A",
    },
    {
      key: "B" as const,
      city: cityB,
      evalRes: analysis.evalB,
      record: analysis.recB,
      budget: analysis.budgetB,
      podium: analysis.podiumB,
      biome: analysis.biomeB,
      isScoreWinner: analysis.scoreWinner === "B",
      isBudgetWinner: analysis.budgetWinner === "B",
    },
  ];

  const tucVerdictHeadline =
    analysis.scoreWinner === "tie"
      ? `Empate técnico em ${MONTH_NAMES_SHORT[selectedMonth]}/${String(selectedYear).slice(-2)}: ${cityA.name} (${analysis.evalA.score}) e ${cityB.name} (${analysis.evalB.score}) estão no mesmo patamar.`
      : `${analysis.scoreWinner === "A" ? cityA.name : cityB.name} sai na frente em ${MONTH_NAMES_SHORT[selectedMonth]}/${String(selectedYear).slice(-2)} com nota ${Math.max(analysis.evalA.score, analysis.evalB.score)}/100.`;

  const tucVerdictSub =
    analysis.budgetWinner === "tie"
      ? `No bolso, os dois ficam na mesma faixa para ${travelersCount} ${travelersCount === 1 ? "pessoa" : "pessoas"} (${daysCount} dias) — vale decidir pelo estilo entre ${analysis.biomeA.shortLabel.toLowerCase()} e ${analysis.biomeB.shortLabel.toLowerCase()}.`
      : `Pelo orçamento ${budgetTier === "economico" ? "econômico" : budgetTier === "conforto" ? "conforto" : "padrão"} (${daysCount} dias), ${analysis.budgetWinner === "A" ? cityA.name : cityB.name} fica cerca de ${formatBrl(analysis.savingsBRL)} mais em conta.`;

  return (
    <div className="min-h-screen overflow-x-clip bg-bv-bg text-bv-primary">
      {/* Cabeçalho consistente com marca principal TucTour + Viajômetro */}
      <header className="sticky top-0 z-30 border-b bv-border-subtle bg-bv-surface/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center gap-3">
            <BrandLogoSlot href="/" />
            <Link
              href="/"
              className="hidden min-h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border bv-border-subtle bg-bv-bg px-3.5 py-1.5 text-xs font-bold text-bv-primary transition-colors hover:bv-border-accent md:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-bv-accent" aria-hidden="true" />
              Voltar ao Viajômetro
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                copiedLink
                  ? "border-bv-success bv-tint-success text-bv-success"
                  : "bv-border-subtle bg-bv-bg text-bv-primary hover:bv-border-accent"
              }`}
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Link copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-bv-accent" aria-hidden="true" />
                  <span>Copiar duelo</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Topo editorial */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bv-tint-toucan border bv-border-toucan px-3 py-1 text-xs font-extrabold text-bv-toucan-deep">
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                Comparador frente a frente
              </div>
              <h1 className="mt-2.5 text-2xl leading-tight font-black tracking-tight text-bv-primary sm:text-4xl">
                Duelo de Destinos{" "}
                <span className="bv-brand-serif italic text-bv-toucan-deep">1×1</span>
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed bv-muted-text">
                Coloque duas cidades brasileiras na mesma data e origem para comparar clima,
                pilares da viagem, acessibilidade e orçamento completo.
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border bv-border-subtle bg-bv-surface px-4 py-2 text-xs font-bold text-bv-primary transition-colors hover:bv-border-accent md:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-bv-accent" aria-hidden="true" />
              Voltar ao Viajômetro
            </Link>
          </div>

          {/* 4 Duelos clássicos */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold bv-muted-text">
              Duelos clássicos:
            </span>
            {CLASSIC_DUELS.map((preset) => {
              const isActive =
                (slugA === preset.a && slugB === preset.b) ||
                (slugA === preset.b && slugB === preset.a);
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setSlugA(preset.a);
                    setSlugB(preset.b);
                  }}
                  className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    isActive
                      ? "border-bv-primary bg-bv-primary text-white"
                      : "bv-border-subtle bg-bv-surface text-bv-primary hover:bv-border-accent"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Painel unificado de seleção A x B + data + origem + pessoas */}
        <section
          aria-label="Configurar comparação entre os dois destinos"
          className="rounded-3xl border bv-border-subtle bg-bv-surface p-4 shadow-sm sm:p-6"
        >
          {/* Linha 1: Destino A <-> Destino B */}
          <div className="grid items-end gap-3 md:grid-cols-[1fr_auto_1fr]">
            <div className="min-w-0">
              <label
                htmlFor="duel-city-a"
                className="mb-1.5 block text-xs font-extrabold text-bv-primary"
              >
                Destino A
              </label>
              <select
                id="duel-city-a"
                value={cityA.slug}
                onChange={(e) => handleSelectCityA(e.target.value)}
                className="min-h-11 w-full rounded-2xl border bv-border-subtle bg-bv-bg px-3.5 py-2.5 text-sm font-bold text-bv-primary focus:border-bv-accent focus:bg-white focus:outline-none"
              >
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name} ({c.state})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwapCities}
                aria-label="Inverter Destino A e Destino B"
                title="Inverter destinos"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border bv-border-accent bv-tint-accent text-bv-accent transition-colors hover:bg-bv-accent hover:text-white"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="duel-city-b"
                className="mb-1.5 block text-xs font-extrabold text-bv-primary"
              >
                Destino B
              </label>
              <select
                id="duel-city-b"
                value={cityB.slug}
                onChange={(e) => handleSelectCityB(e.target.value)}
                className="min-h-11 w-full rounded-2xl border bv-border-subtle bg-bv-bg px-3.5 py-2.5 text-sm font-bold text-bv-primary focus:border-bv-accent focus:bg-white focus:outline-none"
              >
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name} ({c.state})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Linha 2: Mês, Duração, Origem, Viajantes e Faixa */}
          <div className="mt-4 grid gap-3 border-t bv-border-subtle pt-4 sm:grid-cols-2 lg:grid-cols-[1.1fr_auto_1.2fr_auto]">
            <div className="min-w-0">
              <label
                htmlFor="duel-month-select"
                className="mb-1 block text-xs font-bold bv-muted-text"
              >
                Mês da viagem
              </label>
              <select
                id="duel-month-select"
                value={`${selectedYear}-${selectedMonth}`}
                onChange={(e) => {
                  const [yStr, mStr] = e.target.value.split("-");
                  setSelectedYear(Number(yStr));
                  setSelectedMonth(Number(mStr) as MonthNumber);
                }}
                className="min-h-11 w-full rounded-xl border bv-border-subtle bg-bv-bg px-3 py-2 text-sm font-bold text-bv-primary focus:border-bv-accent focus:bg-white focus:outline-none"
              >
                {next24Months.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1 block text-xs font-bold bv-muted-text">
                Duração
              </span>
              <div className="inline-flex min-h-11 items-center gap-1 rounded-xl border bv-border-subtle bg-bv-bg p-1">
                {DURATION_OPTIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={daysCount === d}
                    onClick={() => setDaysCount(d)}
                    className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      daysCount === d
                        ? "bg-bv-primary text-white"
                        : "text-bv-primary hover:bg-bv-surface"
                    }`}
                  >
                    {d} dias
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0">
              <span className="mb-1 block text-xs font-bold bv-muted-text">
                Saindo de
              </span>
              <OriginAirportSelector
                value={originCode}
                onChange={handleChangeOrigin}
                ariaLabel="Cidade ou aeroporto de saída para o duelo"
              />
            </div>

            <div>
              <span className="mb-1 flex items-center gap-1 text-xs font-bold bv-muted-text">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Pessoas
              </span>
              <div className="inline-flex min-h-11 items-center gap-1 rounded-xl border bv-border-subtle bg-bv-bg p-1">
                <button
                  type="button"
                  aria-label="Diminuir pessoas"
                  disabled={travelersCount <= 1}
                  onClick={() => setTravelersCount((prev) => Math.max(1, prev - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-bv-primary transition-colors hover:bg-bv-surface disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="min-w-[2.25rem] text-center text-sm font-black text-bv-primary tabular-nums">
                  {travelersCount}
                </span>
                <button
                  type="button"
                  aria-label="Aumentar pessoas"
                  disabled={travelersCount >= 8}
                  onClick={() => setTravelersCount((prev) => Math.min(8, prev + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-bv-primary transition-colors hover:bg-bv-surface disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t bv-border-subtle pt-3">
            <span className="text-xs font-bold bv-muted-text">
              Estilo econômico:
            </span>
            {BUDGET_FILTERS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={budgetTier === opt.id}
                onClick={() => setBudgetTier(opt.id)}
                className={`min-h-9 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                  budgetTier === opt.id
                    ? "border-bv-primary bg-bv-primary text-white"
                    : "bv-border-subtle bg-bv-bg text-bv-primary hover:bv-border-accent"
                }`}
              >
                {opt.emoji} {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Veredito rápido do Tuc */}
        <section
          aria-live="polite"
          className="flex flex-col items-start gap-4 rounded-3xl border bv-border-toucan bg-bv-surface p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5"
        >
          <div className="shrink-0">
            <TucAnimatedRig
              variant="tuc"
              mode="perched"
              idleBehavior="look_at_user"
              lookOffset={{ x: 0, y: 0 }}
              sizePx={72}
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-extrabold tracking-wide text-bv-toucan-deep uppercase">
              Veredito rápido do Tuc
            </p>
            <h2 className="text-base leading-snug font-black text-bv-primary sm:text-lg">
              {tucVerdictHeadline}
            </h2>
            <p className="text-xs leading-relaxed bv-muted-text sm:text-sm">
              {tucVerdictSub}
            </p>
          </div>
        </section>

        {/* Cartões lado a lado */}
        <section
          aria-label="Comparação detalhada dos dois destinos"
          className="grid grid-cols-1 gap-5 lg:grid-cols-2"
        >
          {sides.map((item) => {
            const accessibleTours =
              item.city.accessibilitySummary.wheelchairTotalCount +
              item.city.accessibilitySummary.wheelchairPartialCount;

            return (
              <article
                key={`${item.key}-${item.city.slug}`}
                data-duel-side={item.key}
                className={`flex min-w-0 flex-col overflow-hidden rounded-3xl border bg-bv-surface shadow-sm ${
                  item.isScoreWinner
                    ? "border-bv-accent ring-2 ring-bv-accent/15"
                    : "bv-border-subtle"
                }`}
              >
                {/* Foto com selos limpos */}
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <DestinationImage
                    src={item.city.cardImageUrl}
                    alt={item.city.imageAlt}
                    biome={item.city.biome}
                    priority
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#011440]/85 via-[#011440]/20 to-[#011440]/30"
                    aria-hidden="true"
                  />

                  <div className="absolute top-3 right-3 left-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${item.podium.badgeClass}`}
                    >
                      {item.podium.medal} {item.podium.label} ·{" "}
                      <span className="tabular-nums">{item.evalRes.score}</span>
                    </span>

                    {item.isScoreWinner && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-bv-success px-3 py-1 text-xs font-extrabold text-white shadow-xs">
                        <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                        Melhor nota no mês
                      </span>
                    )}
                    {analysis.scoreWinner === "tie" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-bv-primary px-3 py-1 text-xs font-extrabold text-white shadow-xs">
                        Empate técnico
                      </span>
                    )}
                  </div>

                  <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-end justify-between gap-2 text-white">
                    <div>
                      <span className="inline-block rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-extrabold text-bv-primary">
                        {item.biome.badgeLabel}
                      </span>
                      <h3 className="mt-1.5 text-xl font-black tracking-tight text-white sm:text-2xl">
                        {item.city.name}{" "}
                        <span className="font-semibold text-white/90">
                          ({item.city.state})
                        </span>
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Conteúdo do card sem caixas aninhadas pesadas */}
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div className="space-y-4">
                    {/* Resumo de clima no mês */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-extrabold text-bv-primary">
                        <ThermometerSun
                          className="h-4 w-4 text-bv-warning"
                          aria-hidden="true"
                        />
                        {item.record.tempMinC}°–{item.record.tempMaxC}°C · chuva ~
                        {item.record.rainfallMm}mm
                      </span>
                      <span className="font-bold bv-muted-text">
                        Estadia ideal: {item.city.idealTripLength}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-bv-primary">
                      {item.record.biomeConditionLabel}
                    </p>

                    {/* 5 Pilares */}
                    <div className="space-y-2 border-t bv-border-subtle pt-3.5">
                      <p className="text-xs font-extrabold tracking-wide text-bv-primary uppercase">
                        Notas por pilar em {MONTH_NAMES_SHORT[selectedMonth]}/
                        {String(selectedYear).slice(-2)}
                      </p>
                      <div className="space-y-2">
                        {item.evalRes.pillars.pillars.map((pillar) => {
                          const label =
                            pillar.id === "fenomenos"
                              ? item.biome.shortPillarLabel
                              : PILLAR_SHORT_LABELS[pillar.id] ?? pillar.label;
                          return (
                            <div
                              key={pillar.id}
                              className="grid grid-cols-[108px_1fr_34px] items-center gap-2 text-xs"
                            >
                              <span className="truncate font-bold text-bv-primary">
                                {pillar.emoji} {label}
                              </span>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-bv-bg">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${getScoreBarClass(pillar.score)}`}
                                  style={{
                                    width: `${Math.max(10, Math.min(100, pillar.score))}%`,
                                  }}
                                />
                              </div>
                              <span className="text-right font-black text-bv-primary tabular-nums">
                                {pillar.score}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Orçamento comparativo */}
                    <div className="space-y-1.5 border-t bv-border-subtle pt-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-bv-primary">
                          <Wallet
                            className="h-4 w-4 text-bv-accent"
                            aria-hidden="true"
                          />
                          Estimativa ({daysCount}d · {travelersCount}{" "}
                          {travelersCount === 1 ? "pessoa" : "pessoas"})
                        </span>
                        {item.isBudgetWinner && (
                          <span className="rounded-full bv-tint-success px-2.5 py-0.5 text-[11px] font-extrabold text-bv-success">
                            Economia de ~{formatBrl(analysis.savingsBRL)}
                          </span>
                        )}
                      </div>
                      <p className="text-2xl font-black text-bv-accent tabular-nums">
                        ~{formatBrl(item.budget.totalBRL)}
                      </p>
                      <p className="text-xs leading-relaxed bv-muted-text">
                        {item.budget.isRoadTrip
                          ? "Sem aéreo"
                          : item.budget.sameAirportAsDest
                            ? "Mesmo polo aéreo"
                            : `Aéreo ~${formatBrl(item.budget.flightTotalBRL)}`}{" "}
                        · Hospedagem ~{formatBrl(item.budget.hotelTotalBRL)} · Passeios ~
                        {formatBrl(item.budget.toursTotalBRL)}
                      </p>
                    </div>

                    {/* Acessibilidade e antecedência */}
                    <div className="grid grid-cols-1 gap-2 border-t bv-border-subtle pt-3.5 text-xs sm:grid-cols-2">
                      <p className="flex items-start gap-1.5 bv-muted-text">
                        <Accessibility
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bv-accent"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="text-bv-primary">
                            {accessibleTours} passeios acessíveis
                          </strong>{" "}
                          · {item.city.accessibilitySummary.flatTerrainCount} em terreno plano
                        </span>
                      </p>
                      <p className="flex items-start gap-1.5 bv-muted-text">
                        <CalendarClock
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bv-warning"
                          aria-hidden="true"
                        />
                        <span>{item.city.scarcityProfile.advanceBookingLabel}</span>
                      </p>
                    </div>
                  </div>

                  {/* CTA único claro */}
                  <div className="mt-5 pt-2">
                    <Link
                      href={buildCityCalendarHref(item.city.slug)}
                      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-bv-primary px-4 py-2.5 text-sm font-extrabold text-white shadow-2xs transition-opacity hover:opacity-95"
                    >
                      <span>Abrir calendário de {item.city.name}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
