import type { components } from "@/api/schema";

type Place = components["schemas"]["AdminPlaceSummary"];

const FLAGS: Record<string, string> = {
  outside_brazil: "fora do Brasil",
  outside_municipality: "fora do município",
  vague_name: "nome genérico",
  stale: "sem atualização há muito tempo",
  possible_duplicate: "possível duplicado",
};

export const statusOf = (p: Place) =>
  [
    p.published ? "Publicado" : "Não publicado",
    p.heldReason && `retido: ${p.heldReason}`,
    p.duplicateOf && "duplicado de outro",
    ...p.flags.map((f) => FLAGS[f] ?? f),
  ]
    .filter(Boolean)
    .join(" · ");
