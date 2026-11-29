import dadosLayout from "@/data/ancora-joao-pessoa-layout.json";

export const LAYOUT_ANCORA_JP = dadosLayout;

export type FaqAncoraJp = { pergunta: string; resposta: string };

/** Perguntas visíveis na tela + extras só para o Google (FAQPage). */
export function todasFaqsSchemaAncoraJp(): FaqAncoraJp[] {
  return [...dadosLayout.faqsVisiveis, ...dadosLayout.faqsSomenteSchema];
}