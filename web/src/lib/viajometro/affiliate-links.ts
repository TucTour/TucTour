import {
  NO_FLIGHT_ORIGIN_CODE,
  getDestinationAirport,
  getOriginAirportByCode,
} from "@/data/viajometro/airports-and-routes";
import type { MonthNumber, ViajometroCityModel } from "@/data/viajometro/types";
import { MONTH_NAMES_FULL } from "./city-adapter";

/**
 * Variáveis de ambiente suportadas (configure no deploy ou no arquivo de ambiente local):
 * - NEXT_PUBLIC_BOOKING_AID
 * - NEXT_PUBLIC_TOURS_PARTNER (ex: "civitatis" | "getyourguide")
 * - NEXT_PUBLIC_TOURS_AFFILIATE_ID
 * - NEXT_PUBLIC_RENTCARS_AFFILIATE_ID
 * - NEXT_PUBLIC_INSURANCE_AFFILIATE_URL
 * - NEXT_PUBLIC_DECOLAR_AFFILIATE_URL (wrapper opcional para deep-link de pacotes/voos)
 * - NEXT_PUBLIC_FLIGHTS_AFFILIATE_PARTNER (ex: "decolar" | "skyscanner" | "google")
 * - NEXT_PUBLIC_FLIGHTS_AFFILIATE_URL (wrapper opcional para link de voos)
 * - NEXT_PUBLIC_WHATSAPP_NUMBER (somente dígitos com DDI, ex: 5511999999999)
 * - NEXT_PUBLIC_LIVE_GUIDES_CITIES (opcional: slugs separados por vírgula ou "*" para ativar testes com guias locais Cadastur)
 */

/** Sem conta de afiliado o parâmetro é omitido: o link vira uma busca normal, sem ID inventado. */
function setAffiliateId(params: URLSearchParams, key: string, id: string) {
  if (id) params.set(key, id);
}

export interface DateSelectionContext {
  checkInIso?: string | null;
  checkOutIso?: string | null;
  month?: MonthNumber;
  year?: number;
  adults?: number;
}

const AFFILIATE_ENV = {
  bookingAid: process.env.NEXT_PUBLIC_BOOKING_AID ?? "",
  toursPartner: process.env.NEXT_PUBLIC_TOURS_PARTNER ?? "civitatis",
  toursAffiliateId: process.env.NEXT_PUBLIC_TOURS_AFFILIATE_ID ?? "",
  rentcarsAffiliateId: process.env.NEXT_PUBLIC_RENTCARS_AFFILIATE_ID ?? "",
  insuranceBaseUrl:
    process.env.NEXT_PUBLIC_INSURANCE_AFFILIATE_URL ??
    "https://www.segurospromo.com.br/",
  decolarWrapperUrl: process.env.NEXT_PUBLIC_DECOLAR_AFFILIATE_URL ?? "",
  flightsPartner: process.env.NEXT_PUBLIC_FLIGHTS_AFFILIATE_PARTNER ?? "decolar",
  flightsWrapperUrl: process.env.NEXT_PUBLIC_FLIGHTS_AFFILIATE_URL ?? "",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5583999999999",
  liveGuidesCitiesRaw: process.env.NEXT_PUBLIC_LIVE_GUIDES_CITIES ?? "",
};

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function resolveSuggestedDateWindow(
  dates?: DateSelectionContext,
  defaultNights = 3
): { checkIn: string; checkOut: string; isExact: boolean } {
  if (dates?.checkInIso && /^\d{4}-\d{2}-\d{2}$/.test(dates.checkInIso)) {
    const checkOut =
      dates.checkOutIso &&
      /^\d{4}-\d{2}-\d{2}$/.test(dates.checkOutIso) &&
      dates.checkOutIso > dates.checkInIso
        ? dates.checkOutIso
        : addDaysIso(dates.checkInIso, defaultNights);
    return { checkIn: dates.checkInIso, checkOut, isExact: true };
  }

  const year = dates?.year && dates.year >= 2026 ? dates.year : 2027;
  const month = dates?.month && dates.month >= 1 && dates.month <= 12 ? dates.month : 7;
  const mm = String(month).padStart(2, "0");
  const checkIn = `${year}-${mm}-10`;
  const checkOut = addDaysIso(checkIn, defaultNights);
  return { checkIn, checkOut, isExact: false };
}

function wrapAffiliateDeepLink(targetUrl: string, wrapperPrefix: string): string {
  const cleanWrapper = wrapperPrefix.trim();
  if (!cleanWrapper) return targetUrl;
  const sep = cleanWrapper.includes("?") ? "&" : "?";
  return `${cleanWrapper}${sep}ued=${encodeURIComponent(targetUrl)}`;
}

export function buildDecolarPackageUrl(params: {
  originCode?: string | null;
  destinationSlug: string;
  dates?: DateSelectionContext;
  adults?: number;
}): string | null {
  if (params.originCode === NO_FLIGHT_ORIGIN_CODE) return null;

  const dest = getDestinationAirport(params.destinationSlug);
  const originOpt = getOriginAirportByCode(params.originCode);
  const originCode = originOpt?.code ?? "SAO";

  if (
    originOpt &&
    (originOpt.code === dest.iata || originOpt.code === dest.decolarCode)
  ) {
    return null;
  }

  const { checkIn, checkOut } = resolveSuggestedDateWindow(params.dates, 3);
  const adults = Math.max(1, Math.min(8, params.adults ?? params.dates?.adults ?? 2));

  const targetUrl = `https://www.decolar.com/shop/packages/results/${originCode}/${dest.decolarCode}/${checkIn}/${checkOut}/${adults}?utm_source=tuctour&utm_medium=viajometro&utm_campaign=pacote-pronto`;
  return wrapAffiliateDeepLink(targetUrl, AFFILIATE_ENV.decolarWrapperUrl);
}

export function buildFlightsAffiliateUrl(params: {
  originCode?: string | null;
  destinationSlug: string;
  dates?: DateSelectionContext;
  adults?: number;
}): string | null {
  if (params.originCode === NO_FLIGHT_ORIGIN_CODE) return null;

  const dest = getDestinationAirport(params.destinationSlug);
  const originOpt = getOriginAirportByCode(params.originCode);
  const originCode = originOpt?.code ?? "SAO";

  if (
    originOpt &&
    (originOpt.code === dest.iata || originOpt.code === dest.decolarCode)
  ) {
    return null;
  }

  const { checkIn, checkOut } = resolveSuggestedDateWindow(params.dates, 3);
  const adults = Math.max(1, Math.min(8, params.adults ?? params.dates?.adults ?? 2));
  const partner = AFFILIATE_ENV.flightsPartner.toLowerCase();

  let targetUrl = "";
  if (partner === "skyscanner") {
    const compactIn = checkIn.replace(/-/g, "").slice(2);
    const compactOut = checkOut.replace(/-/g, "").slice(2);
    targetUrl = `https://www.skyscanner.com.br/transporte/passagens-aereas/${originCode.toLowerCase()}/${dest.iata.toLowerCase()}/${compactIn}/${compactOut}/?adults=${adults}`;
  } else if (partner === "google") {
    targetUrl = `https://www.google.com/travel/flights?hl=pt-BR&q=${encodeURIComponent(
      `Voos de ${originCode} para ${dest.iata} em ${checkIn} ate ${checkOut}`
    )}`;
  } else {
    targetUrl = `https://www.decolar.com/shop/flights/results/roundtrip/${originCode}/${dest.decolarCode}/${checkIn}/${checkOut}/${adults}/0/0?utm_source=tuctour&utm_medium=viajometro&utm_campaign=voos`;
  }

  return wrapAffiliateDeepLink(
    targetUrl,
    AFFILIATE_ENV.flightsWrapperUrl || AFFILIATE_ENV.decolarWrapperUrl
  );
}

export function buildBookingAffiliateUrl(
  query: string,
  dates?: DateSelectionContext
): string {
  const params = new URLSearchParams({
    ss: query,
    lang: "pt-br",
    utm_source: "tuctour",
    utm_medium: "viajometro",
    utm_campaign: "hospedagem",
  });
  setAffiliateId(params, "aid", AFFILIATE_ENV.bookingAid);

  if (dates?.checkInIso || dates?.month) {
    const resolved = resolveSuggestedDateWindow(dates, 3);
    params.set("checkin", resolved.checkIn);
    params.set("checkout", resolved.checkOut);
  }
  const adults = Math.max(1, Math.min(8, dates?.adults ?? 2));
  const roomsCount = adults <= 3 ? 1 : adults <= 6 ? 2 : 3;
  params.set("group_adults", String(adults));
  params.set("no_rooms", String(roomsCount));

  return `https://www.booking.com/searchresults.pt-br.html?${params.toString()}`;
}

export function buildToursAffiliateUrl(query: string): string {
  const encodedQuery = encodeURIComponent(query);

  if (AFFILIATE_ENV.toursPartner.toLowerCase() === "getyourguide") {
    const params = new URLSearchParams({
      q: query,
      utm_source: "tuctour",
      utm_medium: "viajometro",
    });
    setAffiliateId(params, "partner_id", AFFILIATE_ENV.toursAffiliateId);
    return `https://www.getyourguide.com/s/?${params.toString()}`;
  }

  const params = new URLSearchParams({
    q: query,
    utm_source: "tuctour",
    utm_medium: "viajometro",
  });
  setAffiliateId(params, "aid", AFFILIATE_ENV.toursAffiliateId);
  return `https://www.civitatis.com/br/buscar/?${params.toString()}&destino=${encodedQuery}`;
}

export function isLiveGuidesEnabledForCity(city: ViajometroCityModel): boolean {
  if (city.monetizationMode === "MARKETPLACE_LIVE") return true;
  const raw = AFFILIATE_ENV.liveGuidesCitiesRaw.trim();
  if (!raw) return false;
  if (raw === "*") return true;
  const enabledSlugs = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return enabledSlugs.includes(city.slug.toLowerCase());
}

export function buildLocalGuidesPlannerUrl(
  city: ViajometroCityModel,
  dates?: DateSelectionContext,
  topicHint?: string
): string {
  const params = new URLSearchParams({
    cidade: city.plannerSlug,
  });
  if (dates?.checkInIso || dates?.month) {
    const resolved = resolveSuggestedDateWindow(dates, 3);
    params.set("checkin", resolved.checkIn);
    params.set("checkout", resolved.checkOut);
  }
  if (dates?.adults && dates.adults >= 1) {
    params.set("adultos", String(Math.max(1, Math.min(8, dates.adults))));
  }
  if (topicHint && topicHint.trim().length > 0) {
    params.set("vibe", topicHint.trim().slice(0, 60));
  }
  return `/planejador-inteligente?${params.toString()}`;
}

export interface ResolvedToursCta {
  mode: "local_guides" | "affiliate";
  primaryUrl: string;
  primaryIsExternal: boolean;
  primaryLabel: string;
  secondaryGuidesUrl: string;
}

export function resolveToursCta(
  city: ViajometroCityModel,
  query: string,
  dates?: DateSelectionContext
): ResolvedToursCta {
  const secondaryGuidesUrl = buildLocalGuidesPlannerUrl(city, dates, query);
  if (isLiveGuidesEnabledForCity(city)) {
    return {
      mode: "local_guides",
      primaryUrl: secondaryGuidesUrl,
      primaryIsExternal: false,
      primaryLabel: "Montar passeio com guia credenciado",
      secondaryGuidesUrl,
    };
  }
  return {
    mode: "affiliate",
    primaryUrl: buildToursAffiliateUrl(query),
    primaryIsExternal: true,
    primaryLabel: "Pesquisar passeios disponíveis",
    secondaryGuidesUrl,
  };
}

export function buildCarRentalAffiliateUrl(
  pickupLabel: string,
  dates?: DateSelectionContext
): string {
  const params = new URLSearchParams({
    search: pickupLabel,
    utm_source: "tuctour",
    utm_medium: "viajometro",
    utm_campaign: "carro",
  });
  setAffiliateId(params, "aff", AFFILIATE_ENV.rentcarsAffiliateId);

  if (dates?.checkInIso || dates?.month) {
    const resolved = resolveSuggestedDateWindow(dates, 3);
    params.set("pickup_date", resolved.checkIn);
    params.set("dropoff_date", resolved.checkOut);
    params.set("pickup_time", "10:00");
    params.set("dropoff_time", "10:00");
  }

  return `https://www.rentcars.com/pt-br/?${params.toString()}`;
}

export function buildTravelInsuranceAffiliateUrl(
  cityName: string,
  dates?: DateSelectionContext
): string {
  const base = AFFILIATE_ENV.insuranceBaseUrl;
  const separator = base.includes("?") ? "&" : "?";
  const params = new URLSearchParams({
    utm_source: "tuctour",
    utm_medium: "viajometro",
    utm_campaign: "seguro-viagem",
    destino: cityName,
  });

  if (dates?.checkInIso || dates?.month) {
    const resolved = resolveSuggestedDateWindow(dates, 3);
    params.set("data_ida", resolved.checkIn);
    params.set("data_volta", resolved.checkOut);
  }
  if (dates?.adults && dates.adults >= 1) {
    params.set("passageiros", String(Math.max(1, Math.min(8, dates.adults))));
  }

  return `${base}${separator}${params.toString()}`;
}

export function buildWhatsAppChecklistUrl(
  city: ViajometroCityModel,
  context: DateSelectionContext & { travelerName?: string }
): string {
  const cleanDigits = AFFILIATE_ENV.whatsappNumber.replace(/\D/g, "");
  const monthLabel = context.month
    ? `${MONTH_NAMES_FULL[context.month]}${context.year ? ` de ${context.year}` : ""}`
    : "minha próxima viagem";

  const dateSnippet =
    context.checkInIso && context.checkOutIso
      ? ` (de ${formatIsoToBr(context.checkInIso)} até ${formatIsoToBr(context.checkOutIso)})`
      : "";

  const greeting = context.travelerName?.trim()
    ? `Olá! Sou ${context.travelerName.trim()}.`
    : "Olá!";

  const text = `${greeting} Vim pelo Viajômetro da TucTour! Quero receber grátis o ${city.affiliate.whatsappChecklistHint} para ${city.name} (${city.state}) em ${monthLabel}${dateSnippet}.`;

  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(text)}`;
}

export function formatIsoToBr(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}
