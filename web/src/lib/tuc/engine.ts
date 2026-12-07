// Predefined "intelligence" of the Viajômetro discovery module: keyword intent parsing and weighted scoring.

import { MONTHS, PROFILES, VIBES, type Destination, type OriginId, type Profile, type Vibe } from "@/data/tuc/destinations";
import { allDestinations, originOf } from "@/lib/tuc/catalog";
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

export interface Criterion {
  key: "orcamento" | "epoca" | "clima" | "duracao" | "distancia" | "experiencia" | "perfil";
  label: string;
  score: number;
  weight: number;
  note: string;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const CLIMATE_RANGE = { calor: [23, 40], ameno: [17, 23], frio: [0, 17] } as const;

export function criteria(d: Destination, p: Prefs): Criterion[] {
  const cost = tripCost(d, p).total;
  const km = distanceKm(d, p.origin);
  const temp = d.temps[p.month];
  const rain = d.rain[p.month];
  const month = MONTHS[p.month];
  const list: Criterion[] = [];

  const over = cost - p.budget;
  list.push({
    key: "orcamento",
    label: "Orçamento",
    weight: 3,
    // Going over at all must hurt: a destination that fits should win a near tie.
    score: over <= 0 ? 100 : clamp(65 - (over / p.budget) * 200),
    note: over <= 0 ? `Cabe com ${brl(-over)} de folga` : `Passa ${brl(over)} do que você quer gastar`,
  });

  const best = d.bestMonths.includes(p.month);
  const near = d.bestMonths.some((m) => [1, 11].includes(Math.abs(m - p.month)));
  list.push({
    key: "epoca",
    label: "Época",
    weight: 2,
    score: clamp((best ? 100 : near ? 70 : 40) - (rain > 200 ? 20 : 0)),
    note: best
      ? `${month} é uma das melhores épocas`
      : rain > 200
        ? `${month} costuma ser bem chuvoso`
        : near
          ? `${month} fica na beirada da melhor época`
          : `${month} não é a época mais forte`,
  });

  if (p.climate === "qualquer") {
    list.push({ key: "clima", label: "Clima", weight: 0, score: 0, note: `Média de ${temp} °C; você não pediu um clima` });
  } else {
    const [min, max] = CLIMATE_RANGE[p.climate];
    const gap = temp < min ? min - temp : temp > max ? temp - max : 0;
    list.push({
      key: "clima",
      label: "Clima",
      weight: 2,
      score: clamp(100 - gap * 14),
      note: gap === 0 ? `Média de ${temp} °C, como você pediu` : `Média de ${temp} °C, fora do que você pediu`,
    });
  }

  const short = d.minDays - p.days;
  list.push({
    key: "duracao",
    label: "Duração",
    weight: 1,
    score: short <= 0 ? 100 : clamp(100 - short * 30),
    note: short <= 0 ? `${p.days} dias rendem bem aqui` : `Peça pelo menos ${d.minDays} dias`,
  });

  list.push({
    key: "distancia",
    label: "Distância",
    weight: p.nearby ? 3 : 0.5,
    score: clamp(100 - Math.max(0, km - 300) / 14),
    note: `${km.toLocaleString("pt-BR")} km de ${originOf(p.origin).name}`,
  });

  const sum = p.vibes.reduce((acc, v) => acc + (d.vibes[v] ?? 0), 0);
  const hits = p.vibes.filter((v) => (d.vibes[v] ?? 0) >= 2).map((v) => VIBES[v].toLowerCase());
  list.push({
    key: "experiencia",
    label: "Experiência",
    weight: p.vibes.length ? 4 : 0,
    score: p.vibes.length ? clamp((sum / (p.vibes.length * 3)) * 100) : 0,
    note: !p.vibes.length
      ? "Você não escolheu um tipo de experiência"
      : hits.length
        ? `Forte em ${hits.join(" e ")}`
        : "Não é o ponto forte daqui",
  });

  list.push({
    key: "perfil",
    label: "Perfil",
    weight: 1.5,
    score: clamp((d.fit[p.profile] / 3) * 100),
    note: `${["Pouco indicado", "Funciona bem", "Excelente"][d.fit[p.profile] - 1]} para ${PROFILES[p.profile].toLowerCase()}`,
  });

  return list;
}

export interface Match {
  destination: Destination;
  score: number;
  criteria: Criterion[];
  cost: number;
}

export function evaluate(d: Destination, p: Prefs): Match {
  const list = criteria(d, p);
  const weight = list.reduce((acc, c) => acc + c.weight, 0);
  let score = list.reduce((acc, c) => acc + c.score * c.weight, 0) / weight;
  if (p.novelty) score += d.hidden ? 4 : -6;
  return { destination: d, score: clamp(score), criteria: list, cost: tripCost(d, p).total };
}

export const rank = (p: Prefs): Match[] =>
  allDestinations().map((d) => evaluate(d, p)).sort((a, b) => b.score - a.score || a.cost - b.cost);

export interface Tip {
  text: string;
  action: string;
  patch?: Partial<Prefs>;
  destinationId?: string;
}

/** Unprompted help when a destination does not fit budget or period. */
export function alternatives(d: Destination, p: Prefs): Tip[] {
  const tips: Tip[] = [];
  const { total, transport } = tripCost(d, p);

  if (total > p.budget) {
    const days = Math.floor((p.budget - transport) / d.daily);
    if (days >= d.minDays) {
      tips.push({
        text: `Com ${days} dias em vez de ${p.days}, ${d.name} cabe nos seus ${brl(p.budget)}.`,
        action: `Ajustar para ${days} dias`,
        patch: { days },
      });
    }
    const cheaper = rank(p).find((m) => m.destination.id !== d.id && m.cost <= p.budget);
    if (cheaper) {
      tips.push({
        text: `${cheaper.destination.name} entrega algo parecido por cerca de ${brl(cheaper.cost)}.`,
        action: `Ver ${cheaper.destination.name}`,
        destinationId: cheaper.destination.id,
      });
    }
  }

  if (!d.bestMonths.includes(p.month)) {
    const month = [...d.bestMonths].sort((a, b) => monthGap(a, p.month) - monthGap(b, p.month))[0];
    tips.push({
      text: `Se a data for flexível, ${d.name} fica melhor em ${MONTHS[month]}.`,
      action: `Simular ${MONTHS[month]}`,
      patch: { month },
    });
  }

  return tips;
}

const monthGap = (a: number, b: number) => Math.min(Math.abs(a - b), 12 - Math.abs(a - b));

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

// Brazilian long weekends, enough for the prototype's horizon.
const HOLIDAYS: [string, string][] = [
  ["2026-12-25", "Natal"],
  ["2027-01-01", "Ano-Novo"],
  ["2027-02-09", "Carnaval"],
  ["2027-03-26", "Sexta-feira Santa"],
  ["2027-04-21", "Tiradentes"],
  ["2027-05-27", "Corpus Christi"],
  ["2027-09-07", "Independência"],
  ["2027-10-12", "Nossa Senhora Aparecida"],
  ["2027-11-02", "Finados"],
  ["2027-11-15", "Proclamação da República"],
  ["2027-12-25", "Natal"],
];

export function nextHoliday(today: Date) {
  const iso = today.toISOString().slice(0, 10);
  // Skip dates too close to organise a trip.
  const soon = new Date(today.getTime() + 14 * 86_400_000).toISOString().slice(0, 10);
  const [date, name] = HOLIDAYS.find(([d]) => d >= soon) ?? HOLIDAYS.find(([d]) => d >= iso) ?? HOLIDAYS[0];
  const when = new Date(`${date}T12:00:00`);
  return {
    name,
    month: when.getMonth(),
    label: when.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }),
  };
}
