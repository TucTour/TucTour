import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Cabecalho } from "@/components/cabecalho";
import { CarregandoPagina } from "@/components/layout/carregando-pagina";
import { FaixaTituloPagina } from "@/components/layout/faixa-titulo-pagina";
import { FaixaDestaquePlanejador } from "@/components/planejador/faixa-destaque-planejador";
import { PlanejadorInteligenteViagem } from "@/components/planejador/planejador-inteligente-viagem";
import { Rodape } from "@/components/rodape";
import { CAMINHO_DO_ESPECIALISTA, CAMINHO_PLANEJADOR_INTELIGENTE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Planejador Inteligente de Viagem: Clima, Tábua de Marés e Roteiros | TucTour",
  description:
    "Descubra a melhor época para viajar, consulte a tábua de marés oficial e receba seu roteiro completo dia a dia com guias credenciados pelo Cadastur.",
  robots: { index: true, follow: true },
  alternates: { canonical: CAMINHO_PLANEJADOR_INTELIGENTE },
};

/** Aba principal do planejador: destinos, clima, guias e maré astronômica. */
export default function PaginaPlanejadorInteligente() {
  return (
    <>
      <Cabecalho />
      <main className="flex-1 bg-fundo">
        <FaixaTituloPagina
          rotulo="TucTour"
          titulo="Planejador Inteligente de Viagem"
          descricao="Descubra quando ir, como está a maré no dia da viagem e um roteiro sugerido com guias credenciados — sem sair do navegador."
          largura="6xl"
          abaixo={
            <p className="text-sm text-marinho-suave">
              As {216} respostas por palavra-chave continuam publicadas — abra qualquer artigo pelo Google ou pela{" "}
              <Link href={`${CAMINHO_DO_ESPECIALISTA}/guia-em-joao-pessoa`} className="link-suave font-semibold text-menta-escuro">
                busca de dicas
              </Link>
              .
            </p>
          }
        />
        <FaixaDestaquePlanejador />
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
          <Suspense fallback={<CarregandoPagina texto="Abrindo o planejador..." />}>
            <PlanejadorInteligenteViagem />
          </Suspense>
        </div>
      </main>
      <Rodape />
    </>
  );
}