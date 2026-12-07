import type { Destination } from "@/data/tuc/destinations";

/** The kinds of scenery behind Tuc. They describe a kind of place, never a city, so any new destination fits one. */
export type SceneKind = "mata" | "praia" | "serra" | "agua" | "cerrado" | "colonial" | "dunas" | "pantanal";

const WORDS: Record<Exclude<SceneKind, "mata">, RegExp> = {
  praia: /praia|\bmar\b|ondas|coqueiro|piscinas naturais|\bilha\b|litoral/g,
  serra: /serra|neblina|pinheiro|araucária|frio|lareira|geada/g,
  agua: /cachoeira|\brios?\b|cataratas|flutua|nascente|\bágua\b|mergulho|gruta/g,
  cerrado: /cerrado|chapada|cânion|canion|savana|buriti|sertão/g,
  colonial: /colonial|barroco|igreja|centro histórico|casar[ãa]o|história/g,
  dunas: /duna|lençóis|deserto|areal/g,
  pantanal: /pantanal|alagado|jacaré|lagoa|manguezal/g,
};

const count = (text: string, re: RegExp) => text.match(re)?.length ?? 0;

/**
 * Picks the scenery from what the destination data says: its vibes first, then the words of its own story,
 * culture and attractions. A destination with no clear signal gets the forest, the neutral home of the mascot.
 */
export function sceneKindOf(d: Destination): SceneKind {
  const text = [d.tagline, d.story, d.culture, ...d.attractions.map((a) => `${a.name} ${a.text}`), ...d.food.map((f) => `${f.name} ${f.text}`)].join(" ").toLowerCase();
  const v = d.vibes;
  const score: Record<Exclude<SceneKind, "mata">, number> = {
    praia: (v.praia ?? 0) * 3 + count(text, WORDS.praia),
    serra: (v.serra ?? 0) * 3 + count(text, WORDS.serra),
    colonial: (v.cultura ?? 0) * 2 + count(text, WORDS.colonial),
    agua: count(text, WORDS.agua) + (v.aventura ?? 0),
    cerrado: count(text, WORDS.cerrado) * 8,
    dunas: count(text, WORDS.dunas) * 8,
    pantanal: count(text, WORDS.pantanal) * 8,
  };
  const [kind, best] = (Object.entries(score) as [Exclude<SceneKind, "mata">, number][]).sort((a, b) => b[1] - a[1])[0];
  return best >= 3 ? kind : "mata";
}
