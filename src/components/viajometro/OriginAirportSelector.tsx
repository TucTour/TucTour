"use client";

import { Car, PlaneTakeoff } from "lucide-react";
import {
  NO_FLIGHT_ORIGIN_CODE,
  ORIGIN_AIRPORTS,
  type BrasilRegionLabel,
} from "@/data/viajometro/airports-and-routes";

interface OriginAirportSelectorProps {
  value: string | null;
  onChange: (originCode: string | null) => void;
  variant?: "default" | "compact";
  ariaLabel?: string;
}

const REGION_ORDER: BrasilRegionLabel[] = [
  "Sudeste",
  "Sul",
  "Centro-Oeste",
  "Nordeste",
  "Norte",
];

export function OriginAirportSelector({
  value,
  onChange,
  variant = "default",
  ariaLabel = "Aeroporto ou cidade de origem",
}: OriginAirportSelectorProps) {
  const isRoad = value === NO_FLIGHT_ORIGIN_CODE;

  return (
    <div
      className={`relative flex items-center rounded-xl border bv-border-subtle bg-bv-surface transition-colors focus-within:border-bv-accent ${
        variant === "compact" ? "min-h-9 px-2.5 py-1" : "min-h-11 px-3 py-1.5"
      }`}
    >
      {isRoad ? (
        <Car
          className="mr-2 h-4 w-4 shrink-0 text-bv-success"
          aria-hidden="true"
        />
      ) : (
        <PlaneTakeoff
          className="mr-2 h-4 w-4 shrink-0 text-bv-accent"
          aria-hidden="true"
        />
      )}

      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value ? e.target.value : null)}
        aria-label={ariaLabel}
        className={`w-full min-w-0 cursor-pointer bg-transparent font-bold text-bv-primary focus:outline-none ${
          variant === "compact" ? "text-xs" : "text-xs sm:text-sm"
        }`}
      >
        <option value="">Média nacional (escolher cidade/aeroporto)</option>
        <option value={NO_FLIGHT_ORIGIN_CODE}>
          🚗 Vou de carro / ônibus (sem aéreo)
        </option>
        {REGION_ORDER.map((region) => (
          <optgroup key={region} label={region}>
            {ORIGIN_AIRPORTS.filter((a) => a.region === region).map((airport) => (
              <option key={airport.code} value={airport.code}>
                {airport.city} — {airport.state} ({airport.airportHint})
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
