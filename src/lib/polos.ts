/*
  Polos receptivos Onda 1 (SPEC §3.4) — 18 praças com operação piloto ou abril/2027.
  O herói da home rotaciona só POLOS_HERO_CAPA (3 destaques).
*/

import { CATALOGO_POLOS_WAVE1 } from "@/lib/polos-wave1-catalogo";

export type { ExperienciaDoPolo, Polo } from "@/lib/polos-tipos";

/** IDs antigos da home (pré-Onda 1) → polos atuais. */
const ALIASES_DE_POLO: Record<string, string> = {
  "serra-gaucha": "gramado-canela",
  "minas-gerais": "rota-do-ouro",
  "ouro-preto": "rota-do-ouro",
  "tiradentes": "rota-do-ouro",
};

export const POLOS = CATALOGO_POLOS_WAVE1;

export const POLOS_HERO_CAPA = (() => {
  const marcados = POLOS.filter((p) => p.destaqueNaCapa);
  if (marcados.length >= 3) return marcados.slice(0, 3);
  return POLOS.slice(0, 3);
})();

/** Total de guias da base oficial higienizada do Cadastur (SPEC.md, Seção 1). */
export const TOTAL_DE_GUIAS_CADASTUR = 43335;

export function buscarPoloPorId(id: string | null) {
  if (!id) return null;
  const idResolvido = ALIASES_DE_POLO[id] ?? id;
  return POLOS.find((polo) => polo.id === idResolvido) ?? null;
}

export function formatarNumero(valor: number): string {
  return new Intl.NumberFormat("pt-BR").format(valor);
}