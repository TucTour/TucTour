import { MONTHS } from "@/data/tuc/destinations";
import { byId } from "@/lib/tuc/catalog";

export const destinationOf = (path: string) => /^\/viajometro\/destino\/([^/]+)/.exec(path)?.[1] ?? null;

export interface Chapter {
  key: string;
  line: string;
}

const STEP_LINES = [
  (name: string) => `Bem-vindo a ${name}! Vamos conhecer o lugar antes de montar o roteiro.`,
  () => "Escolha o que não pode faltar. Eu distribuo nos dias e você ajusta como quiser.",
  () => "Agora o caminho. São estimativas, não o preço de uma passagem.",
  (name: string) => `Pronto! Está desenhada a sua viagem a ${name}.`,
];

/** One line per page of the story, from real data only. Shown once per visit. */
export type Company = "solo" | "casal" | "familia";

export function chapterFor(path: string, step: number, company: Company): Chapter | null {
  const id = destinationOf(path);
  const d = id ? byId(id) : undefined;
  // Scene pages (/destino/bonito/flutuacao) tell their own story; the four steps belong to the city page only.
  if (id && path.split("/").filter(Boolean).length > 3) return null;
  if (d) {
    const s = Math.min(Math.max(step, 0), 3);
    const months = d.bestMonths.length ? ` Melhor época: ${d.bestMonths.map((m) => MONTHS[m].toLowerCase()).slice(0, 3).join(", ")}.` : "";
    const love = s === 0 && company === "casal" ? " Eu e a Tuca aprovamos para casais." : s === 0 && company === "familia" ? " A Tuca e os filhotes aprovam para a família." : "";
    return { key: `${d.id}:${s}`, line: `${STEP_LINES[s](d.name)}${s === 0 ? months : ""}${love}` };
  }
  if (path === "/viajometro") {
    const who = company === "familia" ? " A Tuca e os filhotes vão junto!" : company === "casal" ? " A Tuca vem comigo!" : "";
    return { key: `home:${company}`, line: `Oi, eu sou o Tuc! Vou voar com você até a viagem certa.${who}` };
  }
  if (path.startsWith("/viajometro/destinos")) {
    const who = company === "familia" ? " A Tuca e os filhotes vieram junto." : company === "casal" ? " A Tuca veio junto." : "";
    return { key: `destinos:${company}`, line: `Cada cartão é um destino. Filtre por mês e orçamento para ver quem combina.${who}` };
  }
  if (path.startsWith("/viajometro/comparar")) return { key: "comparar", line: "Em dúvida entre dois? Compare lado a lado." };
  return null;
}
