import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ChevronRight, CircleHelp, Compass, MapPin } from "lucide-react";

import { Cabecalho } from "@/components/cabecalho";
import { CtaPlanejadorSeo } from "@/components/planejador/cta-planejador-seo";
import { FaixaTituloPagina } from "@/components/layout/faixa-titulo-pagina";
import { Rodape } from "@/components/rodape";
import { Button } from "@/components/ui/button";
import {
  enderecoDaPalavra,
  nomeDoDestino,
  tituloDaPalavra,
  type PaginaDeSeo,
} from "@/lib/seo-local";
import { CAMINHO_DO_ESPECIALISTA, URL_DO_SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ehPaginaAncoraJoaoPessoa } from "@/lib/ancora-joao-pessoa";
import { PaginaAncoraJoaoPessoa } from "@/components/seo/ancora-joao-pessoa/pagina-ancora-joao-pessoa";

/*
  PÁGINA PÚBLICA DE SEO LOCAL ("Pergunte ao Especialista")
  Uma página por palavra-chave da planilha do Google. Feita para ser lida por pessoas e
  entendida pelo Google: um título (H1), resposta rápida, seções com subtítulos, perguntas e
  respostas e links para páginas parecidas.
*/

/** Dados estruturados do Google (trilha de navegação). O "<" é trocado para o texto não fechar a tag por engano. */
function dadosEstruturadosDaTrilha(pagina: PaginaDeSeo): string {
  const nomeDestino = nomeDoDestino(pagina.palavra.destino);
  const dados = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${URL_DO_SITE}/` },
      { "@type": "ListItem", position: 2, name: "Pergunte ao Especialista", item: `${URL_DO_SITE}${CAMINHO_DO_ESPECIALISTA}` },
      { "@type": "ListItem", position: 3, name: nomeDestino },
      { "@type": "ListItem", position: 4, name: pagina.titulo, item: `${URL_DO_SITE}${enderecoDaPalavra(pagina.palavra)}` },
    ],
  };
  return JSON.stringify(dados).replace(/</g, "\\u003c");
}

export function PaginaDePergunta({ pagina }: { pagina: PaginaDeSeo }) {
  if (ehPaginaAncoraJoaoPessoa(pagina.palavra.slug)) {
    return <PaginaAncoraJoaoPessoa pagina={pagina} />;
  }

  const nomeDestino = nomeDoDestino(pagina.palavra.destino);
  const { chamada } = pagina;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: dadosEstruturadosDaTrilha(pagina) }} />
      <Cabecalho />
      <main className="flex-1 bg-fundo">
        <FaixaTituloPagina
          largura="4xl"
          rotulo="Guias verificados no Cadastur"
          titulo={pagina.titulo}
          descricao={pagina.resumo}
          acima={
            <nav aria-label="Você está aqui" className="text-sm text-marinho-suave">
              <ol className="flex flex-wrap items-center gap-1">
                <li>
                  <Link href="/" className="hover:text-marinho hover:underline">
                    Início
                  </Link>
                </li>
                <ChevronRight className="size-3.5" aria-hidden />
                <li>
                  <Link href={CAMINHO_DO_ESPECIALISTA} className="hover:text-marinho hover:underline">
                    Pergunte ao Especialista
                  </Link>
                </li>
                <ChevronRight className="size-3.5" aria-hidden />
                <li className="font-semibold text-marinho">{nomeDestino}</li>
              </ol>
            </nav>
          }
        />

        <div className="mx-auto max-w-4xl space-y-12 px-4 py-10 sm:px-6">
          <CtaPlanejadorSeo nomeDestino={nomeDestino} assunto={pagina.palavra.palavra} />

          {/* Resposta rápida */}
          <section aria-labelledby="resposta-rapida" className="cartao-solar p-6">
            <h2 id="resposta-rapida" className="flex items-center gap-2 font-titulo text-xl font-semibold text-marinho">
              <MapPin className="size-5 text-menta-escuro" aria-hidden /> Resposta rápida sobre {nomeDestino}
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {pagina.fatos.map((fato) => (
                <div key={fato.rotulo}>
                  <dt className="text-xs font-bold uppercase tracking-wide text-marinho-suave">{fato.rotulo}</dt>
                  <dd className="mt-0.5 font-semibold text-marinho">{fato.valor}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-marinho-suave">
              Quantidade de guias e meses de procura vêm da nossa base de dados de 2026 (Cadastur e pesquisa de buscas).
            </p>
          </section>

          {/* Seções de texto */}
          {pagina.secoes.map((secao, indice) => (
            <section key={secao.titulo} aria-labelledby={`secao-${indice}`}>
              <h2 id={`secao-${indice}`} className="text-2xl font-extrabold text-marinho">
                {secao.titulo}
              </h2>
              {secao.paragrafos.map((paragrafo) => (
                <p key={paragrafo} className="mt-3 text-lg leading-relaxed text-marinho">
                  {paragrafo}
                </p>
              ))}
              {secao.itens && secao.itens.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {secao.itens.map((itemDaLista) => (
                    <li key={itemDaLista} className="flex items-start gap-2 text-lg leading-relaxed text-marinho">
                      <BadgeCheck className="mt-1 size-5 shrink-0 text-menta-escuro" aria-hidden />
                      <span>{itemDaLista}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {pagina.ancoraJp && pagina.ancoraJp.imagens.length > 0 && (
            <section aria-labelledby="galeria-ancora-jp" className="cartao-solar p-6 sm:p-8">
              <h2 id="galeria-ancora-jp" className="font-titulo text-2xl font-semibold text-marinho">
                Fotos do destino (turismo real na Paraíba)
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-marinho-suave">
                Imagens de fontes públicas com crédito — para você reconhecer o lugar antes de fechar o guia.
              </p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {pagina.ancoraJp.imagens.map((foto) => (
                  <li key={foto.id} className="overflow-hidden rounded-2xl bg-fundo ring-1 ring-borda">
                    <div className="relative aspect-[4/3] w-full">
                      <Image
                        src={foto.arquivo}
                        alt={foto.legenda}
                        fill
                        sizes="(min-width: 640px) 420px, 100vw"
                        quality={70}
                        className="object-cover"
                      />
                    </div>
                    <div className="space-y-1 p-4">
                      <p className="text-sm font-semibold leading-snug text-marinho">{foto.legenda}</p>
                      <p className="text-xs text-marinho-suave">{foto.credito}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <details className="mt-6 rounded-2xl bg-fundo p-4 ring-1 ring-borda">
                <summary className="cursor-pointer text-sm font-bold text-marinho">
                  Ver mapa completo de buscas (termos secundários)
                </summary>
                <ul className="mt-3 max-h-64 space-y-3 overflow-y-auto text-sm text-marinho-suave">
                  {pagina.ancoraJp.clusters.map((cluster) => (
                    <li key={cluster.id}>
                      <p className="font-semibold text-marinho">{cluster.rotulo}</p>
                      <p className="mt-1 leading-relaxed">{cluster.termos.join(" · ")}</p>
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          )}

          {/* Perguntas e respostas */}
          <section aria-labelledby="perguntas-e-respostas">
            <h2 id="perguntas-e-respostas" className="flex items-center gap-2 text-2xl font-extrabold text-marinho">
              <CircleHelp className="size-6 text-menta-escuro" aria-hidden /> Perguntas e respostas
            </h2>
            <div className="mt-4 space-y-4">
              {pagina.perguntas.map((par) => (
                <article key={par.pergunta} className="rounded-2xl bg-white p-5 ring-1 ring-borda">
                  <h3 className="text-lg font-extrabold text-marinho">{par.pergunta}</h3>
                  <p className="mt-2 leading-relaxed text-marinho-suave">{par.resposta}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Chamada para o planejador */}
          <section
            aria-labelledby="chamada-do-destino"
            className={cn(
              "rounded-3xl p-6 sm:p-8",
              chamada.emOperacao ? "bg-marinho text-white" : "bg-white text-marinho ring-1 ring-borda",
            )}
          >
            <h2 id="chamada-do-destino" className="flex items-center gap-2 text-2xl font-extrabold">
              <Compass className={cn("size-6", chamada.emOperacao ? "text-menta" : "text-menta-escuro")} aria-hidden />
              {chamada.titulo}
            </h2>
            <p className={cn("mt-2 max-w-2xl leading-relaxed", chamada.emOperacao ? "text-white/85" : "text-marinho-suave")}>
              {chamada.texto}
            </p>
            <Button asChild variant={chamada.emOperacao ? "conversao" : "acao"} size="grande" className="mt-5">
              <Link href={chamada.endereco}>{chamada.botao}</Link>
            </Button>
          </section>

          <CtaPlanejadorSeo nomeDestino={nomeDestino} assunto={pagina.palavra.palavra} />

          {/* Páginas parecidas (ajuda o leitor e o Google a navegar) */}
          {(pagina.maisDoDestino.length > 0 || pagina.maisDaMesmaBusca.length > 0) && (
            <section aria-labelledby="leia-tambem" className="grid gap-8 sm:grid-cols-2">
              {pagina.maisDoDestino.length > 0 && (
                <div>
                  <h2 id="leia-tambem" className="text-lg font-extrabold text-marinho">
                    Mais sobre {nomeDestino}
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {pagina.maisDoDestino.map((outra) => (
                      <li key={outra.id}>
                        <Link href={enderecoDaPalavra(outra)} className="font-semibold text-menta-escuro hover:underline">
                          {tituloDaPalavra(outra.palavra)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {pagina.maisDaMesmaBusca.length > 0 && (
                <div>
                  <h2 className="text-lg font-extrabold text-marinho">Em outros destinos da região</h2>
                  <ul className="mt-3 space-y-2">
                    {pagina.maisDaMesmaBusca.map((outra) => (
                      <li key={outra.id}>
                        <Link href={enderecoDaPalavra(outra)} className="font-semibold text-menta-escuro hover:underline">
                          {tituloDaPalavra(outra.palavra)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
      <Rodape />
    </>
  );
}
