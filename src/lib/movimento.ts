"use client";

import { useSyncExternalStore } from "react";

/*
  MOVIMENTO REDUZIDO
  Algumas pessoas ativam no celular/computador a opção "reduzir movimento"
  (por enjoo, por exemplo). Quando isso acontece, o site para de animar:
  as fotos da capa ficam paradas e os efeitos de rolagem viram versões estáticas.
*/
const CONSULTA = "(prefers-reduced-motion: reduce)";

function assinar(aoMudar: () => void) {
  const consulta = window.matchMedia(CONSULTA);
  consulta.addEventListener("change", aoMudar);
  return () => consulta.removeEventListener("change", aoMudar);
}

/** Verdadeiro quando a pessoa pediu menos movimento. No servidor é sempre falso. */
export function useMovimentoReduzido(): boolean {
  return useSyncExternalStore(
    assinar,
    () => window.matchMedia(CONSULTA).matches,
    () => false,
  );
}

/** Mantém um número entre um mínimo e um máximo. */
export function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(maximo, Math.max(minimo, valor));
}
