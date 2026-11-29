"use client";

import Link from "next/link";
import {
  BedDouble,
  Car,
  ChevronDown,
  Compass,
  ExternalLink,
  HelpCircle,
  Luggage,
  MapPin,
  PlaneTakeoff,
  Shield,
  ShieldAlert,
  Umbrella,
} from "lucide-react";
import {
  NO_FLIGHT_ORIGIN_CODE,
  getDestinationAirport,
  getOriginAirportByCode,
} from "@/data/viajometro/airports-and-routes";
import type { MonthNumber, ViajometroCityModel } from "@/data/viajometro/types";
import { getBiomePresentation } from "@/lib/viajometro/biome-adapter";
import {
  buildBookingAffiliateUrl,
  buildCarRentalAffiliateUrl,
  buildDecolarPackageUrl,
  buildFlightsAffiliateUrl,
  buildLocalGuidesPlannerUrl,
  buildTravelInsuranceAffiliateUrl,
  formatIsoToBr,
  resolveSuggestedDateWindow,
  resolveToursCta,
  type DateSelectionContext,
} from "@/lib/viajometro/affiliate-links";

interface CityMonetizationBlocksProps {
  city: ViajometroCityModel;
  selectedMonth: MonthNumber;
  selectedYear: number;
  checkInIso?: string | null;
  checkOutIso?: string | null;
  originCode?: string | null;
  travelersCount?: number;
  nightsCount?: number;
}

export function CityMonetizationBlocks({
  city,
  selectedMonth,
  selectedYear,
  checkInIso,
  checkOutIso,
  originCode = null,
  travelersCount = 2,
  nightsCount = 6,
}: CityMonetizationBlocksProps) {
  const dateContext: DateSelectionContext = {
    checkInIso,
    checkOutIso,
    month: selectedMonth,
    year: selectedYear,
    adults: travelersCount,
  };

  const hasExactDates = Boolean(checkInIso && checkOutIso);
  const resolvedWindow = resolveSuggestedDateWindow(
    dateContext,
    Math.max(1, nightsCount || 6)
  );
  const destAirport = getDestinationAirport(city.slug);
  const originAirport = getOriginAirportByCode(originCode);
  const isRoad = originCode === NO_FLIGHT_ORIGIN_CODE;

  const decolarPackageUrl = buildDecolarPackageUrl({
    originCode,
    destinationSlug: city.slug,
    dates: dateContext,
    adults: travelersCount,
  });
  const flightsUrl = buildFlightsAffiliateUrl({
    originCode,
    destinationSlug: city.slug,
    dates: dateContext,
    adults: travelersCount,
  });
  const mainBookingUrl = buildBookingAffiliateUrl(
    city.affiliate.bookingDestination,
    dateContext
  );

  const carRentalUrl = buildCarRentalAffiliateUrl(
    city.affiliate.carRentalPickup,
    dateContext
  );
  const insuranceUrl = buildTravelInsuranceAffiliateUrl(city.name, dateContext);
  const localGuidesPlannerUrl = buildLocalGuidesPlannerUrl(city, dateContext);
  const cityToursAction = resolveToursCta(
    city,
    city.affiliate.toursDestination,
    dateContext
  );

  return (
    <div className="space-y-10">
      {/* 0. PACOTE PRONTO (DECOLAR) + MONTAR SEPARADO OU MODO ESTRADA */}
      <section
        aria-labelledby="pacote-pronto-heading"
        className="rounded-3xl border bv-border-gold bg-gradient-to-br from-bv-surface via-bv-surface to-amber-50/45 p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bv-tint-gold border bv-border-gold px-3 py-1 text-xs font-extrabold text-bv-primary">
              {decolarPackageUrl ? (
                <Luggage className="h-3.5 w-3.5 text-bv-warning" aria-hidden="true" />
              ) : (
                <Car className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              )}
              {decolarPackageUrl
                ? "Pacote Pronto (Voo + Hotel) ou Monte Separado"
                : "Modo estrada ativo — foco em hospedagem e serviços locais"}
            </span>
            <h2
              id="pacote-pronto-heading"
              className="text-xl font-extrabold text-bv-primary sm:text-2xl"
            >
              {decolarPackageUrl
                ? `Leve sua viagem para ${city.name} pronta com 1 clique`
                : `Reserve hotel e extras em ${city.name}`}
            </h2>
            <p className="text-xs leading-relaxed bv-muted-text sm:text-sm">
              {decolarPackageUrl
                ? `${originAirport ? `Saindo de ${originAirport.city} (${originAirport.code})` : "Saindo de São Paulo (SAO) — troque sua origem no simulador acima"} → ${destAirport.airportName} · ${formatIsoToBr(resolvedWindow.checkIn)} a ${formatIsoToBr(resolvedWindow.checkOut)} · ${travelersCount} ${travelersCount === 1 ? "adulto" : "adultos"}.`
                : isRoad
                  ? `Viagem sem aéreo selecionada · links pré-preenchidos para ${formatIsoToBr(resolvedWindow.checkIn)} a ${formatIsoToBr(resolvedWindow.checkOut)} (${travelersCount} ${travelersCount === 1 ? "adulto" : "adultos"}).`
                  : `Saída na própria região (${destAirport.iata}) · links pré-preenchidos para ${formatIsoToBr(resolvedWindow.checkIn)} a ${formatIsoToBr(resolvedWindow.checkOut)}.`}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:justify-end">
            {decolarPackageUrl ? (
              <a
                href={decolarPackageUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-bv-primary px-5 py-3 text-sm font-extrabold text-white shadow-sm transition-opacity hover:opacity-95"
              >
                <Luggage className="h-4 w-4 text-[#E6D2A4]" aria-hidden="true" />
                Ver Pacote Pronto na Decolar
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <a
                href={mainBookingUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-bv-primary px-5 py-3 text-sm font-extrabold text-white shadow-sm transition-opacity hover:opacity-95"
              >
                <BedDouble className="h-4 w-4 text-[#E6D2A4]" aria-hidden="true" />
                Ver Hotéis no Booking (datas preenchidas)
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}

            {flightsUrl && (
              <a
                href={flightsUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border bv-border-accent bg-bv-surface px-4 py-2.5 text-xs font-bold text-bv-accent transition-colors hover:bg-bv-accent hover:text-white"
              >
                <PlaneTakeoff className="h-3.5 w-3.5" aria-hidden="true" />
                Cotar só Voos
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}

            {decolarPackageUrl && (
              <a
                href={mainBookingUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border bv-border-subtle bg-bv-surface px-4 py-2.5 text-xs font-bold text-bv-primary transition-colors hover:bv-border-accent"
              >
                <BedDouble className="h-3.5 w-3.5 text-bv-accent" aria-hidden="true" />
                Só Hotéis (Booking)
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}

            {!decolarPackageUrl && (
              <>
                {cityToursAction.primaryIsExternal ? (
                  <a
                    href={cityToursAction.primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border bv-border-accent bg-bv-surface px-4 py-2.5 text-xs font-bold text-bv-accent transition-colors hover:bg-bv-accent hover:text-white"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    Passeios
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={cityToursAction.primaryUrl}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border bv-border-accent bg-bv-surface px-4 py-2.5 text-xs font-bold text-bv-accent transition-colors hover:bg-bv-accent hover:text-white"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    {cityToursAction.primaryLabel}
                  </Link>
                )}

                <a
                  href={carRentalUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border bv-border-subtle bg-bv-surface px-4 py-2.5 text-xs font-bold text-bv-primary transition-colors hover:bv-border-accent"
                >
                  <Car className="h-3.5 w-3.5 text-bv-accent" aria-hidden="true" />
                  Aluguel de Carro
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 1. ONDE FICAR (BOOKING AFILIADO) */}
      <section aria-labelledby="onde-ficar-heading" className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-bv-accent">
              <BedDouble className="h-4 w-4" aria-hidden="true" />
              Onde Ficar
            </span>
            <h2
              id="onde-ficar-heading"
              className="mt-1 text-xl font-extrabold text-bv-primary sm:text-2xl"
            >
              Onde ficar em {city.name} para aproveitar cada minuto
            </h2>
          </div>
          {hasExactDates && checkInIso && checkOutIso && (
            <span className="rounded-full bv-tint-accent px-3 py-1 text-xs font-semibold text-bv-accent">
              Links já preenchidos para {formatIsoToBr(checkInIso)} a{" "}
              {formatIsoToBr(checkOutIso)}
            </span>
          )}
        </div>

        <div
          className={
            city.neighborhoods.length === 2 || city.neighborhoods.length === 4
              ? "grid gap-4 md:grid-cols-2"
              : "grid gap-4 md:grid-cols-3"
          }
        >
          {city.neighborhoods.map((area) => {
            const bookingUrl = buildBookingAffiliateUrl(area.bookingQuery, dateContext);
            return (
              <article
                key={area.name}
                className="flex flex-col justify-between rounded-2xl border bv-border-subtle bg-bv-surface p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-bv-accent"
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-bold text-bv-primary">{area.name}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-bv-primary">
                    {area.vibe}
                  </p>
                  <p className="mt-2.5 rounded-xl bg-bv-bg px-3 py-2 text-xs bv-muted-text">
                    <strong className="text-bv-primary">Ideal para: </strong>
                    {area.idealFor}
                  </p>
                </div>

                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl border bv-border-accent bv-tint-accent px-4 py-2.5 text-sm font-semibold text-bv-primary transition-colors hover:bg-bv-primary hover:text-bv-surface"
                >
                  Ver hotéis no Booking
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. PRINCIPAIS EXPERIÊNCIAS (PASSEIOS AFILIADO OU GUIAS LOCAIS FASE 2) + CARRO/SEGURO */}
      <section aria-labelledby="experiencias-heading" className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-bv-accent">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Principais Experiências
            </span>
            <h2
              id="experiencias-heading"
              className="mt-1 text-xl font-bold text-bv-primary sm:text-2xl"
            >
              O que colocar no roteiro de {city.name}
            </h2>
          </div>

          <Link
            href={localGuidesPlannerUrl}
            className="inline-flex items-center gap-1.5 self-start text-xs font-bold text-bv-accent hover:underline sm:self-auto"
          >
            Prefere roteiro sob medida com guia local Cadastur? Abrir no Planejador →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {city.experiences.map((exp, index) => {
            const toursAction = resolveToursCta(city, exp.searchQuery, dateContext);
            const isOrphanLastExp =
              city.experiences.length % 2 === 1 &&
              index === city.experiences.length - 1;
            return (
              <article
                key={exp.title}
                className={`flex flex-col justify-between rounded-2xl border bv-border-subtle bg-bv-surface p-5 shadow-xs ${
                  isOrphanLastExp ? "md:col-span-2" : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bv-tint-primary px-2.5 py-0.5 text-[11px] font-semibold text-bv-primary">
                      {exp.category}
                    </span>
                    {exp.weatherProof && (
                      <span className="inline-flex items-center gap-1 rounded-full bv-tint-success px-2.5 py-0.5 text-[11px] font-semibold text-bv-success">
                        <Umbrella className="h-3 w-3" aria-hidden="true" />
                        Bom plano mesmo com chuva
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-bv-primary">
                    {exp.title}
                  </h3>
                  <div className="mt-2 space-y-1 text-xs bv-muted-text sm:text-sm">
                    <p>
                      <strong className="text-bv-primary">Duração média:</strong>{" "}
                      {exp.duration}
                    </p>
                    <p>
                      <strong className="text-bv-primary">Melhor época:</strong>{" "}
                      {exp.bestMonthsHint}
                    </p>
                  </div>
                </div>

                {toursAction.primaryIsExternal ? (
                  <a
                    href={toursAction.primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border bv-border-accent bv-tint-accent px-4 py-2.5 text-sm font-semibold text-bv-accent transition-colors hover:bg-bv-accent hover:text-bv-surface"
                  >
                    {toursAction.primaryLabel}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={toursAction.primaryUrl}
                    className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-bv-primary px-4 py-2.5 text-sm font-semibold text-bv-surface transition-opacity hover:opacity-95"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#E6D2A4]" aria-hidden="true" />
                    {toursAction.primaryLabel}
                  </Link>
                )}
              </article>
            );
          })}
        </div>

        {/* Apoio logístico prático: Carro e Seguro Viagem */}
        <div className="grid gap-3 rounded-2xl border bv-border-subtle bg-bv-surface p-4 sm:grid-cols-2 sm:p-5">
          <div className="flex flex-col justify-between gap-3 rounded-xl bg-bv-bg p-4">
            <div className="flex items-start gap-3">
              <Car className="mt-0.5 h-5 w-5 shrink-0 text-bv-accent" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-bold text-bv-primary">
                  Aluguel de carro em {city.name}
                </h3>
                <p className="mt-1 text-xs bv-muted-text">
                  Retirada prática em {city.affiliate.carRentalPickup}.{" "}
                  {getBiomePresentation(city.biome).carRentalHint}
                </p>
              </div>
            </div>
            <a
              href={carRentalUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border bv-border-subtle bg-bv-surface px-3 py-2 text-xs font-semibold text-bv-primary transition-colors hover:bv-border-accent"
            >
              Comparar locadoras na Rentcars
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl bg-bv-bg p-4">
            <div className="flex items-start gap-3">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-bv-accent" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-bold text-bv-primary">
                  Seguro viagem nacional
                </h3>
                <p className="mt-1 text-xs bv-muted-text">
                  Proteção para imprevistos médicos, trilhas e bagagem com ótimo custo para viagens
                  dentro do Brasil.
                </p>
              </div>
            </div>
            <a
              href={insuranceUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border bv-border-subtle bg-bv-surface px-3 py-2 text-xs font-semibold text-bv-primary transition-colors hover:bv-border-accent"
            >
              Cotar seguro viagem
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 3. CUIDADOS LOCAIS (LINGUAGEM HUMANA) */}
      <section aria-labelledby="cuidados-heading" className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-bv-warning">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            Cuidados Locais
          </span>
          <h2
            id="cuidados-heading"
            className="mt-1 text-xl font-extrabold text-bv-primary sm:text-2xl"
          >
            Dicas de amigo antes de fazer as malas para {city.name}
          </h2>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {city.localCares.map((care, index) => {
            const isOrphanLastCare =
              city.localCares.length % 2 === 1 &&
              index === city.localCares.length - 1;
            return (
              <div
                key={care.title}
                className={`rounded-2xl border bv-border-subtle bg-bv-surface p-4 shadow-xs sm:p-5 ${
                  isOrphanLastCare ? "sm:col-span-2" : ""
                }`}
              >
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bv-tint-warning text-xs font-bold text-bv-warning">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-bv-primary sm:text-base">
                    {care.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed bv-muted-text sm:text-sm">
                    {care.detail}
                  </p>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* 4. FAQ REAL DO DESTINO */}
      <section aria-labelledby="faq-heading" className="space-y-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-bv-accent">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            Dúvidas Frequentes
          </span>
          <h2
            id="faq-heading"
            className="mt-1 text-xl font-bold text-bv-primary sm:text-2xl"
          >
            Perguntas comuns sobre quando ir para {city.name}
          </h2>
        </div>

        <div className="space-y-2.5">
          {city.faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border bv-border-subtle bg-bv-surface p-4 open:shadow-xs sm:p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-bv-primary sm:text-base">
                <span>{faq.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 bv-muted-text transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 text-sm leading-relaxed bv-muted-text">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
