// The conversation with Tuc as the screen keeps it. The replies come from the API (POST /conversations/replies).

import type { components } from "@/api/schema";
import { DEFAULT_PREFS, type Prefs } from "@/lib/tuc/engine";

type Reply = components["schemas"]["ReplyOut"];
export type Block = NonNullable<components["schemas"]["Message"]["block"]>;
type Chip = components["schemas"]["Chip"];

export interface Message {
  from: "tuc" | "you";
  text: string;
  block?: Block | null;
}

export interface Talk {
  prefs: Prefs;
  interests: Reply["context"]["interests"];
  /** Destination being talked about. */
  current: string | null;
  seen: string[];
  messages: Message[];
  chips: Chip[];
  mood: Reply["mood"];
}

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

/** What the API needs to remember; the history stays here. */
export const contextOf = ({ prefs, interests, current, seen }: Talk) => ({ prefs, interests, current, seen });

/** The traveller's line appears at once, while the answer is on its way. */
export const said = (talk: Talk, text: string): Talk => ({ ...talk, mood: "think", messages: [...talk.messages, { from: "you", text }] });

export const replied = (talk: Talk, { context, messages, chips, mood }: Reply): Talk => ({
  prefs: context.prefs as Prefs,
  interests: context.interests,
  current: context.current ?? null,
  seen: context.seen ?? [],
  messages: [...talk.messages, ...messages.map((m): Message => ({ from: "tuc", ...m }))],
  chips,
  mood,
});

export const unanswered = (talk: Talk): Talk => ({
  ...talk,
  mood: "ask",
  messages: [...talk.messages, { from: "tuc", text: "Não consegui responder agora. Tente de novo em instantes." }],
});
