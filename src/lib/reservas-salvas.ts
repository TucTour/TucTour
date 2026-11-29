"use client";

/*
  RESERVAS SALVAS (SIMULAÇÃO)

  Enquanto o Supabase e o gateway Asaas não estão ligados, a reserva "paga" fica guardada no
  navegador de quem fechou (localStorage). Quando o banco estiver pronto, estes mesmos dados
  passam a ser gravados na tabela `reservas_e_pacotes` (SPEC.md, Seção 2).
*/

import { useMemo, useSyncExternalStore } from "react";

import type { Reserva } from "@/lib/fechamento";

const PREFIXO = "bora-viajar:reserva:";
const ouvintes = new Set<() => void>();

function avisarOuvintes() {
  ouvintes.forEach((ouvinte) => ouvinte());
}

function assinar(aoMudar: () => void) {
  ouvintes.add(aoMudar);
  const aoMudarEmOutraAba = (evento: StorageEvent) => {
    if (evento.key === null || evento.key.startsWith(PREFIXO)) aoMudar();
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(aoMudar);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

function lerTexto(codigo: string): string {
  try {
    return window.localStorage.getItem(`${PREFIXO}${codigo}`) ?? "";
  } catch {
    return "";
  }
}

/** Confere o mínimo para não quebrar a tela se o texto salvo estiver corrompido. */
function interpretar(texto: string): Reserva | null {
  if (!texto) return null;
  try {
    const lida = JSON.parse(texto) as Reserva;
    if (lida && typeof lida.codigoVoucher === "string" && Array.isArray(lida.itens)) return lida;
    return null;
  } catch {
    return null;
  }
}

export type ResultadoDoSalvamentoDaReserva = { ok: true } | { ok: false; erro: string };

export function salvarReserva(reserva: Reserva): ResultadoDoSalvamentoDaReserva {
  try {
    window.localStorage.setItem(`${PREFIXO}${reserva.codigoVoucher}`, JSON.stringify(reserva));
    avisarOuvintes();
    return { ok: true };
  } catch {
    return {
      ok: false,
      erro: "Não consegui guardar a reserva neste navegador. Verifique se o armazenamento do navegador está liberado.",
    };
  }
}

/* ---------------- Simulação da Linha do Tempo Anti-Furo ---------------- */

const PREFIXO_DA_SIMULACAO = "bora-viajar:antifuro:";

/** Lê o que já foi simulado nesta reserva (só chame no navegador, depois da página abrir). */
export function lerSimulacaoSalva<T extends object>(codigo: string): T | null {
  try {
    const texto = window.localStorage.getItem(`${PREFIXO_DA_SIMULACAO}${codigo}`);
    if (!texto) return null;
    const lido = JSON.parse(texto) as unknown;
    return lido && typeof lido === "object" && !Array.isArray(lido) ? (lido as T) : null;
  } catch {
    return null;
  }
}

/** Guarda a simulação para ela continuar igual se a página for recarregada. */
export function salvarSimulacao(codigo: string, estados: object) {
  try {
    window.localStorage.setItem(`${PREFIXO_DA_SIMULACAO}${codigo}`, JSON.stringify(estados));
  } catch {
    // sem espaço no navegador: a simulação continua funcionando, só não fica guardada
  }
}

/* ---------------- Vídeo D-15 (checklist de bagagem) ---------------- */

const PREFIXO_DO_D15 = "bora-viajar:d15:";

/** O que guardamos do Vídeo D-15 de cada reserva (espelha `video_d15_checklist_enviado`). */
export type EstadoSalvoDoD15 = {
  /** Dia (AAAA-MM-DD) em que o vídeo foi disparado, ou null se ainda não foi. */
  enviadoEmIso: string | null;
  /** "Hoje" da simulação (para você ver o disparo dos 15 dias sem esperar). Null usa o dia real. */
  hojeSimuladoIso: string | null;
};

export function lerD15Salvo(codigo: string): EstadoSalvoDoD15 | null {
  try {
    const texto = window.localStorage.getItem(`${PREFIXO_DO_D15}${codigo}`);
    if (!texto) return null;
    const lido = JSON.parse(texto) as Partial<EstadoSalvoDoD15>;
    if (!lido || typeof lido !== "object") return null;
    return {
      enviadoEmIso: typeof lido.enviadoEmIso === "string" ? lido.enviadoEmIso : null,
      hojeSimuladoIso: typeof lido.hojeSimuladoIso === "string" ? lido.hojeSimuladoIso : null,
    };
  } catch {
    return null;
  }
}

export function salvarD15(codigo: string, estado: EstadoSalvoDoD15) {
  try {
    window.localStorage.setItem(`${PREFIXO_DO_D15}${codigo}`, JSON.stringify(estado));
  } catch {
    // sem espaço no navegador: a simulação continua, só não fica guardada
  }
}

function assinarNada() {
  return () => {};
}

/** Lê a reserva salva. `pronto` só fica verdadeiro depois que a página abriu no navegador. */
export function useReservaSalva(codigo: string | null): { reserva: Reserva | null; pronto: boolean } {
  const texto = useSyncExternalStore(
    assinar,
    () => (codigo ? lerTexto(codigo) : ""),
    () => "",
  );
  const pronto = useSyncExternalStore(
    assinarNada,
    () => true,
    () => false,
  );
  const reserva = useMemo(() => interpretar(texto), [texto]);
  return { reserva, pronto };
}
