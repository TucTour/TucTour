"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { LIMITE_PASSEIOS_ROTEIRO, ordenarIdsPasseios } from "@/lib/compositor-passeios-util";

type CompositorPasseiosContexto = {
  passeioIds: string[];
  definirPasseioIds: (ids: string[]) => void;
  alternarPasseio: (id: string) => void;
  limparSelecao: () => void;
};

const Contexto = createContext<CompositorPasseiosContexto | null>(null);

export function CompositorPasseiosProvider({ children }: { children: React.ReactNode }) {
  const [passeioIds, setPasseioIds] = useState<string[]>([]);

  const definirPasseioIds = useCallback((ids: string[]) => {
    setPasseioIds(ordenarIdsPasseios(ids).slice(0, LIMITE_PASSEIOS_ROTEIRO));
  }, []);

  const alternarPasseio = useCallback((id: string) => {
    setPasseioIds((atuais) => {
      if (atuais.includes(id)) {
        return atuais.filter((item) => item !== id);
      }
      if (atuais.length >= LIMITE_PASSEIOS_ROTEIRO) return atuais;
      return ordenarIdsPasseios([...atuais, id]);
    });
  }, []);

  const limparSelecao = useCallback(() => setPasseioIds([]), []);

  const valor = useMemo(
    () => ({ passeioIds, definirPasseioIds, alternarPasseio, limparSelecao }),
    [passeioIds, definirPasseioIds, alternarPasseio, limparSelecao],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCompositorPasseios(): CompositorPasseiosContexto {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useCompositorPasseios precisa estar dentro de <CompositorPasseiosProvider>.");
  }
  return contexto;
}

/** Na home ou fora da página do guia, retorna null em vez de erro. */
export function useCompositorPasseiosOpcional(): CompositorPasseiosContexto | null {
  return useContext(Contexto);
}