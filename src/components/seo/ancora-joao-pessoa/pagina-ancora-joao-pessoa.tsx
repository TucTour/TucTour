import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  ChevronRight,
  Clock3,
  Shield,
  Sparkles,
  Star,
  Sun,
  Waves,
} from "lucide-react";

import { Cabecalho } from "@/components/cabecalho";
import { Rodape } from "@/components/rodape";
import { Button } from "@/components/ui/button";
import { FaqAncoraJp } from "@/components/seo/ancora-joao-pessoa/faq-ancora-jp";
import {
  BentoFotosHeroDesktop,
  CartaoSeloGuiaDemo,
  TrilhoFotosHeroMobile,
} from "@/components/seo/ancora-joao-pessoa/galeria-hero-ancora-jp";
import { FaixaPassaporteVipAncoraJp } from "@/components/seo/ancora-joao-pessoa/faixa-passaporte-vip-ancora-jp";
import { WidgetRoteiroAncoraJp } from "@/components/seo/ancora-joao-pessoa/widget-roteiro-ancora-jp";
import { LAYOUT_ANCORA_JP, todasFaqsSchemaAncoraJp } from "@/lib/ancora-joao-pessoa-layout";
import { ANCORA_JP_TERMOS } from "@/lib/ancora-joao-pessoa";
import { enderecoDaPalavra, type PaginaDeSeo } from "@/lib/seo-local";
import { formatarNumero } from "@/lib/polos";
import { SEED_JP } from "@/lib/engenharia-tarifaria-jp";
import { CAMINHO_DO_ESPECIALISTA, CAMINHO_PLANEJADOR_INTELIGENTE, URL_DO_SITE } from "@/lib/site";

function dadosEstruturados(pagina: PaginaDeSeo): string {
  const faqs = todasFaqsSchemaAncoraJp();
  const dados = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${URL_DO_SITE}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Pergunte ao Especialista",
            item: `${URL_DO_SITE}${CAMINHO_DO_ESPECIALISTA}`,
          },
          { "@type": "ListItem", position: 3, name: "João Pessoa" },
          {
            "@type": "ListItem",
            position: 4,
            name: pagina.titulo,
            item: `${URL_DO_SITE}${enderecoDaPalavra(pagina.palavra)}`,
          },
        ],
      },
      {
        "@type": "TouristDestination",
        name: "João Pessoa e Litoral da Paraíba",
        description: pagina.descricao,
        containedInPlace: { "@type": "AdministrativeArea", name: "Paraíba, Brasil" },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.pergunta,
          acceptedAnswer: { "@type": "Answer", text: f.resposta },
        })),
      },
    ],
  };
  return JSON.stringify(dados).replace(/</g, "\\u003c");
}

function IconeConfianca({ tipo }: { tipo: string }) {
  if (tipo === "onda") return <Waves className="size-4 text-dourado" aria-hidden />;
  if (tipo === "relogio") return <Clock3 className="size-4 text-dourado" aria-hidden />;
  return <Shield className="size-4 text-dourado" aria-hidden />;
}

/*
  Protótipo visual — layout Argon (camadas progressivas).
  Só para o slug guia-em-joao-pessoa.
*/
export function PaginaAncoraJoaoPessoa({ pagina }: { pagina: PaginaDeSeo }) {
  const { copyDobra, bentoHero, seloGuiaDemo, passeiosEssenciais, diferenciais, guiasVitrine, pilulasSemantica } =
    LAYOUT_ANCORA_JP;
  const fotoPrincipal = bentoHero.find((f) => f.destaque) ?? bentoHero[0];
  const fotosSecundarias = bentoHero.filter((f) => f.id !== fotoPrincipal.id);
  const totalGuiasCadastur = SEED_JP.cadasturStats.totalRegisteredGuides ?? pagina.palavra.guiasNoDestino;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: dadosEstruturados(pagina) }} />
      <Cabecalho />
      <main className="flex-1 bg-fundo">
        <section aria-labelledby="ancora-hero-titulo" className="border-b border-borda bg-white pb-10 pt-4 sm:pb-16 sm:pt-6">
          <div className="area-conteudo">
            <nav aria-label="Você está aqui" className="text-xs text-marinho-suave">
              <ol className="flex flex-wrap items-center gap-1">
                <li>
                  <Link href="/" className="link-suave min-h-11 items-center py-1">
                    Início
                  </Link>
                </li>
                <ChevronRight className="size-3" aria-hidden />
                <li>
                  <Link href={CAMINHO_DO_ESPECIALISTA} className="link-suave min-h-11 items-center py-1">
                    Pergunte ao Especialista
                  </Link>
                </li>
                <ChevronRight className="size-3" aria-hidden />
                <li className="py-1 font-semibold text-marinho">João Pessoa e litoral da PB</li>
              </ol>
            </nav>

            <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-10 xl:gap-12">
              <div className="flex flex-col gap-5">
                <div className="entra" style={{ ["--atraso" as string]: "0ms" }}>
                  <p className="inline-flex max-w-xl items-center gap-2 rounded-full bg-fundo px-3 py-1.5 text-xs font-bold text-marinho ring-1 ring-borda">
                    <Shield className="size-3.5 shrink-0 text-dourado" aria-hidden />
                    {formatarNumero(totalGuiasCadastur)} guias na Paraíba com registro no Ministério do Turismo (Cadastur)
                  </p>
                  <h1
                    id="ancora-hero-titulo"
                    className="mt-4 font-titulo text-[1.65rem] font-extrabold leading-[1.15] text-marinho sm:text-3xl lg:text-[2rem]"
                  >
                    {copyDobra.h1}
                  </h1>
                  <p className="mt-2 max-w-xl text-base leading-snug text-marinho-suave sm:text-[1.05rem]">
                    {copyDobra.subtitulo}
                  </p>
                </div>

                <div className="entra lg:hidden" style={{ ["--atraso" as string]: "80ms" }}>
                  <TrilhoFotosHeroMobile fotos={bentoHero} />
                </div>

                <div className="entra" style={{ ["--atraso" as string]: "120ms" }}>
                  <WidgetRoteiroAncoraJp textoBotao={copyDobra.ctaBotao} microcopy={copyDobra.ctaMicrocopy} />
                </div>

                <ul className="entra flex flex-wrap gap-2" style={{ ["--atraso" as string]: "180ms" }}>
                  {copyDobra.confianca.map((item) => (
                    <li
                      key={item.texto}
                      className="inline-flex items-center gap-1.5 rounded-full bg-fundo px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-marinho ring-1 ring-borda"
                    >
                      <IconeConfianca tipo={item.icone} />
                      {item.texto}
                    </li>
                  ))}
                </ul>

                <CartaoSeloGuiaDemo seloGuia={seloGuiaDemo} className="lg:hidden" />
              </div>

              <div
                className="entra hidden flex-col gap-4 lg:flex lg:sticky lg:top-24 lg:self-start"
                style={{ ["--atraso" as string]: "100ms" }}
              >
                <BentoFotosHeroDesktop fotoPrincipal={fotoPrincipal} fotosSecundarias={fotosSecundarias} />
                <CartaoSeloGuiaDemo seloGuia={seloGuiaDemo} tituloLongo={true} />
              </div>
            </div>

            <p className="mt-8 border-t border-borda pt-4 text-[11px] leading-relaxed text-marinho-suave">
              Fotos do herói: arquivo do Bora Viajar! e bancos públicos (Wikimedia Commons e Unsplash), com crédito
              registrado no projeto.
            </p>
          </div>
        </section>

        {/* Ponte direta para o Viajômetro de João Pessoa */}
        <section aria-label="Calendário de marés e orçamento em João Pessoa" className="border-b border-borda bg-fundo py-6">
          <div className="area-conteudo">
            <div className="cartao-solar-interativo flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-menta-escuro">
                  <Waves className="size-4" aria-hidden />
                  Viajômetro BoraViajar! · João Pessoa
                </p>
                <h2 className="mt-1 font-titulo text-lg font-bold text-marinho sm:text-xl">
                  Quer descobrir a melhor semana de maré seca e simular o custo da sua viagem?
                </h2>
                <p className="mt-1 text-sm text-marinho-suave">
                  Veja o calendário dia a dia com maré em metros, compare meses e simule aéreo + hospedagem pela sua cidade.
                </p>
              </div>
              <Button asChild variant="acao" size="grande" className="shrink-0">
                <Link href="/viajometro/joao-pessoa-pb">Abrir Viajômetro de João Pessoa</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Seção 1 — Guias */}
        <section className="border-t border-borda bg-fundo py-12 sm:py-16" aria-labelledby="guias-verificados">
          <div className="area-conteudo">
            <h2 id="guias-verificados" className="font-titulo text-xl font-bold text-marinho sm:text-2xl">
              Guias verificados e especialistas da praça
            </h2>
            <p className="mt-1 text-sm text-marinho-suave">Deslize no celular para ver os perfis.</p>
            <div className="trilho-experiencias mt-6 flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
              {guiasVitrine.map((guia) => (
                <article
                  key={guia.id}
                  className="cartao-solar-interativo w-[min(288px,86vw)] shrink-0 snap-start p-5"
                >
                  <div className="relative mx-auto size-20 overflow-hidden rounded-full ring-2 ring-dourado">
                    <Image src={guia.foto} alt="" fill sizes="80px" className="object-cover" />
                  </div>
                  <h3 className="mt-3 text-center font-bold text-marinho">{guia.nome}</h3>
                  <p className="mt-1 text-center text-xs text-marinho-suave">
                    <BadgeCheck className="mr-0.5 inline size-3.5 text-menta-escuro" aria-hidden />
                    {guia.cadastur}
                  </p>
                  <p className="mt-2 text-center text-xs font-medium text-marinho">{guia.veiculo}</p>
                  {guia.nota != null && (
                    <p className="mt-2 flex items-center justify-center gap-1 text-sm font-semibold text-dourado">
                      <Star className="size-4 fill-dourado" aria-hidden /> {guia.nota.toFixed(1)}
                    </p>
                  )}
                  {guia.handle ? (
                    <Button asChild variant="acao" size="pequeno" className="mt-4 w-full">
                      <Link href={`/@${guia.handle}`}>Ver página e preços do guia</Link>
                    </Button>
                  ) : (
                    <p className="mt-4 text-center text-xs text-marinho-suave">Vitrine completa em breve na praça</p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Seção 2 — 5 passeios */}
        <section className="bg-white py-12 sm:py-16" aria-labelledby="passeios-essenciais">
          <div className="area-conteudo">
            <h2 id="passeios-essenciais" className="font-titulo text-xl font-bold text-marinho sm:text-2xl">
              Os 5 passeios essenciais da região
            </h2>
            <div className="trilho-experiencias mt-6 flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
              {passeiosEssenciais.map((passeio) => (
                <article
                  key={passeio.id}
                  className="cartao-solar-interativo foto-zoom w-[min(304px,88vw)] shrink-0 snap-start overflow-hidden rounded-2xl"
                >
                  <div className="relative aspect-[16/10] w-full bg-marinho/5">
                    <Image src={passeio.imagem} alt={passeio.titulo} fill sizes="304px" className="object-cover" />
                  </div>
                  <div className="space-y-2 p-4">
                    <h3 className="font-bold text-marinho">{passeio.titulo}</h3>
                    <p className="text-xs text-marinho-suave">{passeio.subtitulo}</p>
                    <ul className="flex flex-wrap gap-1.5 text-[10px] font-bold uppercase tracking-wide">
                      <li className="rounded-full bg-fundo px-2 py-0.5 text-marinho">{passeio.duracao}</li>
                      <li className="rounded-full bg-fundo px-2 py-0.5 text-marinho">
                        <Sun className="mr-0.5 inline size-3" aria-hidden />
                        {passeio.esforco}
                      </li>
                      <li className="rounded-full bg-menta-claro px-2 py-0.5 text-marinho">{passeio.mare}</li>
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <FaixaPassaporteVipAncoraJp />

        {/* Seção 3 — Diferenciais */}
        <section className="border-y border-borda bg-fundo py-12 sm:py-16" aria-labelledby="ferias-sem-sorteio">
          <div className="area-conteudo">
            <h2 id="ferias-sem-sorteio" className="font-titulo text-xl font-bold text-marinho sm:text-2xl">
              Férias sem sorteio
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {diferenciais.map((card) => (
                <article key={card.id} className="cartao-solar-interativo p-5 sm:p-6">
                  <p className="text-3xl font-extrabold text-dourado">{card.numero}</p>
                  <h3 className="mt-1 font-bold text-marinho">{card.titulo}</h3>
                  <p className="text-xs text-marinho-suave">{card.detalhe}</p>
                  <ul className="mt-3 space-y-1 text-sm text-marinho">
                    {card.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2">
                        <Sparkles className="size-3.5 text-menta-escuro" aria-hidden />
                        {b}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Seção 4 — Prova social / roteiro */}
        <section className="bg-white py-12 sm:py-16" aria-labelledby="roteiro-celular">
          <div className="area-conteudo flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
            <figure className="foto-zoom relative mx-auto aspect-[9/16] w-full max-w-[240px] shrink-0 overflow-hidden rounded-3xl bg-marinho/5 ring-1 ring-borda sm:mx-0">
              <Image
                src="/imagens/ancora-jp/ponta-seixas.jpg"
                alt="Prévia do roteiro dia a dia no celular"
                fill
                sizes="240px"
                className="object-cover"
              />
            </figure>
            <div className="w-full max-w-lg">
              <h2 id="roteiro-celular" className="font-titulo text-xl font-bold text-marinho sm:text-2xl">
                Roteiro dia a dia no seu celular
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-marinho-suave">
                Cada manhã você vê o passeio do dia, a maré e o veículo confirmado. Em dia de maré tardia, a manhã fica livre;
                após o catamarã, a tarde segue tranquila.
              </p>
              <Button asChild variant="conversao" size="grande" className="mt-5 w-full sm:w-auto">
                <Link href={`${CAMINHO_PLANEJADOR_INTELIGENTE}?polo=joao-pessoa-pb&cidade=joao-pessoa-pb`}>
                  Testar o gerador de roteiro
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Seção 5 — FAQ */}
        <section className="border-t border-borda bg-fundo py-12 sm:py-16" aria-labelledby="faq-ancora">
          <div className="area-conteudo max-w-3xl">
            <h2 id="faq-ancora" className="font-titulo text-xl font-bold text-marinho sm:text-2xl">
              Pergunte ao especialista local
            </h2>
            <p className="mt-1 text-sm text-marinho-suave">Toque em uma pergunta para abrir a resposta.</p>
            <div className="mt-5">
              <FaqAncoraJp itens={LAYOUT_ANCORA_JP.faqsVisiveis} />
            </div>
          </div>
        </section>

        {/* Seção 6 — Pílulas */}
        <section className="bg-white py-12 sm:py-16" aria-labelledby="explore-tema">
          <div className="area-conteudo">
            <h2 id="explore-tema" className="font-titulo text-xl font-bold text-marinho sm:text-2xl">
              Explore João Pessoa por tema
            </h2>
            <div className="mt-6 space-y-6">
              {pilulasSemantica.map((bloco) => (
                <div key={bloco.bloco}>
                  <p className="text-xs font-bold uppercase tracking-wide text-marinho-suave">{bloco.bloco}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {bloco.itens.map((pilula) => (
                      <li key={pilula.rotulo}>
                        <Link
                          href={`${CAMINHO_DO_ESPECIALISTA}/${pilula.slug}`}
                          className="cartao-solar-interativo inline-flex min-h-11 items-center rounded-full bg-fundo px-4 py-2 text-xs font-semibold text-marinho ring-1 ring-borda hover:bg-menta-claro"
                        >
                          {pilula.rotulo}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <p className="sr-only" aria-hidden>
          {ANCORA_JP_TERMOS.clusters.flatMap((c) => c.termos).join(" ")}
        </p>
      </main>
      <Rodape />
    </>
  );
}