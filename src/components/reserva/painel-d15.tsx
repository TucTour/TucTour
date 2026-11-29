"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FastForward,
  Info,
  MessageCircle,
  Plane,
  PlayCircle,
  RotateCcw,
  Send,
} from "lucide-react";

import { VideoEmocional, type CenaDoVideo } from "@/components/roteiro/video-emocional";
import { Button } from "@/components/ui/button";
import { NOMES_DAS_LOJAS, afiliadosConfigurados } from "@/lib/afiliados";
import { converterTextoEmData, formatarDataLonga, hojeEmTexto } from "@/lib/datas";
import type { Reserva } from "@/lib/fechamento";
import { buscarPoloPorId } from "@/lib/polos";
import { lerD15Salvo, salvarD15, type EstadoSalvoDoD15 } from "@/lib/reservas-salvas";
import {
  DIAS_DE_ANTECEDENCIA_DO_D15,
  compraTardiaParaOD15,
  diaDaCompraIso,
  diaPrevistoDoDisparo,
  linksDeCompra,
  mensagemDoD15,
  montarChecklist,
  situacaoDoD15,
} from "@/lib/video-d15";
import { cn } from "@/lib/utils";

/*
  PAINEL DO VÍDEO D-15 (15 dias antes da viagem)
  Mostra: quando o vídeo sai, o vídeo em si, a mensagem do WhatsApp e o checklist com os botões de
  compra do Mercado Livre e da Amazon. O simulador deixa você ver o disparo automático sem esperar.
*/

function dataBonita(iso: string): string {
  return formatarDataLonga(converterTextoEmData(iso));
}

export function PainelD15({ reserva }: { reserva: Reserva }) {
  // Este componente só aparece depois que a página abriu no navegador, então já pode ler o dia de hoje e o que foi simulado.
  const [estado, setEstado] = useState<EstadoSalvoDoD15>(
    () => lerD15Salvo(reserva.codigoVoucher) ?? { enviadoEmIso: null, hojeSimuladoIso: null },
  );
  const [hojeReal] = useState(hojeEmTexto);

  const hoje = estado.hojeSimuladoIso ?? hojeReal;
  const situacao = situacaoDoD15(reserva, hoje, estado.enviadoEmIso !== null);
  const diaDoDisparo = diaPrevistoDoDisparo(reserva);
  const tardia = compraTardiaParaOD15(reserva);

  const checklist = useMemo(() => montarChecklist(reserva), [reserva]);
  const mensagem = useMemo(() => mensagemDoD15(reserva, checklist), [reserva, checklist]);
  const polo = buscarPoloPorId(reserva.poloId);
  const nomes = reserva.nomeConjuge ? `${reserva.nomeTurista.split(" ")[0]} e ${reserva.nomeConjuge}` : reserva.nomeTurista;

  const cenas: CenaDoVideo[] = useMemo(
    () =>
      checklist.itens.map((item, indice) => ({
        id: item.id,
        foto: polo?.imagem ?? "/imagens/polo-joao-pessoa.jpg",
        rotulo: `Item ${indice + 1} de ${checklist.itens.length}`,
        titulo: `${item.emoji} ${item.nome}`,
        legenda: item.motivo,
      })),
    [checklist, polo],
  );

  function mudar(novo: EstadoSalvoDoD15) {
    setEstado(novo);
    salvarD15(reserva.codigoVoucher, novo);
  }

  const etapas = [
    { icone: CreditCard, titulo: "Pagamento", data: diaDaCompraIso(reserva), feita: true },
    {
      icone: Send,
      titulo: tardia ? "Disparo imediato" : `D-${DIAS_DE_ANTECEDENCIA_DO_D15}: disparo`,
      data: diaDoDisparo,
      feita: situacao.tipo === "enviado" || situacao.tipo === "viagem-passou",
    },
    { icone: Plane, titulo: "Check-in", data: reserva.dataCheckinIso, feita: hoje >= reserva.dataCheckinIso },
  ];

  const configurado = afiliadosConfigurados();

  return (
    <div className="space-y-8">
      {/* Linha do tempo de 3 passos */}
      <ol className="grid gap-3 sm:grid-cols-3" aria-label="Quando o vídeo D-15 é enviado">
        {etapas.map(({ icone: Icone, titulo, data, feita }) => (
          <li
            key={titulo}
            className={cn("flex items-center gap-3 rounded-2xl p-4 ring-1", feita ? "bg-menta-claro ring-menta/40" : "bg-white ring-borda")}
          >
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", feita ? "bg-menta text-marinho" : "bg-borda text-marinho-suave")}>
              {feita ? <CheckCircle2 className="size-5" aria-hidden /> : <Icone className="size-5" aria-hidden />}
            </span>
            <div>
              <p className="font-extrabold text-marinho">{titulo}</p>
              <p className="text-sm text-marinho-suave">{dataBonita(data)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="rounded-2xl bg-white p-4 text-sm ring-1 ring-borda">
        <p className="font-extrabold text-marinho">Hoje (simulado): {dataBonita(hoje)}</p>
        {situacao.tipo === "agendado" && (
          <p className="mt-1 text-marinho">
            O vídeo está <strong>agendado</strong>: o robô envia no WhatsApp {reserva.whatsappTurista}{" "}
            {situacao.diasParaODisparo === 1 ? "amanhã" : `em ${situacao.diasParaODisparo} dias`}, no dia {dataBonita(diaDoDisparo)}.
          </p>
        )}
        {situacao.tipo === "na-hora" && (
          <p className="mt-1 font-semibold text-coral-escuro">
            Chegou a hora! {tardia ? "A compra foi feita com menos de 15 dias da viagem, então o vídeo sai logo após o pagamento." : "Faltam 15 dias ou menos para o check-in."}
          </p>
        )}
        {situacao.tipo === "enviado" && estado.enviadoEmIso && (
          <p className="mt-1 font-semibold text-menta-escuro">Vídeo enviado em {dataBonita(estado.enviadoEmIso)}.</p>
        )}
        {situacao.tipo === "viagem-passou" && <p className="mt-1 text-marinho">A viagem já começou: o vídeo não é mais enviado.</p>}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Vídeo */}
        <div className="min-w-0">
          <p className="mb-2 flex items-center gap-2 font-extrabold text-marinho">
            <PlayCircle className="size-5 text-menta-escuro" aria-hidden /> O vídeo que o turista recebe
          </p>
          <VideoEmocional
            nomesDoCasal={nomes}
            destino={reserva.poloNome}
            cenas={cenas}
            rotuloDaAbertura={`Faltam ${DIAS_DE_ANTECEDENCIA_DO_D15} dias`}
            legendaDaAbertura={`Checklist de bagagem para ${reserva.poloNome}`}
            legendaDoEncerramento="Boa viagem! Sua mala está pronta 🧳"
          />
          <p className="mt-2 text-xs text-marinho-suave">
            Prévia animada feita na hora com o checklist do destino. O arquivo de vídeo final (MP4 com locução) será gerado em uma etapa futura.
          </p>
        </div>

        {/* WhatsApp */}
        <div className="min-w-0">
          <p className="mb-2 flex items-center gap-2 font-extrabold text-marinho">
            <MessageCircle className="size-5 text-menta-escuro" aria-hidden /> Mensagem no WhatsApp do turista
          </p>
          <div className="rounded-3xl bg-[#e7efe9] p-4 ring-1 ring-borda" aria-live="polite">
            {situacao.tipo === "enviado" ? (
              <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-white p-3 shadow-sm">
                <div className="mb-2 flex items-center gap-2 rounded-xl bg-marinho px-3 py-2 text-white">
                  <PlayCircle className="size-6 text-menta" aria-hidden />
                  <span className="text-sm font-bold">Vídeo D-15 · checklist de bagagem</span>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-marinho">{mensagem}</p>
                <p className="mt-2 text-right text-xs text-marinho-suave">Enviado em {estado.enviadoEmIso && dataBonita(estado.enviadoEmIso)}</p>
              </div>
            ) : (
              <p className="py-10 text-center text-sm font-semibold text-marinho-suave">
                A mensagem ainda não foi enviada. Use o simulador abaixo para ver o disparo automático.
              </p>
            )}
          </div>

          <div className="mt-4 rounded-2xl border-2 border-dashed border-menta/50 bg-menta-claro/50 p-4">
            <p className="text-sm font-bold text-marinho">Simulador do disparo automático</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {situacao.tipo === "agendado" && (
                <Button type="button" variant="contorno" size="pequeno" onClick={() => mudar({ ...estado, hojeSimuladoIso: diaDoDisparo })}>
                  <FastForward className="size-4" aria-hidden /> Avançar para o dia do disparo
                </Button>
              )}
              {situacao.tipo === "na-hora" && (
                <Button type="button" variant="acao" size="pequeno" onClick={() => mudar({ ...estado, enviadoEmIso: hoje })}>
                  <Send className="size-4" aria-hidden /> Rodar a rotina do robô agora
                </Button>
              )}
              {(estado.enviadoEmIso !== null || estado.hojeSimuladoIso !== null) && (
                <Button type="button" variant="fantasma" size="pequeno" onClick={() => mudar({ enviadoEmIso: null, hojeSimuladoIso: null })}>
                  <RotateCcw className="size-4" aria-hidden /> Recomeçar
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Checklist com os botões de afiliados */}
      <div>
        <h3 className="text-xl font-extrabold text-marinho">
          Checklist oficial: {checklist.titulo}
        </h3>
        <p className="mt-1 text-sm text-marinho-suave">
          Itens do destino {reserva.poloNome} e dos passeios que você reservou. Toque na loja para ver as opções.
        </p>

        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {checklist.itens.map((item) => (
            <li key={item.id} className="rounded-2xl bg-white p-4 ring-1 ring-borda">
              <p className="flex items-start gap-2 font-extrabold text-marinho">
                <span className="text-2xl leading-none" aria-hidden>
                  {item.emoji}
                </span>
                {item.nome}
              </p>
              <p className="mt-1 text-sm text-marinho-suave">{item.motivo}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {linksDeCompra(item).map((link) => (
                  <a
                    key={link.loja}
                    href={link.endereco}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    aria-label={`${item.nome} no ${NOMES_DAS_LOJAS[link.loja]} (abre em outra aba)`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-borda bg-fundo px-3 py-1.5 text-sm font-bold text-marinho transition-colors hover:border-menta hover:bg-menta-claro"
                  >
                    {NOMES_DAS_LOJAS[link.loja]} <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-white p-4 text-xs text-marinho-suave ring-1 ring-borda">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <div>
            <p>
              Alguns links são de afiliados: o Bora Viajar! pode ganhar uma pequena comissão, sem custo extra para você.
            </p>
            {!configurado && (
              <p className="mt-1 font-semibold">
                Demonstração: as contas de afiliado do Mercado Livre e da Amazon ainda não foram conectadas. Por isso estes
                links levam à busca normal da loja, sem comissão.
              </p>
            )}
          </div>
        </div>
      </div>

      <p className="flex items-center gap-2 text-xs text-marinho-suave">
        <CalendarCheck className="size-4" aria-hidden /> Campo da reserva: <code>video_d15_checklist_enviado</code> ={" "}
        <strong>{estado.enviadoEmIso ? "VERDADEIRO" : "FALSO"}</strong>
      </p>
    </div>
  );
}
