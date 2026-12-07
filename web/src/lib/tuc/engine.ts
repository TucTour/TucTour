// The Viajômetro discovery module: keyword intent parsing, trip cost and the preferences. Scoring and ranking live on the server (POST /rankings).

import { MONTHS, PROFILES, VIBES, type Destination, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { originOf } from "@/lib/tuc/catalog";
import type { components } from "@/api/schema";

export type Climate = "qualquer" | "calor" | "ameno" | "frio";

export interface Prefs {
  origin: OriginId;
  /** Total per person, in BRL. */
  budget: number;
  month: number;
  days: number;
  profile: Profile;
  vibes: Vibe[];
  climate: Climate;
  nearby: boolean;
  novelty: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  origin: "sao",
  budget: 3000,
  month: 6,
  days: 4,
  profile: "casal",
  vibes: [],
  climate: "qualquer",
  nearby: false,
  novelty: false,
};

/** The month the traveller is in (0 = January), read when called so it is never a stale constant. */
export const currentMonth = () => new Date().getMonth();

export const brl = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

export function distanceKm(d: Destination, origin: OriginId): number {
  const o = originOf(origin);
  const rad = Math.PI / 180;
  const a =
    Math.sin(((d.lat - o.lat) * rad) / 2) ** 2 +
    Math.cos(o.lat * rad) * Math.cos(d.lat * rad) * Math.sin(((d.lng - o.lng) * rad) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(a)));
}

// ponytail: straight-line distance priced per km; swap for real fares if this leaves prototype.
export function tripCost(d: Destination, p: Pick<Prefs, "origin" | "days">) {
  const km = distanceKm(d, p.origin);
  const transport = km < 600 ? Math.round(km * 0.55) : Math.round(450 + km * 0.45);
  const stay = d.daily * p.days;
  return { transport, stay, total: transport + stay };
}

export type Known = "budget" | "vibes" | "profile" | "when";

type Preferences = components["schemas"]["Preferences"];
const FILTER_KEYS = ["categories", "when", "radius_km", "hours", "price", "children", "accessible"] as const;
type FilterKey = (typeof FILTER_KEYS)[number];
/** What the traveller asked of an outing; the same fields the API reads with the model. */
export type Filters = { [K in FilterKey]?: NonNullable<Preferences[K]> };
type PlaceCategory = NonNullable<Filters["categories"]>[number];

export interface Intent {
  patch: Partial<Prefs>;
  filters: Filters;
  known: Known[];
  /** TUC's reply, showing what it understood. */
  reply: string;
}

const strip = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

const PLACE_WORDS: [RegExp, PlaceCategory[]][] = [
  [/cachoeira/, ["waterfall"]],
  [/\bpraias?\b/, ["beach"]],
  [/trilha/, ["trail"]],
  [/\bparques?\b/, ["park"]],
  [/\bpracas?\b/, ["square"]],
  [/mirante/, ["viewpoint"]],
  [/\bmuseus?\b/, ["museum"]],
  [/histori|monumento|patrimonio/, ["heritage", "museum"]],
  [/restaurante|\bcomer\b|almocar|jantar/, ["restaurant"]],
  [/reserva (natural|ecologica)/, ["nature_reserve"]],
  [/ar livre/, ["waterfall", "beach", "trail", "park", "square", "viewpoint", "nature_reserve"]],
];

/** Outing filters from the words alone, for when there is no model. Only what was said. */
function readFilters(text: string): Filters {
  const filters: Filters = {};
  const categories = PLACE_WORDS.flatMap(([re, found]) => (re.test(text) ? found : []));
  if (categories.length) filters.categories = [...new Set(categories)];

  if (/\bhoje\b/.test(text)) filters.when = "today";
  else if (/fim de semana|\bfds\b|\bsabado\b|\bdomingo\b/.test(text)) filters.when = "weekend";

  const km = Number(text.match(/(\d+)\s*(?:km\b|quilometros?)/)?.[1]);
  if (km >= 1 && km <= 300) filters.radius_km = km;
  const hours = Number(text.match(/(\d+)\s*horas?\b/)?.[1]);
  if (hours >= 1 && hours <= 12) filters.hours = hours;

  if (/gratis|gratuit|de graca/.test(text)) filters.price = "free";
  else if (/barat|econom|em conta|gast\w* pouco/.test(text)) filters.price = "cheap";

  if (/crianc|\bfilh[oa]s?\b|\bbebe\b/.test(text)) filters.children = true;
  // "preço acessível" is about money, not about access.
  if (/cadeirante|cadeira de rodas|acessibilidade|(?<!preco )acessive|mobilidade reduzida/.test(text))
    filters.accessible = true;
  return filters;
}

export function interpret(input: string): Intent {
  const text = strip(input);
  const patch: Partial<Prefs> = {};
  const known = new Set<Known>();
  const heard: string[] = [];
  const vibes = new Set<Vibe>();
  const has = (re: RegExp) => re.test(text);

  if (has(/proxim|perto|pertinho/)) {
    patch.nearby = true;
    heard.push("quer ir para perto");
  }
  if (has(/pouco|barat|econom|em conta/)) {
    patch.budget = 1800;
    known.add("budget");
    heard.push("quer gastar pouco");
  }
  // "2027" is the year of the trip, not what the traveller wants to spend.
  const money =
    text.match(/(\d+(?:[.,]\d+)?)\s*mil\b/) ??
    text.match(/r\$\s*(\d[\d.]*)/) ??
    text.match(/\b(?!20[2-3]\d\b)(\d{1,2}\.\d{3}|\d{4,5})\b/);
  if (money) {
    const mil = money[0].includes("mil");
    patch.budget = Math.round(mil ? Number(money[1].replace(",", ".")) * 1000 : Number(money[1].replace(/\./g, "")));
    known.add("budget");
    heard.push(`tem cerca de ${brl(patch.budget)} por pessoa`);
  }
  if (has(/romant|namor|lua de mel|casal|a dois/)) {
    patch.profile = "casal";
    vibes.add("romance");
    known.add("profile").add("vibes");
    heard.push("é uma viagem a dois");
  }
  if (has(/famil|crianc|filh/)) {
    patch.profile = "familia";
    known.add("profile");
    heard.push("as crianças vão junto");
  }
  if (has(/amig|galera|turma/)) {
    patch.profile = "amigos";
    known.add("profile");
    heard.push("vai com amigos");
  }
  if (has(/sozinh|so eu/)) {
    patch.profile = "solo";
    known.add("profile");
    heard.push("vai por conta própria");
  }
  const words: [RegExp, Vibe][] = [
    [/descans|relax|sosseg|desligar/, "descanso"],
    [/praia|\bmar\b/, "praia"],
    [/frio|serra|inverno|lareira/, "serra"],
    [/natureza|cachoeira|trilha/, "natureza"],
    [/aventura(?!\?)|radical|mergulh/, "aventura"],
    [/cultur|histori|museu/, "cultura"],
    [/comer|gastronom|vinho|comida/, "gastronomia"],
  ];
  for (const [re, vibe] of words) {
    if (has(re)) {
      vibes.add(vibe);
      known.add("vibes");
      heard.push(`procura ${VIBES[vibe].toLowerCase()}`);
    }
  }
  if (has(/diferente|desconhec|fora do obvio|novo|nunca/)) {
    patch.novelty = true;
    heard.push("quer fugir do óbvio");
  }
  const month = MONTHS.findIndex((m) => text.includes(strip(m)));
  if (month >= 0) {
    patch.month = month;
    known.add("when");
    heard.push(`pensa em ${MONTHS[month]}`);
  }
  const days = text.match(/(\d+)\s*(?:dias|noites)/);
  if (days) {
    patch.days = Math.min(14, Math.max(2, Number(days[1])));
    known.add("when");
    heard.push(`são ${patch.days} dias`);
  } else if (has(/alguns dias/)) {
    patch.days = 5;
  }
  if (vibes.size) patch.vibes = [...vibes];

  return { patch, filters: readFilters(text), known: [...known], reply: reply(heard) };
}

type Stated = { [K in Exclude<keyof Prefs, "origin">]?: Prefs[K] | null } & {
  [K in FilterKey]?: Preferences[K];
};

/** Same kind of reply as `interpret`, for preferences the language model read from the sentence. */
export function intentFromPreferences(stated: Stated): Intent {
  const said = Object.entries(stated).filter(([, v]) => v != null && !(Array.isArray(v) && !v.length));
  const isFilter = (key: string) => (FILTER_KEYS as readonly string[]).includes(key);
  const patch = Object.fromEntries(said.filter(([key]) => !isFilter(key))) as Partial<Prefs>;
  const filters = Object.fromEntries(said.filter(([key]) => isFilter(key))) as Filters;
  const known = new Set<Known>();
  const heard: string[] = [];
  if (patch.nearby) heard.push("quer ir para perto");
  if (patch.budget) {
    known.add("budget");
    heard.push(`tem cerca de ${brl(patch.budget)} por pessoa`);
  }
  if (patch.profile) {
    known.add("profile");
    heard.push(`viaja no perfil ${PROFILES[patch.profile].toLowerCase()}`);
  }
  if (patch.vibes) {
    known.add("vibes");
    heard.push(`procura ${patch.vibes.map((v) => VIBES[v].toLowerCase()).join(" e ")}`);
  }
  if (patch.climate && patch.climate !== "qualquer") heard.push(`prefere clima ${patch.climate}`);
  if (patch.novelty) heard.push("quer fugir do óbvio");
  if (patch.month !== undefined) {
    known.add("when");
    heard.push(`pensa em ${MONTHS[patch.month]}`);
  }
  if (patch.days) {
    known.add("when");
    heard.push(`são ${patch.days} dias`);
  }
  return { patch, filters, known: [...known], reply: reply(heard) };
}

const reply = (heard: string[]) =>
  heard.length
    ? `Entendi: você ${heard.join(", ")}. Só preciso de mais um pouco.`
    : "Adoro uma folha em branco. Vou fazer algumas perguntas rápidas.";
