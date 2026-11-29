import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PaginaDePergunta } from "@/components/seo/pagina-de-pergunta";
import { PALAVRAS_CHAVE, buscarPalavraPorSlug, enderecoDaPalavra, montarPaginaDeSeo } from "@/lib/seo-local";

/*
  PÁGINAS DE SEO LOCAL: boraviajar.com.br/pergunte-ao-especialista/<palavra-chave>
  São geradas uma vez, na hora de publicar o site, para as 216 palavras-chave da planilha do Google
  (SPEC.md, Tabela 6). Endereços que não existem na planilha mostram a página "não encontrada" (404).
*/

type Propriedades = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PALAVRAS_CHAVE.map((palavra) => ({ slug: palavra.slug }));
}

export async function generateMetadata({ params }: Propriedades): Promise<Metadata> {
  const { slug } = await params;
  const palavra = buscarPalavraPorSlug(slug);
  if (!palavra) return { title: "Página não encontrada | Bora Viajar!", robots: { index: false, follow: false } };

  const pagina = montarPaginaDeSeo(palavra);
  const endereco = enderecoDaPalavra(palavra);
  return {
    title: pagina.tituloDaAba,
    description: pagina.descricao,
    alternates: { canonical: endereco },
    openGraph: { title: pagina.tituloDaAba, description: pagina.descricao, url: endereco, type: "article", locale: "pt_BR" },
  };
}

export default async function PaginaDeSeoLocal({ params }: Propriedades) {
  const { slug } = await params;
  const palavra = buscarPalavraPorSlug(slug);
  if (!palavra) notFound();

  return <PaginaDePergunta pagina={montarPaginaDeSeo(palavra)} />;
}
