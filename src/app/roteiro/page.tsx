import type { Metadata } from "next";
import { Suspense } from "react";

import { CarregandoPagina } from "@/components/layout/carregando-pagina";
import { ResultadoRoteiro } from "@/components/roteiro/resultado-roteiro";

export const metadata: Metadata = {
  title: "Seu roteiro | Bora Viajar!",
  description:
    "Veja o roteiro dia a dia da sua viagem, o vídeo para compartilhar e os valores por temporada.",
  robots: { index: false, follow: false },
};

/** Tela de Resultado do Roteiro Multi-Guia. */
export default function PaginaDoRoteiro() {
  return (
    <Suspense fallback={<CarregandoPagina texto="Montando o seu roteiro..." />}>
      <ResultadoRoteiro />
    </Suspense>
  );
}
