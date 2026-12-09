/** Things the traveller does that Tuc answers to. */
export type TucEvent = { kind: "saved" | "ranking"; name: string } | { kind: "overBudget"; name: string; over: string };

export interface Reaction {
  line: string;
  gesture: "proud_tail" | "scratch_beak" | "wing_warmup"; // idle moves of the rig
}

export function reactionTo(event: TucEvent): Reaction {
  if (event.kind === "saved") return { line: `Anotado! ${event.name} entrou no seu Quero ir.`, gesture: "proud_tail" };
  if (event.kind === "overBudget") return { line: `${event.name} lidera, mas passa ${event.over} do seu orçamento.`, gesture: "scratch_beak" };
  return { line: `Mudou o topo: agora ${event.name} está em 1º.`, gesture: "wing_warmup" };
}

let listener: ((reaction: Reaction) => void) | null = null;

/** Screens say what happened; whether a bird is there to answer is not their concern. */
export const tucReact = (event: TucEvent) => listener?.(reactionTo(event));

/** There is one Tuc, so one listener. Returns how to stop listening. */
export function onTucReaction(next: (reaction: Reaction) => void) {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}
