"use client";

import { useState } from "react";
import { CalendarClock, Car, Info, Minus, PlaneTakeoff, Plus, ShieldCheck, Users, Wallet, X } from "lucide-react";
import {
  NO_FLIGHT_ORIGIN_CODE,
  estimateTripBudgetByOrigin,
} from "@/data/viajometro/airports-and-routes";
import type { BudgetTier, MonthNumber, ViajometroCityModel } from "@/data/viajometro/types";
import { getBiomePresentation } from "@/lib/viajometro/biome-adapter";
import type { FivePillarBreakdown } from "@/lib/viajometro/daily-score-engine";
import { OriginAirportSelector } from "./OriginAirportSelector";
import { TucFamilyNest } from "./TucFamilyNest";

interface PillarBreakdownCardProps {
  city: ViajometroCityModel;
  breakdown: FivePillarBreakdown;
  estimatedTripTotalBRL?: number;
  compact?: boolean;
  month?: MonthNumber;
  seasonalMultiplier?: number;
  nightsCount?: number;
  travelersCount?: number;
  originCode?: string | null;
  budgetTier?: BudgetTier | "todos";
  onChangeOrigin?: (code: string | null) => void;
  onChangeTravelers?: (count: number) => void;
  onChangeBudgetTier?: (tier: BudgetTier) => void;
  onFocusBudgetNest?: () => void;
}

function getBarColorClass(score: number): string {
  if (score >= 86) return "bg-amber-500";
  if (score >= 74) return "bg-bv-accent";
  if (score >= 62) return "bg-orange-500";
  return "bg-sky-600";
}

function getScoreTextColor(score: number): string {
  if (score >= 86) return "text-amber-700";
  if (score >= 74) return "text-bv-accent";
  if (score >= 62) return "text-orange-700";
  return "text-sky-700";
}

function formatTravelersLabel(count: number): string {
  if (count === 1) return "1 viajante";
  if (count === 2) return "casal · 2 pessoas";
  return `família · ${count} pessoas`;
}

function formatBrlApprox(amount: number): string {
  return `~R$\u00A0${amount.toLocaleString("pt-BR")}`;
}

const BUDGET_TIER_OPTIONS: Array<{
  id: BudgetTier;
  emoji: string;
  label: string;
}> = [
  { id: "economico", emoji: "💰", label: "Econômico" },
  { id: "padrao", emoji: "💎", label: "Padrão" },
  { id: "conforto", emoji: "👑", label: "Conforto" },
];

const SHORT_PILLAR_LABELS: Record<string, string> = {
  clima: "Clima",
  fenomenos: "Maré",
  bolso: "Bolso",
  logistica: "Logística",
  perfil: "Perfil",
};

export function PillarBreakdownCard({
  city,
  breakdown,
  compact = false,
  month = 7,
  seasonalMultiplier = 1,
  nightsCount = 3,
  travelersCount = 2,
  originCode = null,
  budgetTier = "todos",
  onChangeOrigin,
  onChangeTravelers,
  onChangeBudgetTier,
  onFocusBudgetNest,
}: PillarBreakdownCardProps) {
  const acc = city.accessibilitySummary;
  const savingsPct = Math.round(
    (city.costBenchmark.vipSavingsVsAgencyBRL /
      Math.max(1, city.costBenchmark.traditionalAgency4DaysBRL)) *
      100
  );

  const dynamicBudget = estimateTripBudgetByOrigin({
    city,
    month,
    seasonalMultiplier,
    nightsCount,
    travelersCount,
    originCode,
    budgetTier,
  });

  const [selectedPillarId, setSelectedPillarId] = useState<string | null>(null);
  const displayTotalBRL = dynamicBudget.totalBRL;
  const biomeMeta = getBiomePresentation(city.biome);
  const selectedPillar =
    breakdown.pillars.find((p) => p.id === selectedPillarId) ?? null;

  const budgetTierLabel =
    dynamicBudget.activeTier === "economico"
      ? "Econômico"
      : dynamicBudget.activeTier === "conforto"
        ? "Conforto"
        : "Padrão";

  return (
    <div
      className={
        compact
          ? "mt-4 min-w-0 border-t bv-border-subtle pt-4"
          : "mt-4 min-w-0 rounded-2xl border bv-border-subtle bg-bv-surface p-3.5 shadow-2xs sm:p-4"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-bv-primary">
          <Info className="h-3.5 w-3.5 text-bv-accent" aria-hidden="true" />
          Por que essa nota?
        </p>
        {breakdown.weightsLabel && (
          <span className="rounded-full bv-tint-accent px-2.5 py-0.5 text-[11px] font-bold text-bv-accent">
            {breakdown.weightsLabel}
          </span>
        )}
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {breakdown.pillars.map((pillar) => {
          const shortTitle =
            pillar.id === "fenomenos"
              ? biomeMeta.shortPillarLabel
              : SHORT_PILLAR_LABELS[pillar.id] ?? pillar.label;
          const isSelected = selectedPillarId === pillar.id;
          return (
            <button
              key={pillar.id}
              type="button"
              aria-expanded={isSelected}
              onClick={() =>
                setSelectedPillarId((prev) =>
                  prev === pillar.id ? null : pillar.id
                )
              }
              title={`${pillar.label}: ${pillar.shortReason}`}
              className={`rounded-xl border px-2 py-1.5 text-left transition-colors ${
                isSelected
                  ? "border-bv-accent bg-bv-surface ring-1 ring-bv-accent/30"
                  : "bv-border-subtle bg-bv-bg hover:bv-border-accent"
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs">
                <span aria-hidden="true">{pillar.emoji}</span>
                <span
                  className={`shrink-0 font-black tabular-nums ${getScoreTextColor(pillar.score)}`}
                >
                  {pillar.score}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-bold leading-tight text-bv-primary">
                {shortTitle}
              </p>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-bv-surface">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${getBarColorClass(pillar.score)}`}
                  style={{ width: `${Math.max(8, Math.min(100, pillar.score))}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {selectedPillar ? (
        <div
          role="region"
          aria-label={`Detalhe do pilar ${selectedPillar.label}`}
          className="mt-2 flex items-start justify-between gap-2 rounded-xl border bv-border-accent bv-tint-accent px-3 py-2 text-xs text-bv-primary"
        >
          <p className="leading-snug">
            <span className="font-extrabold">
              {selectedPillar.emoji} {selectedPillar.label} ({selectedPillar.score}/100):
            </span>{" "}
            {selectedPillar.shortReason}
          </p>
          <button
            type="button"
            onClick={() => setSelectedPillarId(null)}
            aria-label="Fechar explicação do pilar"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-bv-primary/70 hover:bg-bv-surface hover:text-bv-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <p className="mt-1.5 text-[11px] font-medium bv-muted-text">
          Toque em um pilar acima para ver o motivo da nota.
        </p>
      )}

      {/* Simulador Dinâmico de Orçamento por Origem, Noites e Viajantes */}
      <div
        data-tuc-section="city-budget"
        className="mt-3.5 space-y-2.5 border-t bv-border-subtle pt-3 text-[11px]"
      >
        <div
          className={
            compact
              ? "space-y-2.5 rounded-xl bg-bv-bg/75 p-3"
              : "space-y-2.5 rounded-xl border bv-border-subtle bg-bv-bg p-3"
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5 shrink-0 text-bv-accent" aria-hidden="true" />
              <p className="text-xs font-extrabold text-bv-primary">
                Estimativa para {dynamicBudget.daysCount}{" "}
                {dynamicBudget.daysCount === 1 ? "dia" : "dias"} (
                {formatTravelersLabel(dynamicBudget.travelersCount)}):{" "}
                <span className="inline-block whitespace-nowrap font-black text-bv-accent tabular-nums">
                  {formatBrlApprox(displayTotalBRL)}
                </span>
              </p>
            </div>
          </div>

          {/* Ninho interativo do Tuc, Tuca e Filhotes */}
          <TucFamilyNest
            travelersCount={dynamicBudget.travelersCount}
            cityName={city.name}
            onFocusNest={onFocusBudgetNest}
          />

          {/* Controles rápidos de Origem + Seletor − [ N ] + de pessoas */}
          {onChangeOrigin && (
            <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="min-w-0">
                <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide bv-muted-text">
                  Saindo de
                </label>
                <OriginAirportSelector
                  value={originCode}
                  onChange={onChangeOrigin}
                  variant="compact"
                  ariaLabel="Escolha seu aeroporto ou cidade de saída"
                />
              </div>

              {onChangeTravelers && (
                <div>
                  <span className="mb-1 flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide bv-muted-text">
                    <Users className="h-3 w-3" aria-hidden="true" />
                    Pessoas
                  </span>
                  <div className="inline-flex items-center gap-1 rounded-xl border bv-border-subtle bg-bv-surface p-0.5 shadow-2xs">
                    <button
                      type="button"
                      aria-label="Diminuir número de pessoas"
                      disabled={dynamicBudget.travelersCount <= 1}
                      onClick={() => {
                        const next = Math.max(1, dynamicBudget.travelersCount - 1);
                        onChangeTravelers(next);
                        onFocusBudgetNest?.();
                      }}
                      className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg text-bv-primary transition-colors hover:bg-bv-bg disabled:cursor-not-allowed disabled:opacity-35 sm:min-h-9 sm:min-w-9"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <span
                      data-testid="travelers-count-value"
                      aria-live="polite"
                      className="inline-flex min-h-10 min-w-9 items-center justify-center rounded-lg bg-bv-primary px-2.5 text-xs font-black text-white tabular-nums sm:min-h-9"
                    >
                      {dynamicBudget.travelersCount}
                    </span>

                    <button
                      type="button"
                      aria-label="Aumentar número de pessoas"
                      disabled={dynamicBudget.travelersCount >= 8}
                      onClick={() => {
                        const next = Math.min(8, dynamicBudget.travelersCount + 1);
                        onChangeTravelers(next);
                        onFocusBudgetNest?.();
                      }}
                      className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg text-bv-primary transition-colors hover:bg-bv-bg disabled:cursor-not-allowed disabled:opacity-35 sm:min-h-9 sm:min-w-9"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Seletor rápido de categoria da hospedagem (diferencia o valor por destino) */}
          {onChangeBudgetTier && (
            <div>
              <span className="mb-1 block text-[10px] font-extrabold uppercase tracking-wide bv-muted-text">
                Categoria da hospedagem em {city.name}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-xl border bv-border-subtle bg-bv-surface p-0.5">
                {BUDGET_TIER_OPTIONS.map((tierOpt) => {
                  const isActive = dynamicBudget.activeTier === tierOpt.id;
                  return (
                    <button
                      key={tierOpt.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onChangeBudgetTier(tierOpt.id)}
                      className={`inline-flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-extrabold transition-all sm:min-h-9 ${
                        isActive
                          ? "bg-bv-primary text-white shadow-2xs"
                          : "bv-muted-text hover:text-bv-primary"
                      }`}
                    >
                      <span aria-hidden="true">{tierOpt.emoji}</span>
                      <span>{tierOpt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sugestão inteligente quando a origem fica perto do destino (< 330 km) */}
          {dynamicBudget.suggestRoadTrip && dynamicBudget.distanceKm !== null && onChangeOrigin && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/90 px-2.5 py-2 text-[11px] text-emerald-950">
              <span className="flex items-center gap-1.5 font-semibold">
                <Car className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                ~{dynamicBudget.distanceKm} km da sua cidade — dá para ir de carro ou transfer!
              </span>
              <button
                type="button"
                onClick={() => onChangeOrigin(NO_FLIGHT_ORIGIN_CODE)}
                className="shrink-0 rounded-lg bg-emerald-700 px-2.5 py-1 text-[10px] font-extrabold text-white hover:opacity-95"
              >
                Calcular sem aéreo
              </button>
            </div>
          )}

          {/* Quebra transparente em 3 linhas: Aéreo / Hotel / Passeios */}
          <div className="space-y-1.5 border-t bv-border-subtle pt-2">
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex min-w-0 items-center gap-1 leading-snug bv-muted-text">
                {dynamicBudget.isRoadTrip || dynamicBudget.sameAirportAsDest ? (
                  <>
                    <Car className="h-3 w-3 shrink-0 text-bv-success" aria-hidden="true" />
                    <span className="min-w-0">
                      {dynamicBudget.sameAirportAsDest
                        ? `Saída do mesmo polo (${dynamicBudget.destAirport.iata})`
                        : "Sem passagem aérea (carro/ônibus)"}
                    </span>
                  </>
                ) : dynamicBudget.originAirport ? (
                  <>
                    <PlaneTakeoff className="h-3 w-3 shrink-0 text-bv-accent" aria-hidden="true" />
                    <span className="min-w-0">
                      Aéreo est. ({dynamicBudget.originAirport.code} →{" "}
                      {dynamicBudget.destAirport.iata} · {dynamicBudget.travelersCount}x)
                    </span>
                  </>
                ) : (
                  <>
                    <PlaneTakeoff className="h-3 w-3 shrink-0 text-bv-accent" aria-hidden="true" />
                    <span className="min-w-0">
                      Aéreo nacional médio ({dynamicBudget.travelersCount}x)
                    </span>
                  </>
                )}
              </span>
              <span className="shrink-0 whitespace-nowrap font-bold text-bv-primary tabular-nums">
                {dynamicBudget.flightTotalBRL === 0
                  ? "R$\u00A00"
                  : formatBrlApprox(dynamicBudget.flightTotalBRL)}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 leading-snug bv-muted-text">
                🏨 Hotel ({dynamicBudget.nightsCount}{" "}
                {dynamicBudget.nightsCount === 1 ? "noite" : "noites"} · {budgetTierLabel} ·{" "}
                <span className="whitespace-nowrap">
                  ~R${"\u00A0"}{dynamicBudget.hotelNightBRL.toLocaleString("pt-BR")}/noite
                </span>
                )
              </span>
              <span className="shrink-0 whitespace-nowrap font-bold text-bv-primary tabular-nums">
                {formatBrlApprox(dynamicBudget.hotelTotalBRL)}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 leading-snug bv-muted-text">
                🧭 Passeios ({dynamicBudget.daysCount}{" "}
                {dynamicBudget.daysCount === 1 ? "dia" : "dias"}
                {savingsPct > 5 ? ` · até ${savingsPct}% abaixo de agências` : ""})
              </span>
              <span className="shrink-0 whitespace-nowrap font-bold text-bv-primary tabular-nums">
                {formatBrlApprox(dynamicBudget.toursTotalBRL)}
              </span>
            </div>
          </div>

          {!dynamicBudget.isRoadTrip &&
            !dynamicBudget.sameAirportAsDest &&
            dynamicBudget.destAirport.transferNote && (
              <p className="text-[10px] leading-snug bv-muted-text">
                ✈️ {dynamicBudget.destAirport.transferNote}
              </p>
            )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl bg-bv-bg px-3 py-2 text-[11px] bv-muted-text">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-bv-success"
              aria-hidden="true"
            />
            <strong className="text-bv-primary">Conforto:</strong>{" "}
            {acc.airConditionedCount}/{acc.totalTours} climatizados
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock
              className="h-3.5 w-3.5 shrink-0 text-bv-warning"
              aria-hidden="true"
            />
            {city.scarcityProfile.advanceBookingLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
