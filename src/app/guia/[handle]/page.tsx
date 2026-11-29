import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { GuiaInterativo } from "@/components/guia/guia-interativo";
import { CarregandoPagina } from "@/components/layout/carregando-pagina";
import { GUIAS, buscarGuiaPorHandle, listarPasseiosDoGuia } from "@/lib/guias-demo";

/*
  PÁGINA EXCLUSIVA DO GUIA: boraviajar.com.br/@handle
  MODO LINK DA BIO BLINDADO (SPEC.md, Seção 3.1, Regra 1):
  - Sem barra de busca, sem lista de outros guias, sem menu de destinos.
  - O turista só vê o guia dono do link e os parceiros de confiança dele.
  O endereço /@handle é reescrito para /guia/handle (veja next.config.ts).

  Dentro da página moram: a Secretária Concierge IA 24h (para o turista) e o
  Modo Edição Fácil (para o guia, aberto com ?editar=1). Veja GuiaInterativo.
*/

type Propriedades = { params: Promise<{ handle: string }> };

export function generateStaticParams() {
  return GUIAS.map((guia) => ({ handle: guia.handle }));
}

export async function generateMetadata({ params }: Propriedades): Promise<Metadata> {
  const { handle } = await params;
  const guia = buscarGuiaPorHandle(handle);
  if (!guia) return { title: "Guia não encontrado | Bora Viajar!" };
  return {
    title: `${guia.nomeFantasia}, guia de turismo em ${guia.municipioBase}/${guia.uf} | Bora Viajar!`,
    description: `Passeios com ${guia.nomeFantasia}, guia com Cadastur verificado. Preços automáticos por temporada e roteiro dia a dia.`,
    // O Link da Bio é privado do guia: não precisa aparecer nas buscas do Google.
    robots: { index: false, follow: false },
  };
}

export default function PaginaDoGuia({ params }: Propriedades) {
  return (
    <Suspense fallback={<CarregandoPagina texto="Abrindo a página do guia..." />}>
      <ConteudoDoGuia params={params} />
    </Suspense>
  );
}

async function ConteudoDoGuia({ params }: Propriedades) {
  const { handle } = await params;
  const guia = buscarGuiaPorHandle(handle);
  if (!guia) notFound();

  return <GuiaInterativo guia={guia} passeios={listarPasseiosDoGuia(guia.id)} />;
}
