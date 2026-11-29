"use client";

import { useState } from "react";
import { CalendarPlus, Download, ExternalLink, MapPin, Smartphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  baixarArquivoIcs,
  executorComContato,
  gerarArquivoIcs,
  linkDoGoogleAgenda,
  montarEventos,
  nomeDoArquivoIcs,
  type DonoDaAgenda,
  type SubstituicoesAprovadas,
} from "@/lib/calendario";
import type { Reserva } from "@/lib/fechamento";
import { formatarMoeda } from "@/lib/precos";

/*
  PAINEL DA AGENDA (SPEC.md, Seção 3.2, item 1)
  Baixar o arquivo .ics (Google Calendar e Apple Calendar), adicionar cada dia ao Google Agenda e ver
  como o evento aparece na agenda do guia, com os títulos padronizados.
*/

type Propriedades = {
  reserva: Reserva;
  substituicoes: SubstituicoesAprovadas;
};

export function PainelDeAgenda({ reserva, substituicoes }: Propriedades) {
  const [aviso, setAviso] = useState<string | null>(null);

  const eventosDoTurista = montarEventos(reserva, { tipo: "turista" }, substituicoes);

  // Guias que executam algum dia (já considerando as substituições das 06:30).
  const guiasDaViagem = Array.from(
    new Map(
      reserva.itens.map((item) => {
        const executor = executorComContato(item, substituicoes);
        return [executor.guiaId, executor.nomeFantasia] as const;
      }),
    ),
  );

  function baixar(dono: DonoDaAgenda) {
    try {
      baixarArquivoIcs(nomeDoArquivoIcs(reserva, dono), gerarArquivoIcs(reserva, dono, substituicoes));
      setAviso(null);
    } catch {
      setAviso("Não consegui gerar o arquivo da agenda neste navegador. Tente adicionar cada dia pelo link do Google Agenda.");
    }
  }

  const houveSubstituicao = Object.values(substituicoes).some(Boolean);

  return (
    <div className="space-y-8">
      {/* Agenda do turista */}
      <div>
        <h3 className="text-lg font-extrabold text-marinho">Agenda do turista</h3>
        <p className="mt-1 text-sm text-marinho-suave">
          Um arquivo com todos os dias, que abre no Google Calendar, no Apple Calendar (iPhone e Mac) e no Outlook.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Button type="button" variant="conversao" size="grande" onClick={() => baixar({ tipo: "turista" })}>
            <Download /> Baixar agenda da viagem (.ics)
          </Button>
        </div>
        <p className="mt-2 flex gap-2 text-xs leading-relaxed text-marinho-suave">
          <Smartphone className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
          <span>
            No iPhone: abra o arquivo baixado e toque em &ldquo;Adicionar tudo&rdquo;. No Google Calendar: abra o
            arquivo ou use o botão &ldquo;Google Agenda&rdquo; de cada dia, logo abaixo.
          </span>
        </p>
        {houveSubstituicao && (
          <p className="mt-3 rounded-xl bg-coral-claro p-3 text-sm font-semibold text-marinho">
            A agenda foi atualizada com o guia substituto. Baixe o arquivo de novo: ele atualiza o mesmo evento no seu
            calendário, sem duplicar.
          </p>
        )}

        <ul className="mt-4 space-y-3">
          {eventosDoTurista.map((evento) => (
            <li key={evento.uid} className="rounded-2xl bg-white p-4 ring-1 ring-borda">
              <p className="text-xs font-bold uppercase tracking-wide text-menta-escuro">Dia {evento.numeroDoDia}</p>
              <p className="mt-0.5 font-extrabold leading-snug text-marinho">{evento.titulo}</p>
              <p className="mt-1 flex items-start gap-1.5 text-xs text-marinho-suave">
                <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  {evento.local}{" "}
                  <a
                    href={evento.linkDoMapa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-menta-escuro underline underline-offset-2"
                  >
                    Abrir no Google Maps
                  </a>
                </span>
              </p>
              <a
                href={linkDoGoogleAgenda(evento)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-marinho underline underline-offset-2 hover:text-menta-escuro"
              >
                <CalendarPlus className="size-4" aria-hidden /> Google Agenda
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Agenda dos guias */}
      <div>
        <h3 className="text-lg font-extrabold text-marinho">Agenda de cada guia</h3>
        <p className="mt-1 text-sm text-marinho-suave">
          É assim que o evento aparece na agenda do guia: título com o nome de vocês, hotel com link do Google Maps,
          WhatsApp do turista e o saldo a receber.
        </p>
        <div className="mt-4 space-y-5">
          {guiasDaViagem.map(([guiaId, nomeDoGuia]) => {
            const eventosDoGuia = montarEventos(reserva, { tipo: "guia", guiaId }, substituicoes);
            const saldo = reserva.itens
              .filter((item) => executorComContato(item, substituicoes).guiaId === guiaId)
              .reduce((total, item) => total + item.valorLiquidoGuia, 0);
            return (
              <section key={guiaId} aria-label={`Agenda de ${nomeDoGuia}`} className="rounded-2xl bg-fundo p-4 ring-1 ring-borda">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-extrabold text-marinho">
                    {nomeDoGuia}
                    <span className="ml-2 text-xs font-semibold text-marinho-suave">
                      {eventosDoGuia.length} {eventosDoGuia.length === 1 ? "dia" : "dias"} · saldo {formatarMoeda(saldo)}
                    </span>
                  </p>
                  <Button type="button" variant="contorno" size="pequeno" onClick={() => baixar({ tipo: "guia", guiaId })}>
                    <Download /> Baixar agenda do guia (.ics)
                  </Button>
                </div>
                <ul className="mt-3 space-y-2">
                  {eventosDoGuia.map((evento) => (
                    <li key={evento.uid} className="rounded-xl bg-white p-3 text-sm ring-1 ring-borda">
                      <p className="font-bold leading-snug text-marinho">{evento.titulo}</p>
                      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-marinho-suave">
                        {evento.descricao
                          .split("\n")
                          .filter((linha) => !linha.startsWith("Mapa:"))
                          .join("\n")}
                      </p>
                      <a
                        href={evento.linkDoMapa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-menta-escuro underline underline-offset-2"
                      >
                        <MapPin className="size-3.5" aria-hidden /> Link do Google Maps do embarque
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      {aviso && (
        <p role="alert" className="text-sm font-semibold text-coral">
          {aviso}
        </p>
      )}

      <p className="rounded-2xl bg-dourado/20 p-4 text-sm leading-relaxed text-marinho">
        <strong>Demonstração:</strong> aqui você baixa os arquivos na mão. Na versão final, o Bora Viajar! cria e atualiza
        os eventos sozinho no Google Calendar e no Apple Calendar do turista e do guia, sem ninguém precisar baixar nada.
      </p>
    </div>
  );
}
