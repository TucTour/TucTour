"use client";

import { ApiError, postLead, type LeadInput } from "@/api/client";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileDown,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { estimateTripBudgetByOrigin } from "@/data/viajometro/airports-and-routes";
import type {
  BudgetTier,
  MonthNumber,
  ViajometroCityModel,
} from "@/data/viajometro/types";
import {
  buildBookingAffiliateUrl,
  buildCarRentalAffiliateUrl,
  buildDecolarPackageUrl,
  buildFlightsAffiliateUrl,
  buildTravelInsuranceAffiliateUrl,
  formatIsoToBr,
  resolveSuggestedDateWindow,
  resolveToursCta,
  type DateSelectionContext,
} from "@/lib/viajometro/affiliate-links";
import { MONTH_NAMES_FULL } from "@/lib/viajometro/city-adapter";
import { getBiomePresentation } from "@/lib/viajometro/biome-adapter";
import { trackViajometroEvent } from "@/lib/viajometro/analytics";
import {
  buildPrivateWhatsAppShareUrl,
  downloadViajometroItineraryPdf,
  type PdfDailyScheduleRow,
  type PdfPhenomenonHighlight,
  type ViajometroPdfInput,
} from "@/lib/viajometro/pdf-itinerary-generator";

interface PdfWhatsAppCaptureSectionProps {
  city: ViajometroCityModel;
  selectedMonth: MonthNumber;
  selectedYear: number;
  checkInIso?: string | null;
  checkOutIso?: string | null;
  originCode?: string | null;
  travelersCount?: number;
  budgetTier?: BudgetTier | "todos";
  tripScore: number;
  tierLabel: string;
  tempMinC: number;
  tempMaxC: number;
  rainfallMm: number;
  seasonalMultiplier: number;
  nightsCount: number;
  tideOrBiomeSummary: string;
  dailyRows?: PdfDailyScheduleRow[];
  phenomenaAndEvents?: PdfPhenomenonHighlight[];
  weekdayAlerts?: Array<{ shortTag: string; friendlyNote: string }>;
  weatherProofPlans?: string[];
}

const LEADS_LOCAL_BACKUP_KEY = "tuctour_viajometro_pdf_leads_v1";

function formatWhatsAppMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function PdfWhatsAppCaptureSection({
  city,
  selectedMonth,
  selectedYear,
  checkInIso,
  checkOutIso,
  originCode = null,
  travelersCount = 2,
  budgetTier = "todos",
  tripScore,
  tierLabel,
  tempMinC,
  tempMaxC,
  rainfallMm,
  seasonalMultiplier,
  nightsCount,
  tideOrBiomeSummary,
  dailyRows = [],
  phenomenaAndEvents = [],
  weekdayAlerts = [],
  weatherProofPlans = [],
}: PdfWhatsAppCaptureSectionProps) {
  const lgpdCheckboxRef = useRef<HTMLInputElement | null>(null);
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [lgpdOptIn, setLgpdOptIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [generatedInput, setGeneratedInput] =
    useState<ViajometroPdfInput | null>(null);
  const [downloadedFilename, setDownloadedFilename] = useState<string | null>(
    null
  );

  const resolvedWindow = resolveSuggestedDateWindow(
    {
      checkInIso,
      checkOutIso,
      month: selectedMonth,
      year: selectedYear,
      adults: travelersCount,
    },
    Math.max(1, nightsCount || 3)
  );

  const safeNights = Math.max(1, nightsCount || 3);
  const safeDays = safeNights + 1;

  const dateContext: DateSelectionContext = {
    checkInIso: resolvedWindow.checkIn,
    checkOutIso: resolvedWindow.checkOut,
    month: selectedMonth,
    year: selectedYear,
    adults: travelersCount,
  };

  const budgetEstimate = estimateTripBudgetByOrigin({
    city,
    month: selectedMonth,
    seasonalMultiplier,
    nightsCount: safeNights,
    travelersCount,
    originCode,
    budgetTier,
  });

  const budgetTierLabel =
    budgetEstimate.activeTier === "economico"
      ? "Econômico"
      : budgetEstimate.activeTier === "conforto"
        ? "Conforto"
        : "Padrão";

  function buildPdfPayload(cleanName: string): ViajometroPdfInput {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();

    const originSite =
      typeof window !== "undefined" ? window.location.origin : "https://tuctour.com.br";
    const cityPageUrl = `${originSite}/viajometro/${city.slug}?checkin=${resolvedWindow.checkIn}&checkout=${resolvedWindow.checkOut}${
      originCode ? `&from=${encodeURIComponent(originCode)}` : ""
    }`;

    return {
      travelerName: cleanName,
      city,
      checkInIso: resolvedWindow.checkIn,
      checkOutIso: resolvedWindow.checkOut,
      selectedMonth,
      selectedYear,
      nightsCount: budgetEstimate.nightsCount,
      daysCount: budgetEstimate.daysCount,
      tripScore,
      tierLabel,
      tempMinC,
      tempMaxC,
      rainfallMm,
      tideOrBiomeSummary,
      budget: budgetEstimate,
      budgetTierLabel,
      generatedDateBr: `${dd}/${mm}/${yyyy}`,
      dailyRows,
      phenomenaAndEvents,
      weekdayAlerts,
      weatherProofPlans,
      links: {
        cityPageUrl,
        decolarPackageUrl: buildDecolarPackageUrl({
          originCode,
          destinationSlug: city.slug,
          dates: dateContext,
          adults: travelersCount,
        }),
        flightsUrl: buildFlightsAffiliateUrl({
          originCode,
          destinationSlug: city.slug,
          dates: dateContext,
          adults: travelersCount,
        }),
        bookingMainUrl: buildBookingAffiliateUrl(
          city.affiliate.bookingDestination,
          dateContext
        ),
        carRentalUrl: buildCarRentalAffiliateUrl(
          city.affiliate.carRentalPickup,
          dateContext
        ),
        insuranceUrl: buildTravelInsuranceAffiliateUrl(city.name, dateContext),
        neighborhoodUrls: city.neighborhoods.map((area) => ({
          name: area.name,
          vibe: area.vibe,
          idealFor: area.idealFor,
          bookingUrl: buildBookingAffiliateUrl(area.bookingQuery, dateContext),
        })),
        experienceUrls: city.experiences.map((exp) => {
          const toursAction = resolveToursCta(city, exp.searchQuery, dateContext);
          const resolvedUrl = toursAction.primaryIsExternal
            ? toursAction.primaryUrl
            : `${originSite}${toursAction.primaryUrl}`;
          return {
            title: exp.title,
            category: exp.category,
            duration: exp.duration,
            bestMonthsHint: exp.bestMonthsHint,
            url: resolvedUrl,
          };
        }),
      },
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const cleanName = nome.trim();
    const digitsOnly = whatsapp.replace(/\D/g, "");

    if (!lgpdOptIn) {
      setErrorMessage(
        "Marque a caixa de consentimento LGPD para receber o PDF e alertas da viagem."
      );
      lgpdCheckboxRef.current?.focus();
      return;
    }
    if (cleanName.length < 2) {
      setErrorMessage("Digite seu nome para personalizar o PDF.");
      return;
    }
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      setErrorMessage(
        "Digite um WhatsApp válido com DDD (ex: 11 99999-9999)."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const pdfInput = buildPdfPayload(cleanName);
      const { filename } = downloadViajometroItineraryPdf(pdfInput);

      const leadBody: LeadInput = {
        nome: cleanName,
        whatsapp: digitsOnly,
        lgpd_opt_in: true,
        cidade_slug: city.slug,
        data_checkin: resolvedWindow.checkIn,
        data_checkout: resolvedWindow.checkOut,
        score_medio: tripScore,
        origem_aeroporto: originCode,
        viajantes: travelersCount,
        categoria_hotel: budgetEstimate.activeTier,
      };

      try {
        await postLead(leadBody);
      } catch (error) {
        // O PDF já foi entregue. Só dado inválido (422) é mostrado; o resto cai no backup local abaixo.
        if (error instanceof ApiError && error.status === 422) setErrorMessage(error.message);
      }

      try {
        const existingRaw = window.localStorage.getItem(LEADS_LOCAL_BACKUP_KEY);
        const existingList = existingRaw ? JSON.parse(existingRaw) : [];
        const nextList = Array.isArray(existingList)
          ? [...existingList.slice(-9), leadBody]
          : [leadBody];
        window.localStorage.setItem(
          LEADS_LOCAL_BACKUP_KEY,
          JSON.stringify(nextList)
        );
      } catch {
        // Ignora indisponibilidade de storage
      }

      setGeneratedInput(pdfInput);
      setDownloadedFilename(filename);
      trackViajometroEvent("pdf_lead_submit", {
        city_slug: city.slug,
        nights: budgetEstimate.nightsCount,
        origin: originCode ?? "none",
      });
    } catch {
      setErrorMessage(
        "Não foi possível gerar o PDF agora. Tente novamente em instantes."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const privateWhatsAppUrl = generatedInput
    ? buildPrivateWhatsAppShareUrl(generatedInput)
    : "#";
  const isSubmitDisabled = isSubmitting;

  return (
    <section
      id="cronograma-pdf"
      aria-labelledby="cronograma-pdf-heading"
      className="relative scroll-mt-24 overflow-hidden rounded-[32px] border border-[#C4A068]/55 bg-gradient-to-br from-[#011E69] via-[#012880] to-[#0137A1] p-5 text-white shadow-lg sm:p-8"
    >
      <div
        className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#C4A068]/18 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-white/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 grid gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C4A068]/50 bg-[#C4A068]/20 px-3 py-1 text-xs font-extrabold text-[#F4E3BD]">
              <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Roteiro Completo em PDF · Grátis
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/12 px-2.5 py-1 text-[11px] font-bold text-white">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#E6D2A4]" aria-hidden="true" />
              100% Gratuito · Protegido pela LGPD
            </span>
          </div>

          <h2
            id="cronograma-pdf-heading"
            className="text-2xl font-black leading-[1.15] tracking-tight text-white sm:text-3xl"
          >
            Baixe o Roteiro Inteligente de {city.name}{" "}
            <span className="tt-brand-serif text-[#E6D2A4]">em PDF grátis</span>
          </h2>

          <p className="text-sm leading-relaxed text-white/90">
            Nos bastidores, cruzamos séries históricas do INMET,{" "}
            {getBiomePresentation(city.biome).pdfBasisLabel}, regras locais de funcionamento e
            janelas de tarifa para entregar um cronograma pronto para as suas datas.
          </p>

          <div className="rounded-2xl border border-white/18 bg-white/10 p-4 text-xs backdrop-blur-xs">
            <p className="font-extrabold uppercase tracking-wide text-[#E6D2A4]">
              Por que vale baixar o roteiro completo:
            </p>
            <ul className="mt-2.5 space-y-2 text-white/90">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6D2A4]"
                  aria-hidden="true"
                />
                <span>
                  <strong>
                    Mapa dia a dia ({safeDays} dias em {MONTH_NAMES_FULL[selectedMonth]}):
                  </strong>{" "}
                  nota de {formatIsoToBr(resolvedWindow.checkIn)} a{" "}
                  {formatIsoToBr(resolvedWindow.checkOut)}, clima ({tempMinC}°–{tempMaxC}°C) e{" "}
                  {tideOrBiomeSummary}.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6D2A4]"
                  aria-hidden="true"
                />
                <span>
                  <strong>Blindagem contra imprevistos:</strong>{" "}
                  {weekdayAlerts.length > 0
                    ? `${weekdayAlerts.length} ${
                        weekdayAlerts.length === 1
                          ? "aviso de funcionamento"
                          : "avisos de funcionamento"
                      } por dia da semana, `
                    : ""}
                  {phenomenaAndEvents.length > 0
                    ? "fenômenos e eventos da época, "
                    : ""}
                  cuidados locais e Plano B de chuva.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6D2A4]"
                  aria-hidden="true"
                />
                <span>
                  <strong>Bastidores de foto, conforto e bolso:</strong>{" "}
                  {city.photoHighlights.length > 0
                    ? `${city.photoHighlights.length} pontos com horário ideal de luz, `
                    : ""}
                  {city.accessibilitySummary.airConditionedCount}/
                  {city.accessibilitySummary.totalTours} passeios climatizados e estimativa (
                  <span className="whitespace-nowrap">
                    ~R${"\u00A0"}
                    {budgetEstimate.totalBRL.toLocaleString("pt-BR")}
                  </span>
                  ).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6D2A4]"
                  aria-hidden="true"
                />
                <span>
                  <strong>Links já configurados (off-line e WhatsApp):</strong> bairros no Booking,
                  voos/pacote, passeios, aluguel de carro e seguro com suas datas preenchidas.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-2xl border border-white/25 bg-tt-surface p-4 text-tt-primary shadow-md sm:p-5">
          {generatedInput ? (
            <div className="space-y-4">
              <div className="rounded-2xl border tt-border-success bg-tt-bg p-4">
                <p className="flex items-center gap-2 text-sm font-extrabold text-tt-success">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  Cronograma em PDF baixado com sucesso!
                </p>
                <p className="mt-1 text-xs tt-muted-text">
                  Arquivo gerado para{" "}
                  <strong className="text-tt-primary">{generatedInput.travelerName}</strong>
                  {downloadedFilename ? ` (${downloadedFilename})` : ""}.
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={privateWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-tt-success px-4 py-3 text-sm font-extrabold text-white shadow-xs transition-opacity hover:opacity-95"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Salvar / Compartilhar no meu WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => downloadViajometroItineraryPdf(generatedInput)}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border tt-border-subtle bg-tt-bg px-4 py-2.5 text-xs font-extrabold text-tt-primary transition-colors hover:tt-border-accent"
                >
                  <FileDown className="h-4 w-4 text-tt-accent" aria-hidden="true" />
                  Baixar PDF novamente
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGeneratedInput(null);
                    setDownloadedFilename(null);
                  }}
                  className="flex min-h-9 w-full items-center justify-center gap-1.5 text-xs font-bold tt-muted-text hover:text-tt-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Editar nome ou WhatsApp
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              <div>
                <p className="text-sm font-extrabold text-tt-primary">
                  Gere seu PDF + alertas em segundos
                </p>
                <p className="mt-0.5 text-xs tt-muted-text">
                  O download começa na hora após o aceite dos termos.
                </p>
              </div>

              <div>
                <label
                  htmlFor="lead-nome"
                  className="mb-1 block text-xs font-extrabold text-tt-primary"
                >
                  Seu nome
                </label>
                <input
                  id="lead-nome"
                  name="nome"
                  type="text"
                  autoComplete="name"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Mariana Silva"
                  className="min-h-11 w-full rounded-xl border tt-border-subtle bg-tt-bg px-3.5 py-2 text-sm text-tt-primary placeholder:text-tt-primary/65 focus:border-tt-accent focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-whatsapp"
                  className="mb-1 block text-xs font-extrabold text-tt-primary"
                >
                  Seu WhatsApp (com DDD)
                </label>
                <input
                  id="lead-whatsapp"
                  name="whatsapp"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(formatWhatsAppMask(e.target.value))}
                  placeholder="(11) 99999-9999"
                  className="min-h-11 w-full rounded-xl border tt-border-subtle bg-tt-bg px-3.5 py-2 text-sm text-tt-primary placeholder:text-tt-primary/65 focus:border-tt-accent focus:bg-white focus:outline-none"
                />
              </div>

              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed transition-colors ${
                  lgpdOptIn
                    ? "border-emerald-300 bg-emerald-50/85 text-tt-primary"
                    : "tt-border-subtle bg-tt-bg text-tt-primary hover:tt-border-accent"
                }`}
              >
                <input
                  ref={lgpdCheckboxRef}
                  type="checkbox"
                  name="lgpd_opt_in"
                  checked={lgpdOptIn}
                  onChange={(e) => setLgpdOptIn(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#011E69]"
                />
                <span>
                  Concordo em receber meu cronograma em PDF e alertas úteis da viagem pelo
                  WhatsApp da TucTour, conforme a{" "}
                  <Link
                    href="/privacidade"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-bold underline hover:text-tt-accent"
                  >
                    Política de Privacidade
                  </Link>{" "}
                  (LGPD) (posso cancelar quando quiser).
                </span>
              </label>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-800"
                >
                  {errorMessage}
                </p>
              )}

              <div className="space-y-2">
                <button
                  type="submit"
                  disabled={isSubmitDisabled}
                  className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-center text-sm font-extrabold transition-colors ${
                    !lgpdOptIn
                      ? "cursor-pointer border-slate-300 bg-slate-100 text-tt-primary shadow-none hover:border-tt-accent"
                      : "cursor-pointer border-[#011E69] bg-tt-primary text-white shadow-sm hover:opacity-95 disabled:cursor-wait disabled:opacity-70"
                  }`}
                >
                  <FileDown
                    className={`h-4 w-4 shrink-0 ${
                      !lgpdOptIn ? "text-tt-primary/75" : "text-[#E6D2A4]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {isSubmitting
                      ? "Gerando seu PDF..."
                      : "Receber meu cronograma completo em PDF + alertas da viagem"}
                  </span>
                </button>

                <p
                  aria-live="polite"
                  className={`flex h-9 items-center justify-center text-center text-[11px] font-semibold leading-tight sm:h-5 ${
                    lgpdOptIn ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  {lgpdOptIn
                    ? "LGPD aceita — clique para baixar seu PDF."
                    : "Aceite a LGPD acima para liberar o botão."}
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
