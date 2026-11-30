"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Clock, Info, MapPinned, PauseCircle, Waves } from "lucide-react";

import { BotaoTrocarFoto, CampoEditavel, useEdicaoFacil } from "@/components/guia/edicao-facil";
import { SeletorDataPasseios } from "@/components/guia/seletor-data-passeios";
import type { EdicaoDePasseio } from "@/lib/edicoes-do-guia";
import type { Guia, Passeio } from "@/lib/guias-demo";
import { certificadoVigenteNaData } from "@/lib/guias-demo";
import { inicioDoDia } from "@/lib/datas";
import { descreverEsforco } from "@/lib/motor-roteiro";
import { PrecoDorPasseio } from "@/components/guia/preco-dor-passeio";
import { cidadeUsaSeedTarifarioJp, montarPrecoExibicaoPasseioJp } from "@/lib/engenharia-tarifaria-jp";
import { calcularPrecoFinal, formatarMoeda, TAXA_LINK_DA_BIO_PROPRIO } from "@/lib/precos";
import { descobrirTemporada, type Temporada } from "@/lib/temporadas";
import { cn } from "@/lib/utils";

/*
  PASSEIOS E PREÇOS POR DATA
  O turista escolhe uma data (ou usa a de hoje) e o sistema calcula o preço certo
  para aquela data (por estado), sem exibir o nome da temporada na tela.
  Preço exibido = valor líquido do guia + 12% (passeio do próprio anfitrião no Link da Bio).
*/

function assinarNada() {
  return () => {};
}

function converterTextoDeDataHtml(texto: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  const [ano, mes, dia] = texto.split("-").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return Number.isNaN(data.getTime()) ? null : data;
}

export function PasseiosGuia({ guia, passeios }: { guia: Guia; passeios: Passeio[] }) {
  const [dataEscolhida, setDataEscolhida] = useState("");
  const { ativo: modoEdicaoAtivo, atualizar } = useEdicaoFacil();

  /** Modo Edição Fácil: guarda a mudança de texto de um passeio (preços NÃO são editáveis aqui). */
  function editarPasseio(idDoPasseio: string, mudanca: EdicaoDePasseio) {
    atualizar((anterior) => ({
      ...anterior,
      passeios: {
        ...anterior.passeios,
        [idDoPasseio]: { ...anterior.passeios?.[idDoPasseio], ...mudanca },
      },
    }));
  }

  const hojeEmMilissegundos = useSyncExternalStore(
    assinarNada,
    () => inicioDoDia(new Date()).getTime(),
    () => null,
  );
  const hoje = hojeEmMilissegundos === null ? null : new Date(hojeEmMilissegundos);

  const dataEmUso = converterTextoDeDataHtml(dataEscolhida) ?? hoje;
  const temporadaAtual: Temporada | null = dataEmUso ? descobrirTemporada(dataEmUso, guia.uf) : null;
  const agendaPausada = dataEmUso ? !certificadoVigenteNaData(guia, dataEmUso) : false;
  const mostrarSeloHoje =
    hoje !== null &&
    dataEmUso !== null &&
    dataEscolhida === "" &&
    inicioDoDia(dataEmUso).getTime() === hoje.getTime();

  const mostrarDorJp = cidadeUsaSeedTarifarioJp(null, guia.poloId);

  return (
    <section id="passeios" aria-labelledby="titulo-passeios" className="scroll-mt-28 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <header className="border-b border-borda/70 pb-5 sm:pb-6">
          <h2
            id="titulo-passeios"
            className="text-2xl font-extrabold tracking-tight text-marinho sm:text-3xl"
          >
            Passeios
          </h2>
          <div className="mt-3 w-full sm:mt-4 sm:max-w-xl">
            <SeletorDataPasseios
              valorCampo={dataEscolhida}
              dataExibida={dataEmUso}
              mostrarSeloHoje={mostrarSeloHoje}
              aoMudar={setDataEscolhida}
            />
          </div>
        </header>

        {agendaPausada && (
          <p className="mt-5 flex gap-2 rounded-xl bg-coral-claro p-3 text-sm text-marinho lg:mt-6">
            <PauseCircle className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden />
            A agenda de {guia.nomeFantasia} está pausada para esta data porque o certificado
            Cadastur vence em {guia.validadeCertificado} (trava legal da Lei 8.623/93).
          </p>
        )}

        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:mt-8 lg:grid-cols-3">
          {passeios.map((passeio) => {
            const esforco = descreverEsforco(passeio.nivelEsforco);
            const rotuloPreco =
              passeio.modalidade === "privativo" ? "Por veículo" : "Por pessoa";
            const exibicaoJp =
              mostrarDorJp && temporadaAtual != null
                ? montarPrecoExibicaoPasseioJp({
                    passeioId: passeio.id,
                    degrau: 1,
                    viaLinkDaBio: true,
                    ehDoAnfitriao: passeio.guiaId === guia.id,
                    temporada: temporadaAtual,
                    multiplicador: 1,
                  })
                : null;

            const precoNaData =
              temporadaAtual != null
                ? exibicaoJp
                  ? formatarMoeda(exibicaoJp.pagoUnitario)
                  : formatarMoeda(
                      calcularPrecoFinal(
                        passeio.valoresLiquidos[temporadaAtual],
                        TAXA_LINK_DA_BIO_PROPRIO,
                      ),
                    )
                : null;

            return (
              <li
                key={passeio.id}
                className="cartao-solar-interativo flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[5/3]">
                  <Image
                    src={passeio.fotos[0]}
                    alt={`Foto do passeio: ${passeio.titulo}`}
                    fill
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-marinho shadow">
                    {passeio.modalidade === "privativo"
                      ? `Privativo · até ${passeio.capacidade} pessoas`
                      : `Compartilhado · ${passeio.capacidade} vagas`}
                  </span>
                  {modoEdicaoAtivo && (
                    <BotaoTrocarFoto
                      className="absolute bottom-3 right-3"
                      aoEscolher={(foto) =>
                        atualizar((anterior) => ({
                          ...anterior,
                          passeios: {
                            ...anterior.passeios,
                            [passeio.id]: { ...anterior.passeios?.[passeio.id], foto },
                          },
                        }))
                      }
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-base font-extrabold text-marinho sm:text-lg">
                    <CampoEditavel
                      valor={passeio.titulo}
                      rotulo="o nome do passeio"
                      aoSalvar={(texto) => editarPasseio(passeio.id, { titulo: texto })}
                    />
                  </h3>
                  <div className="mt-1 text-sm text-marinho-suave">
                    <CampoEditavel
                      como="p"
                      multilinha
                      valor={passeio.resumo}
                      rotulo="a descrição do passeio"
                      aoSalvar={(texto) => editarPasseio(passeio.id, { resumo: texto })}
                    />
                  </div>

                  <ul className="mt-3 space-y-1.5 text-sm text-marinho">
                    <li className="flex items-center gap-2">
                      <Clock className="size-4 text-menta-escuro" aria-hidden />
                      Saída {passeio.dependeMareBaixa ? "conforme a maré baixa" : passeio.horarioSaida}
                      {!passeio.dependeMareBaixa && ` · volta ${passeio.horarioRetorno}`}
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPinned className="size-4 text-menta-escuro" aria-hidden />
                      {passeio.tipoEmbarque === "hotel"
                        ? "Busca gratuita no seu hotel"
                        : "Ponto de encontro fixo no mapa"}
                    </li>
                    {passeio.dependeMareBaixa && (
                      <li className="flex items-center gap-2">
                        <Waves className="size-4 text-menta-escuro" aria-hidden />
                        Só nos dias de maré baixa (até 0,3 m)
                      </li>
                    )}
                  </ul>

                  {modoEdicaoAtivo ? (
                    <div className="mt-3 text-xs text-marinho">
                      <span className="mb-1 block font-bold text-marinho-suave">
                        Paradas (separe por vírgula):
                      </span>
                      <CampoEditavel
                        valor={passeio.paradas.join(", ")}
                        rotulo="as paradas do passeio"
                        aoSalvar={(texto) =>
                          editarPasseio(passeio.id, {
                            paradas: texto
                              .split(/[,;\n]/)
                              .map((parada) => parada.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </div>
                  ) : (
                    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Paradas">
                      {passeio.paradas.map((parada) => (
                        <li
                          key={parada}
                          className="rounded-full bg-menta-claro px-2.5 py-1 text-xs font-semibold text-marinho"
                        >
                          {parada}
                        </li>
                      ))}
                    </ul>
                  )}

                  <p
                    className={cn(
                      "mt-3 inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-bold",
                      esforco.cor === "alto" && "bg-coral-claro text-coral-escuro",
                      esforco.cor === "medio" && "bg-dourado/30 text-marinho",
                      esforco.cor === "leve" && "bg-menta-claro text-menta-escuro",
                    )}
                  >
                    {esforco.rotulo}
                  </p>

                  <div className="mt-auto border-t border-borda pt-3">
                    {mostrarDorJp ? (
                      <PrecoDorPasseio
                        passeioId={passeio.id}
                        viaLinkDaBio
                        degrau={1}
                        ehDoAnfitriao={passeio.guiaId === guia.id}
                        className="mt-1"
                      />
                    ) : (
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-marinho-suave">
                            {rotuloPreco}
                          </p>
                          <p className="text-2xl font-extrabold tabular-nums text-marinho">
                            {precoNaData ?? "..."}
                          </p>
                        </div>
                        <p className="max-w-[7.5rem] text-right text-[10px] leading-snug text-marinho-suave">
                          Valor para a data escolhida
                        </p>
                      </div>
                    )}
                    {mostrarDorJp && precoNaData && (
                      <p className="mt-2 text-[10px] text-marinho-suave">
                        Na data escolhida (avulso no catálogo):{" "}
                        <strong className="text-marinho">{precoNaData}</strong>
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 flex gap-2 text-xs leading-relaxed text-marinho-suave">
          <Info className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
          O preço já inclui uma taxa de conveniência de 12% (tecnologia, seguro de substituição às
          06h30 e roteiro inteligente). {guia.nomeFantasia} recebe 100% do valor combinado dele.
        </p>
      </div>
    </section>
  );
}
