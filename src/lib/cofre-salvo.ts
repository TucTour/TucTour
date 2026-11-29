"use client";

/*
  COFRE SALVO (SIMULAÇÃO)

  Enquanto o Supabase e o login não estão ligados, o cofre do criador fica guardado no
  navegador (localStorage). Quando o banco estiver pronto, estes mesmos dados passam a ser
  gravados na tabela `cofre_nano_viajantes` (SPEC.md, Seção 2, Tabela 5). Veja `paraLinhaDaTabela`.
*/

import { useMemo, useSyncExternalStore } from "react";

import type { Cofre } from "@/lib/cofre-nano";

const CHAVE = "bora-viajar:cofre";
const ouvintes = new Set<() => void>();

function avisarOuvintes() {
  ouvintes.forEach((ouvinte) => ouvinte());
}

function assinar(aoMudar: () => void) {
  ouvintes.add(aoMudar);
  const aoMudarEmOutraAba = (evento: StorageEvent) => {
    if (evento.key === null || evento.key === CHAVE) aoMudar();
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(aoMudar);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

function lerTexto(): string {
  try {
    return window.localStorage.getItem(CHAVE) ?? "";
  } catch {
    return "";
  }
}

/** Confere o mínimo para não quebrar a tela se o texto salvo estiver corrompido. */
function interpretar(texto: string): Cofre | null {
  if (!texto) return null;
  try {
    const lido = JSON.parse(texto) as Cofre;
    if (lido && typeof lido.cupom === "string" && typeof lido.hojeIso === "string" && Array.isArray(lido.lancamentos)) {
      return lido;
    }
    return null;
  } catch {
    return null;
  }
}

export function salvarCofre(cofre: Cofre): boolean {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(cofre));
    avisarOuvintes();
    return true;
  } catch {
    return false;
  }
}

export function apagarCofre() {
  try {
    window.localStorage.removeItem(CHAVE);
  } catch {
    // sem acesso ao armazenamento: nada para apagar
  }
  avisarOuvintes();
}

function assinarNada() {
  return () => {};
}

/** Lê o cofre salvo. `pronto` só fica verdadeiro depois que a página abriu no navegador. */
export function useCofreSalvo(): { cofre: Cofre | null; pronto: boolean } {
  const texto = useSyncExternalStore(assinar, lerTexto, () => "");
  const pronto = useSyncExternalStore(
    assinarNada,
    () => true,
    () => false,
  );
  const cofre = useMemo(() => interpretar(texto), [texto]);
  return { cofre, pronto };
}
