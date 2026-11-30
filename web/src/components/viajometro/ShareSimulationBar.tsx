"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import type {
  BudgetTier,
  ComfortProfile,
  CompanionProfile,
  MonthNumber,
  ViajometroCityModel,
} from "@/data/viajometro/types";
import { URL_DO_SITE } from "@/lib/site";
import { formatIsoToBr } from "@/lib/viajometro/affiliate-links";
import { trackViajometroEvent } from "@/lib/viajometro/analytics";
import { MONTH_NAMES_FULL } from "@/lib/viajometro/city-adapter";
import {
  buildSimulationShareUrl,
  buildSimulationWhatsAppShareUrl,
  type SimulationShareParams,
} from "@/lib/viajometro/share-simulation";

interface ShareSimulationBarProps {
  city: ViajometroCityModel;
  checkInIso?: string | null;
  checkOutIso?: string | null;
  month: MonthNumber;
  year: number;
  originCode?: string | null;
  travelersCount: number;
  companion: CompanionProfile | "todos";
  budget: BudgetTier | "todos";
  comfort?: ComfortProfile | "todos";
  tripScore: number;
  tierLabel: string;
  nightsCount: number;
  estimatedTotalBRL: number;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback para textarea caso o navegador bloqueie clipboard API
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ShareSimulationBar({
  city,
  checkInIso,
  checkOutIso,
  month,
  year,
  originCode = null,
  travelersCount,
  companion,
  budget,
  comfort = "todos",
  tripScore,
  tierLabel,
  nightsCount,
  estimatedTotalBRL,
}: ShareSimulationBarProps) {
  const [copied, setCopied] = useState(false);
  const [baseUrl, setBaseUrl] = useState(URL_DO_SITE);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setBaseUrl(window.location.origin);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const shareParams: SimulationShareParams = {
    baseUrl,
    city,
    checkInIso,
    checkOutIso,
    month,
    year,
    originCode,
    travelersCount,
    companion,
    budget,
    comfort,
    tripScore,
    tierLabel,
    nightsCount,
    estimatedTotalBRL,
  };

  const shareUrl = buildSimulationShareUrl(shareParams);
  const whatsAppUrl = buildSimulationWhatsAppShareUrl(shareParams);

  const dateSnippet =
    checkInIso && checkOutIso
      ? `${formatIsoToBr(checkInIso).slice(0, 5)} a ${formatIsoToBr(checkOutIso).slice(0, 5)}`
      : checkInIso
        ? formatIsoToBr(checkInIso)
        : `${MONTH_NAMES_FULL[month]}/${year}`;

  const travelersText =
    travelersCount === 1 ? "1 pessoa" : `${travelersCount} pessoas`;
  const originText = originCode
    ? originCode === "CARRO"
      ? "sem aéreo"
      : `de ${originCode}`
    : null;
  const budgetText =
    budget === "economico"
      ? "Econômico"
      : budget === "conforto"
        ? "Conforto"
        : budget === "padrao"
          ? "Padrão"
          : null;

  const summaryParts = [
    dateSnippet,
    travelersText,
    originText,
    budgetText ? `hospedagem ${budgetText}` : null,
  ].filter(Boolean);

  async function handleCopyLink() {
    await copyTextSafely(shareUrl);
    setCopied(true);
    trackViajometroEvent("share_link_copy", {
      city_slug: city.slug,
      travelers: travelersCount,
      origin: originCode ?? "none",
    });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2500);
  }

  return (
    <section
      aria-label="Compartilhar simulação pronta"
      className="rounded-3xl border tt-border-subtle bg-tt-surface p-4 shadow-xs sm:px-5 sm:py-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-extrabold text-tt-primary">
            <Share2 className="h-4 w-4 shrink-0 text-tt-accent" aria-hidden="true" />
            Vai decidir em dupla ou família?
          </p>
          <p className="mt-0.5 text-xs leading-relaxed tt-muted-text">
            Link pronto com {summaryParts.join(" · ")}.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
          <button
            type="button"
            onClick={handleCopyLink}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-extrabold transition-colors ${
              copied
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>Link copiado!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-tt-accent" aria-hidden="true" />
                <span>Copiar link pronto</span>
              </>
            )}
          </button>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white shadow-2xs transition-opacity hover:opacity-95"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Enviar no WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
