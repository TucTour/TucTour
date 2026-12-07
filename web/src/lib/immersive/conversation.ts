// Tuc's scripted conversation: pure functions, so context and replies are testable.

import { MONTHS, PROFILES, type Destination } from "@/data/tuc/destinations";
import { byId, originOf } from "@/lib/tuc/catalog";
import { worldById, WORLDS, type Interest, type Scene } from "@/data/immersive/worlds";
import { brl, DEFAULT_PREFS, distanceKm, interpret, tripCost, type Prefs } from "@/lib/tuc/engine";

export interface Chip {
  label: string;
  /** What gets said when tapped. Defaults to the label. */
  say?: string;
  /** Opens the exploration instead of talking. */
  open?: { id: string; scene?: string };
}

export type Block =
  | { kind: "reveal"; id: string; reasons: string[] }
  | { kind: "choices"; items: { id: string; note: string }[] }
  | { kind: "photos"; id: string; scenes: string[] }
  | { kind: "compare"; ids: [string, string] }
  | { kind: "months"; id: string };

export interface Message {
  from: "tuc" | "you";
  text: string;
  block?: Block;
}

export interface Talk {
  prefs: Prefs;
  interests: Interest[];
  /** Destination being talked about. */
  current: string | null;
  seen: string[];
  messages: Message[];
  chips: Chip[];
  mood: "greet" | "ask" | "reveal" | "think";
}

const strip = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

const INTERESTS: [RegExp, Interest][] = [
  [/cristalin|flutua|mergulh|peixe|nascente|agua/, "agua"],
  [/cachoeira|queda|catarata/, "cachoeira"],
  [/trilha|caminhad|aventura/, "trilha"],
  [/praia|\bmar\b|surf/, "praia"],
  [/frio|serra|inverno|lareira|aconcheg|neve/, "frio"],
  [/comer|comida|gastronom|restaurante|vinho|fondue/, "comida"],
  [/histori|cultura|museu/, "cultura"],
  [/bicho|animais|\baves?\b|arara|tucano/, "bichos"],
];

const WANTS: Record<Interest, string> = {
  agua: "águas cristalinas",
  cachoeira: "cachoeiras",
  trilha: "trilhas",
  praia: "praia",
  frio: "friozinho",
  comida: "boa mesa",
  cultura: "história e cultura",
  bichos: "bichos de perto",
};

export const destination = (id: string) => byId(id)!;
export const cost = (id: string, prefs: Prefs) => tripCost(destination(id), prefs).total;
const name = (id: string) => destination(id).name;

/** How strongly a destination delivers an interest: number of scenes, plus its signature. */
const SIGNATURE: Partial<Record<Interest, string>> = {
  agua: "bonito",
  cachoeira: "foz",
  trilha: "veadeiros",
  praia: "florianopolis",
  frio: "gramado",
  bichos: "foz",
};

function strength(id: string, interests: Interest[]) {
  const scenes = worldById(id)!.scenes;
  return interests.reduce(
    (sum, i) => sum + scenes.filter((s) => s.interests.includes(i)).length + (SIGNATURE[i] === id ? 10 : 0),
    0,
  );
}

/** Interests first; budget, season and profile break ties. */
export function suggest(prefs: Prefs, interests: Interest[], exclude: string[] = []): Destination[] {
  const value = (id: string) => {
    const d = destination(id);
    return (
      strength(id, interests) * 10 +
      (cost(id, prefs) <= prefs.budget ? 6 : 0) +
      (d.bestMonths.includes(prefs.month) ? 4 : 0) +
      d.fit[prefs.profile] -
      (prefs.nearby ? distanceKm(d, prefs.origin) / 100 : 0)
    );
  };
  return WORLDS.map((w) => w.id)
    .filter((id) => !exclude.includes(id))
    .sort((a, b) => value(b) - value(a))
    .map(destination);
}

/** Plain-language grounds for a recommendation, only from data the prototype has. */
export function reasons(id: string, prefs: Prefs, interests: Interest[]): string[] {
  const d = destination(id);
  const world = worldById(id)!;
  const list: string[] = [];
  const hit = interests.find((i) => world.scenes.some((s) => s.interests.includes(i)));
  if (hit) {
    const scene = world.scenes.find((s) => s.interests.includes(hit))!;
    list.push(`Para ${WANTS[hit]}: ${scene.title.toLowerCase()}.`);
  }
  const month = MONTHS[prefs.month];
  list.push(
    d.bestMonths.includes(prefs.month)
      ? `Em ${month} está numa das melhores épocas, com média de ${d.temps[prefs.month]} °C.`
      : `Em ${month} não é a melhor época: média de ${d.temps[prefs.month]} °C e ${d.rain[prefs.month]} mm de chuva.`,
  );
  const total = cost(id, prefs);
  list.push(
    total <= prefs.budget
      ? `Estimo ${brl(total)} por pessoa em ${prefs.days} dias, dentro dos seus ${brl(prefs.budget)}.`
      : `Estimo ${brl(total)} por pessoa em ${prefs.days} dias: ${brl(total - prefs.budget)} acima do que você quer gastar.`,
  );
  return list;
}

const enter = (id: string, scene?: string, label = `Entrar em ${name(id)}`): Chip => ({ label, open: { id, scene } });

const assumption = (p: Prefs) =>
  `Estou supondo ${p.days} dias em ${MONTHS[p.month]}, saindo de ${originOf(p.origin).name}, com ${brl(p.budget)}. É só me corrigir.`;

const about = (id: string): Chip[] => [
  enter(id),
  { label: "Parece caro. Tem alternativa?" },
  { label: "O que tem para fazer?" },
  { label: "Quando é melhor ir?" },
  { label: "Onde comer?" },
  { label: "Quero ver outro lugar" },
];

const START: Chip[] = [
  { label: "Quero um passeio na natureza" },
  { label: "Praia e mar" },
  { label: "Frio e aconchego" },
  { label: "Viajar gastando pouco" },
  { label: "Me surpreenda" },
];

export const initialTalk = (): Talk => ({
  prefs: DEFAULT_PREFS,
  interests: [],
  current: null,
  seen: [],
  messages: [{ from: "tuc", text: "Oi! Que tal descobrirmos um lugar incrível para você conhecer?" }],
  chips: START,
  mood: "greet",
});

type Answer = Pick<Talk, "messages" | "chips" | "mood"> & Partial<Pick<Talk, "current" | "seen">>;

const tuc = (text: string, block?: Block): Message => ({ from: "tuc", text, block });

function reveal(talk: Talk, id: string, opening: string): Answer {
  return {
    messages: [
      tuc(opening, { kind: "reveal", id, reasons: reasons(id, talk.prefs, talk.interests) }),
      ...(talk.seen.length === 0 ? [tuc(assumption(talk.prefs))] : []),
    ],
    chips: about(id),
    mood: "reveal",
    current: id,
    seen: talk.seen.includes(id) ? talk.seen : [...talk.seen, id],
  };
}

function cheaper(talk: Talk, id: string): Answer {
  const mine = cost(id, talk.prefs);
  const options = suggest(talk.prefs, talk.interests, [id])
    .filter((d) => cost(d.id, talk.prefs) < mine)
    .slice(0, 2);
  if (!options.length) {
    const days = Math.max(2, talk.prefs.days - 1);
    const shorter = tripCost(destination(id), { origin: talk.prefs.origin, days }).total;
    return {
      messages: [tuc(`Sendo sincero: ${name(id)} já é o mais em conta que eu conheço aqui. Com ${days} dias, cairia para cerca de ${brl(shorter)}.`)],
      chips: [{ label: `Simular ${days} dias`, say: `${days} dias` }, enter(id)],
      mood: "ask",
    };
  }
  return {
    messages: [
      tuc(
        `Entendo. ${name(id)} sai por cerca de ${brl(mine)}${talk.interests.length ? `, e continuo lembrando que você quer ${talk.interests.map((i) => WANTS[i]).join(" e ")}` : ""}. Olha estes:`,
        {
          kind: "choices",
          items: options.map((d) => {
            const match = talk.interests.find((i) => worldById(d.id)!.scenes.some((s) => s.interests.includes(i)));
            return {
              id: d.id,
              note: `Cerca de ${brl(mine - cost(d.id, talk.prefs))} a menos. ${
                match ? `Tem ${WANTS[match]}.` : talk.interests.length ? `Aviso: não é forte em ${WANTS[talk.interests[0]]}.` : d.tagline + "."
              }`,
            };
          }),
        },
      ),
    ],
    chips: [
      { label: `Comparar com ${name(options[0].id)}`, say: `Comparar ${name(id)} com ${name(options[0].id)}` },
      enter(id, undefined, `Voltar para ${name(id)}`),
    ],
    mood: "ask",
  };
}

/** "Bonito" is also an everyday adjective: it only names the town after these words, alone or in a comparison. */
const BONITO = /^\W*bonito\W*$|\b(em|pra|para|a|ate|ver|conhecer|sobre) bonito\b|compar.*\bbonito\b/;

const named = (text: string) =>
  WORLDS.map((w) => w.id).filter((id) =>
    id === "bonito" ? BONITO.test(text) : new RegExp(`\\b(${strip(name(id)).split(" ")[0]}|${id})\\b`).test(text),
  );

function answer(talk: Talk, raw: string, extra: { interests: Interest[]; changed: boolean; onlyDays: boolean }): Answer {
  const text = strip(raw);
  const has = (re: RegExp) => re.test(text);
  const id = talk.current;
  const mentioned = named(text);

  if (has(/compar/)) {
    const first = mentioned[0] ?? id ?? talk.seen[0];
    const second = mentioned[1] ?? suggest(talk.prefs, talk.interests, first ? [first] : [])[0].id;
    if (first && first !== second) {
      const gap = cost(first, talk.prefs) - cost(second, talk.prefs);
      return {
        messages: [
          tuc(
            `Lado a lado fica fácil. ${gap === 0 ? "Custam quase o mesmo." : `${name(gap > 0 ? second : first)} sai ${brl(Math.abs(gap))} mais em conta.`}`,
            { kind: "compare", ids: [first, second] },
          ),
        ],
        chips: [enter(first), enter(second)],
        mood: "ask",
      };
    }
  }

  if (mentioned.length) {
    return reveal(talk, mentioned[0], `${name(mentioned[0])}! Boa escolha de curiosidade. Dá uma olhada:`);
  }

  // "3 dias" about the place at hand is a simulation, not a request for another place.
  if (id && extra.onlyDays && !extra.interests.length) {
    return {
      messages: [tuc(`Com ${talk.prefs.days} dias, estimo ${brl(cost(id, talk.prefs))} por pessoa em ${name(id)}. É estimativa, não cotação.`)],
      chips: about(id),
      mood: "ask",
    };
  }

  if (id) {
    const world = worldById(id)!;
    if (has(/caro|barat|alternativa|em conta|economi/)) return cheaper(talk, id);
    if (has(/quanto|preco|custa|valor/)) {
      const c = tripCost(destination(id), talk.prefs);
      return {
        messages: [tuc(`Para ${name(id)}, estimo ${brl(c.total)} por pessoa: ${brl(c.transport)} de transporte e ${brl(c.stay)} de estadia por ${talk.prefs.days} dias. São valores estimados, não cotação.`)],
        chips: about(id),
        mood: "ask",
      };
    }
    if (has(/quando|clima|epoca|chuva|chove|tempo/)) {
      return {
        messages: [tuc(`Em ${name(id)} os meses destacados são os que eu escolheria. São médias, não previsão do tempo.`, { kind: "months", id })],
        chips: about(id),
        mood: "ask",
      };
    }
    if (has(/comer|comida|restaurante|gastronom/)) {
      const food = world.scenes.find((s) => s.id === "mesa")!;
      return {
        messages: [tuc(food.tuc, { kind: "photos", id, scenes: [food.id] })],
        chips: [enter(id, "mesa", "Ver isso de perto"), ...about(id).slice(1)],
        mood: "reveal",
      };
    }
    if (has(/fazer|passeio|atrac|experiencia|conhecer ali/) && !extra.interests.length) {
      return {
        messages: [tuc(`Em ${name(id)} eu não perderia estes. Toque numa foto para ir até lá.`, { kind: "photos", id, scenes: world.scenes.map((s) => s.id) })],
        chips: about(id),
        mood: "reveal",
      };
    }
    if (has(/reserv|vaga|disponi|hotel|hosped|voo|passagem/)) {
      return {
        messages: [tuc("Essa eu não invento: não tenho vaga, voo nem preço em tempo real. Posso mostrar a estimativa e a melhor época.")],
        chips: [{ label: "Quanto custa?" }, { label: "Quando é melhor ir?" }, enter(id)],
        mood: "ask",
      };
    }
    if (has(/longe|distancia|chegar/)) {
      return {
        messages: [tuc(`${name(id)} fica a cerca de ${distanceKm(destination(id), talk.prefs.origin).toLocaleString("pt-BR")} km de ${originOf(talk.prefs.origin).name}, em linha reta. Rotas e voos eu não tenho aqui.`)],
        chips: about(id),
        mood: "ask",
      };
    }
    if (has(/voltar|continuar explorando/)) {
      return { messages: [tuc("Bora! Deixei você exatamente onde parou.")], chips: [enter(id)], mood: "reveal" };
    }
  }

  if (has(/outro|surpre|diferente|nao sei/)) {
    const next = suggest(talk.prefs, talk.interests, talk.seen)[0] ?? suggest(talk.prefs, talk.interests, id ? [id] : [])[0];
    return reveal(talk, next.id, "Então segura essa:");
  }

  if (extra.interests.length) {
    const best = suggest(talk.prefs, extra.interests)[0];
    return reveal(talk, best.id, `${extra.interests.map((i) => WANTS[i]).join(" e ").replace(/^./, (c) => c.toUpperCase())}! Então tenho um lugar para te mostrar…`);
  }

  if (has(/natureza/)) {
    return {
      messages: [tuc("Adorei! Você prefere cachoeiras, trilhas ou águas cristalinas?")],
      chips: [{ label: "Cachoeiras" }, { label: "Trilhas" }, { label: "Águas cristalinas" }],
      mood: "ask",
    };
  }

  if (extra.changed) {
    const best = suggest(talk.prefs, talk.interests)[0];
    if (id && best.id === id) {
      return {
        messages: [tuc(`Anotado. ${name(id)} continua sendo minha aposta:`, { kind: "reveal", id, reasons: reasons(id, talk.prefs, talk.interests) })],
        chips: about(id),
        mood: "reveal",
      };
    }
    return reveal(talk, best.id, "Anotado. Com isso, eu iria para cá:");
  }

  return {
    messages: [tuc("Essa eu ainda não sei responder. Mas posso falar de lugar, preço, época e comida.")],
    chips: id ? about(id) : START,
    mood: "ask",
  };
}

/** One turn: remember what was said, then reply. Nothing the traveller said earlier is lost. */
export function say(talk: Talk, text: string): Talk {
  const clean = strip(text);
  const heard = interpret(text);
  // Chip-like phrases about the current place must not rewrite the traveller's preferences.
  const question = /\?$/.test(text.trim());
  const patch: Partial<Prefs> = question ? {} : { ...heard.patch };
  delete patch.vibes;
  const found = question ? [] : INTERESTS.filter(([re]) => re.test(clean)).map(([, i]) => i);
  const prefs = { ...talk.prefs, ...patch };
  const interests = found.length ? found : talk.interests;
  const base: Talk = { ...talk, prefs, interests };
  const changed = Object.keys(patch).length > 0;
  const onlyDays = changed && Object.keys(patch).join() === "days";
  const reply = answer(base, text, { interests: found, changed, onlyDays });
  const note = patch.profile ? [tuc(`Combinado: ${PROFILES[patch.profile].toLowerCase()}.`)] : [];
  return {
    ...base,
    current: reply.current ?? base.current,
    seen: reply.seen ?? base.seen,
    chips: reply.chips,
    mood: reply.mood,
    messages: [...talk.messages, { from: "you", text }, ...note, ...reply.messages],
  };
}

/** The traveller tapped "ask about this" while exploring. */
export function askAbout(talk: Talk, id: string, scene: Scene | null): Talk {
  const world = worldById(id)!;
  const text = scene
    ? `Gostou de "${scene.title}"? ${scene.price ? `Estimo ${scene.price}` : "Não tenho preço para isso"}${scene.duration ? `, ${scene.duration}` : ""}. O que você quer saber?`
    : `Estamos em ${name(id)}. ${world.arrival.line} O que você quer saber?`;
  return {
    ...talk,
    current: id,
    seen: talk.seen.includes(id) ? talk.seen : [...talk.seen, id],
    chips: [enter(id, scene?.id, "Voltar de onde parei"), ...about(id).slice(1)],
    mood: "ask",
    messages: [...talk.messages, tuc(text, scene ? { kind: "photos", id, scenes: [scene.id] } : undefined)],
  };
}
