"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

/*
  Memória compartilhada da página inicial:
  guarda o destino escolhido para que o botão "Planejar viagem" de cada polo
  da vitrine preencha automaticamente o Mini-Questionário lá no topo.
*/
type PlanejadorContextoTipo = {
  destinoId: string | null;
  escolherDestino: (id: string | null) => void;
  /** Escolhe o destino e leva a tela suavemente até o questionário. */
  planejarViagemPara: (id: string) => void;
};

const PlanejadorContexto = createContext<PlanejadorContextoTipo | null>(null);

export function PlanejadorProvider({ children }: { children: React.ReactNode }) {
  const [destinoId, setDestinoId] = useState<string | null>(null);

  const escolherDestino = useCallback((id: string | null) => setDestinoId(id), []);

  const planejarViagemPara = useCallback((id: string) => {
    setDestinoId(id);
    // Espera um instante para o questionário atualizar e então rola até ele.
    window.setTimeout(() => {
      document
        .getElementById("planejar")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }, []);

  const valor = useMemo(
    () => ({ destinoId, escolherDestino, planejarViagemPara }),
    [destinoId, escolherDestino, planejarViagemPara],
  );

  return <PlanejadorContexto.Provider value={valor}>{children}</PlanejadorContexto.Provider>;
}

export function usePlanejador(): PlanejadorContextoTipo {
  const contexto = useContext(PlanejadorContexto);
  if (!contexto) {
    throw new Error("usePlanejador precisa estar dentro de <PlanejadorProvider>.");
  }
  return contexto;
}
