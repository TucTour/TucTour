import type { Metadata } from "next";
import Link from "next/link";

import { Cabecalho } from "@/components/cabecalho";
import { FaixaTituloPagina } from "@/components/layout/faixa-titulo-pagina";
import { Rodape } from "@/components/rodape";
import { BuscaDePerguntas, type CorredorDoIndice } from "@/components/seo/busca-de-perguntas";
import { Button } from "@/components/ui/button";
import { PALAVRAS_CHAVE, agruparPorCorredor, enderecoDaPalavra, tituloDaPalavra } from "@/lib/seo-local";
import { CAMINHO_DO_ESPECIALISTA } from "@/lib/site";
import { resolveViajometroLinkForSeoDestination } from "@/lib/viajometro/seo-viajometro";

export const metadata: Metadata = {
  title: "Pergunte ao Especialista: dicas de passeios e guias por destino | Bora Viajar!",
  description:
    "Respostas claras sobre guias, passeios, maré, preços, transfer e roteiros nos principais destinos do Brasil, com guias verificados no Cadastur.",
  alternates: { canonical: CAMINHO_DO_ESPECIALISTA },
};

/** Índice geral das páginas de SEO local (uma por palavra-chave da planilha). */
export default function PaginaDoEspecialista() {
  // Só os dados simples que a busca precisa (sem enviar informações demais para o navegador).
  const corredores: CorredorDoIndice[] = agruparPorCorredor().map((corredor) => ({
    nome: corredor.nome,
    destinos: corredor.destinos.map((destino) => {
      const viajometro = resolveViajometroLinkForSeoDestination(destino.destino);
      return {
        nome: destino.nome,
        uf: destino.uf,
        emOperacao: destino.polo !== null,
        viajometroHref: viajometro.isExactDestination ? viajometro.href : null,
        itens: destino.palavras.map((palavra) => ({
          slug: palavra.slug,
          titulo: tituloDaPalavra(palavra.palavra),
          endereco: enderecoDaPalavra(palavra),
        })),
      };
    }),
  }));

  return (
    <>
      <Cabecalho />
      <main className="flex-1 bg-fundo">
        <FaixaTituloPagina
          rotulo="Dicas por destino"
          titulo="Pergunte ao Especialista"
          descricao={`${PALAVRAS_CHAVE.length} respostas sobre guias, passeios, maré, preços, transfer e roteiros nos principais destinos do Brasil. Tudo com a segurança de guias verificados no Cadastur.`}
          largura="5xl"
        />
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
          <div className="cartao-solar-interativo flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-menta-escuro">
                Comparador de Datas &amp; Orçamento
              </p>
              <p className="mt-1 font-titulo text-lg font-semibold text-marinho">
                Quer saber quando ir e quanto custa viajar saindo da sua cidade?
              </p>
            </div>
            <Button asChild variant="acao" size="padrao" className="shrink-0">
              <Link href="/">Abrir Viajômetro BoraViajar!</Link>
            </Button>
          </div>
          <BuscaDePerguntas corredores={corredores} />
        </div>
      </main>
      <Rodape />
    </>
  );
}
