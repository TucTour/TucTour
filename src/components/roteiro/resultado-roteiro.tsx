"use client";

import Link from "next/link";
import { CalendarDays, CreditCard, Heart, Info, MapPin, Pencil, Users, Wallet } from "lucide-react";

import { Cabecalho } from "@/components/cabecalho";
import { CabecalhoGuia } from "@/components/guia/cabecalho-guia";
import { EstadoVazioViagem } from "@/components/layout/estado-vazio-viagem";
import { FaixaTituloPagina } from "@/components/layout/faixa-titulo-pagina";
import { Rodape } from "@/components/rodape";
import { Button } from "@/components/ui/button";
import { AcoesDoVideo } from "@/components/roteiro/acoes-do-video";
import { DiaDoRoteiroCartao } from "@/components/roteiro/dia-do-roteiro";
import { CompositorRoteiroResultado } from "@/components/roteiro/compositor-roteiro-resultado";
import { PainelDuploCorteJp } from "@/components/fechamento/painel-duplo-corte-jp";
import { SeloClimaAguaJp } from "@/components/fechamento/selo-clima-agua-jp";
import { LinhaDeVantagemDaBio } from "@/components/roteiro/linha-de-vantagem-da-bio";
import { cidadeUsaSeedTarifarioJp } from "@/lib/engenharia-tarifaria-jp";
import { VideoEmocional, type CenaDoVideo } from "@/components/roteiro/video-emocional";
import { formatarDataCurta } from "@/lib/datas";
import { formatarAlturaDaMare, formatarMinutosComoHorario } from "@/lib/mares";
import { formatarMoeda } from "@/lib/precos";
import { NOMES_DAS_TEMPORADAS } from "@/lib/temporadas";
import { useRoteiroDoEndereco } from "@/lib/usar-roteiro";

/*
  TELA DE RESULTADO DO ROTEIRO MULTI-GUIA (4 a 5 dias)
  Ordem: cronograma + compositor de vendas, valores e fechamento; vídeo e selos no final (opcional).
*/
export function ResultadoRoteiro() {
  const { entrada, roteiro, textoDosParametros } = useRoteiroDoEndereco();

  if (!entrada || !roteiro) {
    return (
      <EstadoVazioViagem
        emoji="🧭"
        titulo="Não encontramos os dados desta viagem"
        descricao="O link pode estar incompleto. Responda o questionário rapidinho e montamos o seu roteiro."
      />
    );
  }

  const { anfitriao } = entrada;
  const nomes = [entrada.nomeContratante.trim(), entrada.nomeAcompanhante.trim()].filter(Boolean);
  const nomesDoCasal = nomes.length > 1 ? `${nomes[0]} & ${nomes[1]}` : (nomes[0] ?? "Vocês");
  const nomeDoDestino = `${entrada.polo.nome}/${entrada.polo.uf}`;
  const tarifaJp = cidadeUsaSeedTarifarioJp(null, entrada.polo.id);
  const viaLinkDaBio = Boolean(anfitriao);
  const mesPrimeiroPasseio = (roteiro.dias[0]?.data ?? entrada.entrada).getMonth() + 1;
  const algumPasseioMar = roteiro.dias.some((dia) => dia.passeio.dependeMareBaixa);

  const cenas: CenaDoVideo[] = roteiro.dias.map((dia) => ({
    id: dia.passeio.id,
    foto: dia.passeio.fotos[0],
    rotulo: `Dia ${dia.numero} · ${formatarDataCurta(dia.data)}`,
    titulo: dia.passeio.titulo.split(" - ")[0],
    legenda: dia.mare?.ehIdeal
      ? `Maré baixa de ${formatarAlturaDaMare(dia.mare.alturaEmMetros)} às ${formatarMinutosComoHorario(dia.mare.minutoDoDia)}`
      : `com ${dia.guia.nomeFantasia}`,
  }));

  const enderecoParaEditar = anfitriao ? `/@${anfitriao.handle}#planejar` : "/#planejar";

  return (
    <>
      {anfitriao ? <CabecalhoGuia nomeDoGuia={anfitriao.nomeFantasia} /> : <Cabecalho />}

      <main className="flex-1">
        <FaixaTituloPagina
          tom="branco"
          rotulo={`Roteiro Multi-Guia · ${roteiro.dias.length} ${roteiro.dias.length === 1 ? "dia" : "dias"} de passeio`}
          titulo={
            <>
              {nomes.length > 0 ? `O roteiro de ${nomesDoCasal}` : "O seu roteiro"} em {nomeDoDestino}
            </>
          }
          abaixo={
            <>
            <ul className="flex flex-wrap gap-2 text-sm font-semibold text-marinho">
              <li className="inline-flex items-center gap-1.5 rounded-full bg-fundo px-3 py-1.5 ring-1 ring-borda">
                <CalendarDays className="size-4 text-menta-escuro" aria-hidden />
                {formatarDataCurta(entrada.entrada)} → {formatarDataCurta(entrada.saida)}
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-fundo px-3 py-1.5 ring-1 ring-borda">
                <Users className="size-4 text-menta-escuro" aria-hidden />
                {entrada.pessoas} {entrada.pessoas === 1 ? "pessoa" : "pessoas"}
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-fundo px-3 py-1.5 ring-1 ring-borda">
                {entrada.formato === "privativo" ? "🔒 Privativo" : "✨ Mix Inteligente"}
              </li>
              {entrada.hotel && (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-fundo px-3 py-1.5 ring-1 ring-borda">
                  <MapPin className="size-4 text-menta-escuro" aria-hidden />
                  {entrada.hotel}
                </li>
              )}
              {anfitriao && (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-dourado/30 px-3 py-1.5">
                  🧭 Montado com {anfitriao.nomeFantasia}
                </li>
              )}
            </ul>

            </>
          }
        />

        {/* Dia a dia + compositor de vendas na lateral */}
        <section aria-labelledby="titulo-dias" className="bg-fundo">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <h2 id="titulo-dias" className="text-2xl font-extrabold text-marinho sm:text-3xl">
              Dia a dia da viagem
            </h2>

            <div className="mt-6 lg:grid lg:items-start lg:gap-8 lg:grid-cols-[1fr_minmax(17rem,22rem)]">
              <div className="space-y-6">
                {roteiro.dias.map((dia) => (
                  <DiaDoRoteiroCartao
                    key={dia.numero}
                    dia={dia}
                    selosDoDia={[]}
                    hotel={entrada.hotel}
                    nomeDoAnfitriao={anfitriao?.nomeFantasia ?? null}
                    compacto
                  />
                ))}
              </div>

              {(tarifaJp || entrada.anfitriao) && (
                <div className="mt-8 lg:mt-0 lg:sticky lg:top-24">
                  <CompositorRoteiroResultado
                    layout="barra-vendas"
                    entrada={entrada}
                    passeioIdsIniciais={
                      entrada.passeioIdsPreferidos?.length
                        ? entrada.passeioIdsPreferidos
                        : roteiro.dias.map((dia) => dia.passeio.id)
                    }
                    textoDosParametros={textoDosParametros}
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Resumo de valores */}
        <section aria-labelledby="titulo-valores" className="bg-white">
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <h2 id="titulo-valores" className="flex items-center gap-2 text-2xl font-extrabold text-marinho sm:text-3xl">
              <Wallet className="size-7 text-menta-escuro" aria-hidden />
              Resumo dos valores
            </h2>
            {roteiro.engenhariaTarifariaJp && (
              <p className="mt-2 text-sm font-semibold text-menta-escuro">
                Tarifa ativa: {roteiro.engenhariaTarifariaJp.rotuloDegrau} (catálogo oficial João Pessoa)
              </p>
            )}
            {tarifaJp && (
              <PainelDuploCorteJp
                quantidadeDias={roteiro.dias.length}
                viaLinkDaBio={viaLinkDaBio}
                totalMotor={roteiro.totais.totalPagoTurista}
                passeioIds={roteiro.dias.map((dia) => dia.passeio.id)}
                className="mt-4"
              />
            )}
            {tarifaJp && algumPasseioMar && <SeloClimaAguaJp mesCalendario={mesPrimeiroPasseio} className="mt-4" />}
            <ul className="mt-5 divide-y divide-borda rounded-3xl ring-1 ring-borda">
              {roteiro.dias.map((dia) => (
                <li key={dia.numero} className="flex items-start justify-between gap-4 px-5 py-3 text-sm">
                  <span>
                    <span className="font-bold text-marinho">
                      Dia {dia.numero} · {dia.passeio.titulo.split(" - ")[0]}
                    </span>
                    <span className="block text-xs text-marinho-suave">
                      {NOMES_DAS_TEMPORADAS[dia.temporada]} · com {dia.guia.nomeFantasia}
                    </span>
                  </span>
                  <span className="shrink-0 font-extrabold text-marinho">
                    {formatarMoeda(dia.divisao.totalPagoTurista)}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-4 rounded-b-3xl bg-menta-claro px-5 py-4">
                <span className="font-extrabold text-marinho">Total do roteiro</span>
                <span className="text-2xl font-extrabold text-marinho">
                  {formatarMoeda(roteiro.totais.totalPagoTurista)}
                </span>
              </li>
            </ul>
            <p className="mt-3 flex gap-2 text-xs leading-relaxed text-marinho-suave">
              <Info className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
              Preço final, sem surpresas: já inclui a taxa de tecnologia, o seguro de substituição às
              06h30 e o roteiro inteligente. Os guias recebem 100% do valor combinado deles.
            </p>
            <LinhaDeVantagemDaBio
              dias={roteiro.dias}
              nomeDoAnfitriao={anfitriao?.nomeFantasia ?? null}
              viaLinkDaBio={viaLinkDaBio}
              className="mt-2"
            />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="conversao" size="grande" className="flex-1">
                <Link href={`/fechamento?${textoDosParametros}`}>
                  <CreditCard />
                  Garantir nossas datas
                </Link>
              </Button>
              <Button asChild variant="contorno" size="grande" className="flex-1">
                <Link href={enderecoParaEditar}>
                  <Pencil />
                  Mudar minhas respostas
                </Link>
              </Button>
            </div>

            {roteiro.avisos.length > 0 && (
              <details className="mt-5 rounded-xl border border-borda bg-fundo px-4 py-3">
                <summary className="cursor-pointer list-none text-sm font-semibold text-marinho-suave marker:content-none [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <Info className="size-4 shrink-0 text-menta-escuro" aria-hidden />
                    Avisos sobre maré e datas (opcional)
                  </span>
                </summary>
                <ul className="mt-3 space-y-2 border-t border-borda pt-3">
                  {roteiro.avisos.map((aviso) => (
                    <li key={aviso} className="text-xs leading-relaxed text-marinho-suave">
                      {aviso}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </section>

        {/* Vídeo + selos — apoio opcional, após fechar o pacote */}
        <section id="video" aria-labelledby="titulo-video" className="scroll-mt-28 border-t border-borda bg-fundo">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
            <p className="text-xs font-bold uppercase tracking-wide text-marinho-suave">Opcional</p>
            <div className="mt-2 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
              <div>
                <h2 id="titulo-video" className="font-titulo text-xl font-semibold text-marinho sm:text-2xl">
                  Prévia em vídeo para compartilhar
                </h2>
                <p className="mt-1 mb-4 text-sm text-marinho-suave">
                  Se quiser mandar para quem viaja junto, rodamos um clipe rápido com o nome de vocês e as fotos dos dias.
                </p>
                <VideoEmocional nomesDoCasal={nomesDoCasal} destino={nomeDoDestino} cenas={cenas} />
                <p className="mt-2 text-xs text-marinho-suave">
                  Prévia animada. O arquivo final para o WhatsApp chega na versão completa do produto.
                </p>
                <AcoesDoVideo
                  destino={nomeDoDestino}
                  nomeDoConjuge={entrada.perfil === "casal" ? entrada.nomeAcompanhante : ""}
                  totalPagoTurista={roteiro.totais.totalPagoTurista}
                  quantidadeDeDias={roteiro.dias.length}
                  enderecoDoFechamento={`/fechamento?${textoDosParametros}`}
                />
              </div>

              <div>
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-marinho">
                  <Heart className="size-5 text-coral" aria-hidden />
                  Por que montamos assim
                </h3>
                {roteiro.selos.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {roteiro.selos.map((selo) => (
                      <li
                        key={selo.id}
                        className="flex gap-2 rounded-xl bg-white px-3 py-2.5 text-sm leading-relaxed text-marinho ring-1 ring-borda"
                      >
                        <span className="shrink-0 text-lg" aria-hidden>
                          {selo.emoji}
                        </span>
                        <span>
                          <span className="text-[10px] font-bold uppercase text-menta-escuro">Dia {selo.diaNumero}</span>
                          <span className="mt-0.5 block">{selo.texto}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-xl bg-white p-3 text-sm text-marinho-suave ring-1 ring-borda">
                    O ritmo do roteiro já ficou equilibrado com as experiências que você escolheu.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Rodape />
    </>
  );
}
