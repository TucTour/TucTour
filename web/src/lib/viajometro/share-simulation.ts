import type {
  BudgetTier,
  ComfortProfile,
  CompanionProfile,
  MonthNumber,
  ViajometroCityModel,
} from "@/data/viajometro/types";
import { formatIsoToBr } from "./affiliate-links";
import { MONTH_NAMES_FULL } from "./city-adapter";

export interface SimulationShareParams {
  baseUrl: string;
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

export function buildSimulationShareUrl(params: SimulationShareParams): string {
  const cleanBase = params.baseUrl.replace(/\/$/, "");
  const query = new URLSearchParams();

  if (params.checkInIso && /^\d{4}-\d{2}-\d{2}$/.test(params.checkInIso)) {
    query.set("checkin", params.checkInIso);
    if (
      params.checkOutIso &&
      /^\d{4}-\d{2}-\d{2}$/.test(params.checkOutIso) &&
      params.checkOutIso > params.checkInIso
    ) {
      query.set("checkout", params.checkOutIso);
    }
  } else {
    query.set("month", String(params.month));
    query.set("year", String(params.year));
  }

  if (params.originCode && params.originCode.trim().length > 0) {
    query.set("from", params.originCode.trim().toUpperCase());
  }

  const travelers = Math.max(1, Math.min(8, Math.round(params.travelersCount || 2)));
  query.set("travelers", String(travelers));

  if (params.companion !== "todos") {
    query.set("companion", params.companion);
  }
  if (params.budget !== "todos") {
    query.set("budget", params.budget);
  }
  if (params.comfort && params.comfort !== "todos") {
    query.set("comfort", params.comfort);
  }

  return `${cleanBase}/viajometro/${params.city.slug}?${query.toString()}`;
}

export function buildSimulationWhatsAppShareUrl(
  params: SimulationShareParams
): string {
  const shareUrl = buildSimulationShareUrl(params);

  const dateText =
    params.checkInIso && params.checkOutIso
      ? `${formatIsoToBr(params.checkInIso)} a ${formatIsoToBr(params.checkOutIso)}`
      : params.checkInIso
        ? formatIsoToBr(params.checkInIso)
        : `${MONTH_NAMES_FULL[params.month]} de ${params.year}`;

  const daysCount = Math.max(1, (params.nightsCount || 6) + 1);
  const travelers = Math.max(1, Math.min(8, Math.round(params.travelersCount || 2)));
  const peopleLabel =
    travelers === 1 ? "1 pessoa" : `${travelers} pessoas`;
  const originText = params.originCode
    ? params.originCode === "CARRO"
      ? "indo de carro/ônibus"
      : `saindo de ${params.originCode}`
    : "com estimativa nacional";

  const message = [
    `Olha essa simulação que montei para ${params.city.name} (${params.city.state}) na TucTour | Viajômetro:`,
    `- Datas: ${dateText} (${daysCount} ${daysCount === 1 ? "dia" : "dias"})`,
    `- Nota da época: ${params.tripScore}/100 (${params.tierLabel})`,
    `- Estimativa: ~R$ ${params.estimatedTotalBRL.toLocaleString("pt-BR")} (${peopleLabel}, ${originText})`,
    "",
    `Abre aqui com tudo já preenchido:`,
    shareUrl,
  ].join("\n");

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
