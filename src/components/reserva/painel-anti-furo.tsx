"use client";

import {
  AlarmClock,
  BellRing,
  Car,
  CheckCircle2,
  CircleDashed,
  Headset,
  IdCard,
  MapPinned,
  MessageCircle,
  RefreshCcw,
  ShieldCheck,
  Star,
  ThumbsUp,
  TriangleAlert,
  UserCheck,
} from "lucide-react";

import { TextoRico } from "@/components/texto-rico";
import { Button } from "@/components/ui/button";
import { executorComContato, nomeLimpoDoPasseio, type SubstituicoesAprovadas } from "@/lib/calendario";
import { listarFilaDeSubstitutos, type Substituto } from "@/lib/contatos-demo";
import {
  horariosDoDia,
  mensagemDeCheckinDoGuia,
  mensagemDeOfertaAoSubstituto,
  montarAvisoDeLocalizacao,
  montarCardDeEmbarque,
  rotuloDaOrigem,
  type AcaoDoDia,
  type EstadoDoDia,
} from "@/lib/anti-furo";
import { formatarDataCurta } from "@/lib/datas";
import type { ItemDaReserva, Reserva } from "@/lib/fechamento";
import { buscarGuiaPorId } from "@/lib/guias-demo";
import { cn } from "@/lib/utils";

/*
  PAINEL DA LINHA DO TEMPO ANTI-FURO (SPEC.md, Seção 3.2, item 2)
  19:00 check-in com o guia -> 20:00 Card de Embarque -> 06:00 prazo -> 06:01 a 06:30 Motor de Substituição.
  Os botões "Simular" fazem o papel dos guias e do relógio, para você ver o que acontece em cada caso.
*/

type Propriedades = {
  reserva: Reserva;
  estados: Record<number, EstadoDoDia>;
  substituicoes: SubstituicoesAprovadas;
  aoAgir: (numeroDoDia: number, acao: AcaoDoDia) => void;
};

export function filaDeSubstitutosDoItem(item: ItemDaReserva): Substituto[] {
  const titular = buscarGuiaPorId(item.guiaExecutorId);
  return titular ? listarFilaDeSubstitutos(titular) : [];
}

const formatadorDeHorario = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function formatarMomento(data: Date): string {
  return formatadorDeHorario.format(data).replace(/\./g, "");
}

export function PainelAntiFuro({ reserva, estados, substituicoes, aoAgir }: Propriedades) {
  return (
    <div className="space-y-6">
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label="Resumo da linha do tempo">
        {[
          { icone: MessageCircle, hora: "19:00 da véspera", texto: "O Bot pergunta ao guia se o dia de amanhã continua de pé." },
          { icone: IdCard, hora: "20:00 da véspera", texto: "Você recebe o Card de Embarque no WhatsApp, com placa e foto do veículo." },
          { icone: AlarmClock, hora: "06:00 do passeio", texto: "Prazo final para o guia confirmar ou avisar um imprevisto." },
          { icone: RefreshCcw, hora: "06:01 às 06:30", texto: "Sem confirmação? Entra o guia substituto, com o mesmo roteiro e o mesmo preço." },
          { icone: MapPinned, hora: "30 min antes da saída", texto: "Você recebe a localização do guia a caminho, ao vivo, no WhatsApp." },
        ].map(({ icone: Icone, hora, texto }) => (
          <li key={hora} className="rounded-2xl bg-white p-4 ring-1 ring-borda">
            <Icone className="size-6 text-menta-escuro" aria-hidden />
            <p className="mt-2 text-sm font-extrabold text-marinho">{hora}</p>
            <p className="mt-1 text-xs leading-relaxed text-marinho-suave">{texto}</p>
          </li>
        ))}
      </ol>

      <p className="rounded-2xl bg-dourado/20 p-4 text-sm leading-relaxed text-marinho">
        <strong>Como testar:</strong> cada dia abaixo tem um simulador. Clique nos botões marcados com{" "}
        <em>Simular</em> para fazer o papel do guia e do relógio, e veja a substituição acontecer. As mensagens são
        as que o Bot enviaria pelo WhatsApp (nesta demonstração, nada é enviado de verdade).
      </p>

      {reserva.itens.map((item) => (
        <CartaoDoDia
          key={item.numero}
          item={item}
          reserva={reserva}
          estado={estados[item.numero]}
          substituicoes={substituicoes}
          aoAgir={(acao) => aoAgir(item.numero, acao)}
        />
      ))}
    </div>
  );
}

/* ---------------- Um dia ---------------- */

type PassoDaLinha = {
  id: string;
  titulo: string;
  momento: Date;
  detalhe: string;
};

function CartaoDoDia({
  item,
  reserva,
  estado,
  substituicoes,
  aoAgir,
}: {
  item: ItemDaReserva;
  reserva: Reserva;
  estado: EstadoDoDia;
  substituicoes: SubstituicoesAprovadas;
  aoAgir: (acao: AcaoDoDia) => void;
}) {
  const fila = filaDeSubstitutosDoItem(item);
  const horarios = horariosDoDia(item);
  const titular = executorComContato(item, {});
  const executorAtual = executorComContato(item, substituicoes);

  const etapaNumerica = {
    checkin: 0,
    card: 1,
    prazo: 2,
    substituicao: 3,
    aprovacao: 3,
    confirmado: 4,
    substituido: 4,
    "sem-substituto": 3,
  }[estado.etapa];
  const terminou = estado.etapa === "confirmado" || estado.etapa === "substituido";
  const falhou = estado.etapa === "sem-substituto";

  const passos: PassoDaLinha[] = [
    {
      id: "checkin",
      titulo: "Check-in com o guia (WhatsApp)",
      momento: horarios.checkin19h,
      detalhe:
        estado.checkin === "confirmado"
          ? `${titular.nomeFantasia} respondeu SIM: veículo e saída confirmados.`
          : estado.checkin === "sem-resposta"
            ? `${titular.nomeFantasia} ainda não respondeu. O Card sai mesmo assim e a confirmação segue até as 06:00.`
            : "O Bot pergunta se o dia seguinte continua livre ou confirma o veículo e a saída.",
    },
    {
      id: "card",
      titulo: "Card Oficial de Embarque para o turista",
      momento: horarios.card20h,
      detalhe: "Horário na recepção, roupa recomendada, regras do veículo, modelo, placa e foto do carro.",
    },
    {
      id: "prazo",
      titulo: "Prazo final do guia titular",
      momento: horarios.prazo06h,
      detalhe: "O guia confirma as reservas feitas na madrugada (21:00 às 05:30) ou avisa imprevisto mecânico ou de saúde.",
    },
    {
      id: "substituicao",
      titulo: "Motor de Substituição Automática",
      momento: horarios.inicioDaSubstituicao0601,
      detalhe: `Oferta, com o mesmo roteiro e o mesmo preço, aos 3 Parceiros de Confiança de Backup de ${titular.nomeFantasia} e depois ao Top 5 de confiabilidade da cidade.`,
    },
    {
      id: "fechamento",
      titulo: "Agenda atualizada e aprovação em 1 toque",
      momento: horarios.fechamento0630,
      detalhe: "Às 06:30 a agenda do turista é atualizada e a foto e a placa do guia substituto vão para aprovação.",
    },
    {
      id: "localizacao",
      titulo: "Localização do guia a caminho (WhatsApp)",
      momento: horarios.localizacao30MinAntes,
      detalhe:
        "30 minutos antes da saída, o turista recebe o link da localização ao vivo do guia. Se houve troca às 06:30, o link é de quem assumiu o dia.",
    },
  ];

  return (
    <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-borda" aria-labelledby={`dia-af-${item.numero}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-menta-escuro">
            Dia {item.numero} · {formatarDataCurta(horarios.saidaDoPasseio)}
          </p>
          <h3 id={`dia-af-${item.numero}`} className="text-lg font-extrabold text-marinho">
            {nomeLimpoDoPasseio(item.passeioTitulo).split(" - ")[0]}
          </h3>
          <p className="text-sm text-marinho-suave">
            Guia titular: <strong className="text-marinho">{titular.nomeFantasia}</strong>
            {estado.substitutoAprovado && (
              <>
                {" "}
                · agora com <strong className="text-coral">{executorAtual.nomeFantasia}</strong>
              </>
            )}
          </p>
        </div>
        <EtiquetaDeSituacao etapa={estado.etapa} />
      </header>

      {/* Linha do tempo */}
      <ol className="mt-5 space-y-4">
        {passos.map((passo, indice) => {
          const concluido = terminou ? true : indice < etapaNumerica;
          const atual = !terminou && indice === etapaNumerica;
          const quebrou = falhou && indice === 3;
          return (
            <li key={passo.id} className="flex gap-3">
              <span
                className={cn(
                  "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                  quebrou
                    ? "bg-coral text-white"
                    : concluido
                      ? "bg-menta text-marinho"
                      : atual
                        ? "bg-marinho text-white ring-4 ring-menta/40"
                        : "bg-fundo text-marinho-suave ring-1 ring-borda",
                )}
              >
                {quebrou ? (
                  <TriangleAlert className="size-4" aria-hidden />
                ) : concluido ? (
                  <CheckCircle2 className="size-4" aria-hidden />
                ) : (
                  <CircleDashed className="size-4" aria-hidden />
                )}
              </span>
              <div className="flex-1">
                <p className="text-sm font-extrabold text-marinho">
                  {passo.titulo}
                  <span className="ml-2 text-xs font-semibold text-marinho-suave">
                    {passo.id === "substituicao"
                      ? `${formatarMomento(horarios.inicioDaSubstituicao0601)} a 06:30`
                      : formatarMomento(passo.momento)}
                  </span>
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-marinho-suave">{passo.detalhe}</p>

                {passo.id === "localizacao" && terminou && (
                  <AvisoDeLocalizacaoNaTela
                    aviso={montarAvisoDeLocalizacao(item, reserva, executorAtual, estado.etapa === "substituido")}
                  />
                )}

                {atual && (
                  <Simulador
                    item={item}
                    reserva={reserva}
                    estado={estado}
                    fila={fila}
                    titular={titular}
                    aoAgir={aoAgir}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Desfechos */}
      {estado.etapa === "confirmado" && (
        <p className="mt-4 flex gap-2 rounded-xl bg-menta-claro p-3 text-sm font-semibold text-marinho">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-menta-escuro" aria-hidden />
          {titular.nomeFantasia} confirmou até as 06:00. Está tudo certo: nada muda na sua agenda.
        </p>
      )}
      {estado.etapa === "substituido" && estado.substitutoAprovado && (
        <p className="mt-4 flex gap-2 rounded-xl bg-menta-claro p-3 text-sm font-semibold text-marinho">
          <UserCheck className="mt-0.5 size-5 shrink-0 text-menta-escuro" aria-hidden />
          Você aprovou {estado.substitutoAprovado.nomeFantasia}. A agenda do turista foi atualizada e os 100% do valor
          líquido do dia vão para o novo guia. Baixe a agenda de novo na seção &ldquo;Agenda&rdquo; para ver o evento atualizado.
        </p>
      )}
      {estado.etapa === "sem-substituto" && (
        <p role="alert" className="mt-4 flex gap-2 rounded-xl bg-coral-claro p-3 text-sm font-semibold text-marinho">
          <Headset className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden />
          Ninguém da fila aceitou o dia. O atendimento humano do Bora Viajar! assume agora para resolver com você
          (nova data, novo guia ou reembolso).
        </p>
      )}

      {(estado.etapa !== "checkin" || estado.recusas.length > 0) && (
        <div className="mt-4 text-right">
          <Button type="button" variant="fantasma" size="pequeno" onClick={() => aoAgir({ tipo: "reiniciar" })}>
            <RefreshCcw /> Reiniciar a simulação deste dia
          </Button>
        </div>
      )}

      <details className="mt-3 rounded-xl bg-fundo p-3 text-sm">
        <summary className="cursor-pointer font-bold text-marinho">Quem são os parceiros de backup deste dia</summary>
        <FilaDeSubstitutos fila={fila} estado={estado} />
      </details>
    </article>
  );
}

function EtiquetaDeSituacao({ etapa }: { etapa: EstadoDoDia["etapa"] }) {
  const mapa: Record<EstadoDoDia["etapa"], { texto: string; classe: string }> = {
    checkin: { texto: "Aguardando 19:00", classe: "bg-fundo text-marinho-suave ring-1 ring-borda" },
    card: { texto: "Card enviado", classe: "bg-menta-claro text-marinho" },
    prazo: { texto: "Aguardando 06:00", classe: "bg-dourado/30 text-marinho" },
    substituicao: { texto: "Buscando substituto", classe: "bg-coral-claro text-marinho" },
    aprovacao: { texto: "Aprovação do turista", classe: "bg-coral-claro text-marinho" },
    confirmado: { texto: "Guia confirmado", classe: "bg-menta text-marinho" },
    substituido: { texto: "Guia substituído", classe: "bg-menta text-marinho" },
    "sem-substituto": { texto: "Atendimento humano", classe: "bg-coral text-white" },
  };
  const { texto, classe } = mapa[etapa];
  return <span className={cn("rounded-full px-3 py-1 text-xs font-bold", classe)}>{texto}</span>;
}

function FilaDeSubstitutos({ fila, estado }: { fila: Substituto[]; estado: EstadoDoDia }) {
  if (fila.length === 0) {
    return <p className="mt-2 text-marinho-suave">Sem substitutos cadastrados para este guia.</p>;
  }
  const backups = fila.filter((candidato) => candidato.origem === "backup-do-titular");
  const top5 = fila.filter((candidato) => candidato.origem === "top5-confiabilidade");

  function situacao(candidato: Substituto): string {
    const posicao = fila.findIndex((outro) => outro.id === candidato.id);
    if (estado.substitutoAprovado?.id === candidato.id) return "assumiu o dia";
    if (estado.recusas.some((recusa) => recusa.substituto.id === candidato.id)) return "não assumiu";
    if (estado.etapa === "substituicao" || estado.etapa === "aprovacao") {
      if (posicao === estado.posicaoDaOferta) return "consultado agora";
    }
    return "na fila";
  }

  function lista(titulo: string, itens: Substituto[]) {
    return (
      <div>
        <p className="font-bold text-marinho">{titulo}</p>
        <ul className="mt-1 space-y-1">
          {itens.map((candidato) => (
            <li key={candidato.id} className="flex items-center justify-between gap-3 text-xs text-marinho">
              <span>
                {candidato.nomeFantasia} · {candidato.veiculoModelo} · nota {candidato.score}
              </span>
              <span className="shrink-0 font-semibold text-marinho-suave">{situacao(candidato)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-3">
      {lista("1º: os 3 Parceiros de Confiança de Backup (escolhidos pelo guia titular)", backups)}
      {lista("2º: Top 5 do Score de Confiabilidade de Agenda da cidade", top5)}
      <p className="text-xs text-marinho-suave">Perfis de demonstração, com nomes, telefones e placas inventados.</p>
    </div>
  );
}

/* ---------------- Simulador do passo atual ---------------- */

function BalaoDoBot({ texto }: { texto: string }) {
  return (
    <div className="mt-2 max-w-md rounded-2xl rounded-bl-md bg-[#D9FDD3] px-3.5 py-2.5 text-sm leading-relaxed text-marinho shadow-sm">
      <TextoRico texto={texto} />
    </div>
  );
}

/** A mensagem de localização que chega no WhatsApp do turista 30 minutos antes da saída. */
function AvisoDeLocalizacaoNaTela({ aviso }: { aviso: ReturnType<typeof montarAvisoDeLocalizacao> }) {
  return (
    <div data-testid="aviso-de-localizacao">
      <p className="mt-2 text-xs font-semibold text-marinho">
        {aviso.horaDoAviso}: esta mensagem chega no WhatsApp do turista, com o guia que vai levá-lo ({aviso.nomeDoGuia}).
      </p>
      <BalaoDoBot texto={aviso.texto} />
      <a
        href={aviso.linkDoMapa}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-marinho px-3 py-2 text-xs font-bold text-white hover:bg-marinho/90"
      >
        <MapPinned className="size-4 text-menta" aria-hidden />
        Ver a localização de {aviso.nomeDoGuia} ao vivo
      </a>
      <p className="mt-1 text-[11px] text-marinho-suave">
        Demonstração: o link abre o mapa do local de embarque. No sistema real, ele mostra o guia se movendo.
      </p>
    </div>
  );
}

function RotuloDeSimulacao() {
  return <p className="mt-3 text-xs font-bold uppercase tracking-wide text-coral">Simulador da demonstração</p>;
}

function Simulador({
  item,
  reserva,
  estado,
  fila,
  titular,
  aoAgir,
}: {
  item: ItemDaReserva;
  reserva: Reserva;
  estado: EstadoDoDia;
  fila: Substituto[];
  titular: ReturnType<typeof executorComContato>;
  aoAgir: (acao: AcaoDoDia) => void;
}) {
  switch (estado.etapa) {
    case "checkin":
      return (
        <div>
          <BalaoDoBot texto={mensagemDeCheckinDoGuia(item, reserva, titular)} />
          <RotuloDeSimulacao />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="acao" size="pequeno" onClick={() => aoAgir({ tipo: "checkin-confirmou" })}>
              <ThumbsUp /> Simular: guia respondeu SIM
            </Button>
            <Button type="button" variant="contorno" size="pequeno" onClick={() => aoAgir({ tipo: "checkin-sem-resposta" })}>
              Simular: guia não respondeu
            </Button>
          </div>
        </div>
      );

    case "card": {
      const card = montarCardDeEmbarque(item, reserva, titular);
      return (
        <div>
          <div className="mt-2 max-w-sm overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-borda">
            <div className="bg-marinho px-4 py-2.5 text-white">
              <p className="text-xs font-bold uppercase tracking-wide text-menta">Card Oficial de Embarque</p>
              <p className="text-sm font-extrabold">{card.titulo}</p>
            </div>
            <dl className="space-y-1.5 px-4 py-3 text-xs text-marinho">
              <div>
                <dt className="font-bold">Horário</dt>
                <dd>{card.horarioNaRecepcao}</dd>
              </div>
              <div>
                <dt className="font-bold">Embarque</dt>
                <dd>{card.local}</dd>
              </div>
              <div>
                <dt className="font-bold">Leve / regras do veículo</dt>
                <dd>{card.recomendacoes}</dd>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-fundo p-2.5">
                <span className="flex size-10 items-center justify-center rounded-lg bg-white ring-1 ring-borda">
                  <Car className="size-5 text-marinho-suave" aria-hidden />
                </span>
                <div>
                  <dd className="font-bold">{card.guia}</dd>
                  <dd>
                    {card.veiculo} · placa <strong>{card.placa}</strong>
                  </dd>
                  <dd className="text-marinho-suave">WhatsApp {card.whatsappDoGuia}</dd>
                </div>
              </div>
            </dl>
            <p className="bg-fundo px-4 py-1.5 text-[11px] text-marinho-suave">A foto real do veículo vem do cadastro do guia.</p>
          </div>
          <RotuloDeSimulacao />
          <div className="mt-2">
            <Button type="button" variant="acao" size="pequeno" onClick={() => aoAgir({ tipo: "ir-para-0600" })}>
              <AlarmClock /> Simular: chegou a manhã do passeio (06:00)
            </Button>
          </div>
        </div>
      );
    }

    case "prazo":
      return (
        <div>
          <p className="mt-2 rounded-xl bg-fundo p-3 text-xs leading-relaxed text-marinho">
            Já são 06:00 e o prazo de {titular.nomeFantasia} acabou. O que aconteceu?
          </p>
          <RotuloDeSimulacao />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="acao" size="pequeno" onClick={() => aoAgir({ tipo: "guia-confirmou-ate-0600" })}>
              <CheckCircle2 /> Simular: guia confirmou
            </Button>
            <Button
              type="button"
              variant="conversao"
              size="pequeno"
              onClick={() => aoAgir({ tipo: "guia-falhou", motivo: "sem-confirmacao" })}
            >
              <BellRing /> Simular: guia não confirmou
            </Button>
            <Button
              type="button"
              variant="contorno"
              size="pequeno"
              onClick={() => aoAgir({ tipo: "guia-falhou", motivo: "imprevisto" })}
            >
              <TriangleAlert /> Simular: guia avisou imprevisto
            </Button>
          </div>
        </div>
      );

    case "substituicao": {
      const candidato = fila[estado.posicaoDaOferta];
      if (!candidato) return null;
      return (
        <div>
          <p className="mt-2 text-xs font-semibold text-marinho">
            {estado.motivo === "imprevisto"
              ? `${titular.nomeFantasia} avisou um imprevisto.`
              : `${titular.nomeFantasia} não confirmou até as 06:00.`}{" "}
            Consultando <strong>{candidato.nomeFantasia}</strong> ({rotuloDaOrigem(candidato)}).
          </p>
          <BalaoDoBot texto={mensagemDeOfertaAoSubstituto(item, reserva, candidato)} />
          <RotuloDeSimulacao />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="acao" size="pequeno" onClick={() => aoAgir({ tipo: "candidato-aceitou" })}>
              <ThumbsUp /> Simular: {candidato.nomeFantasia} aceitou
            </Button>
            <Button type="button" variant="contorno" size="pequeno" onClick={() => aoAgir({ tipo: "candidato-recusou" })}>
              Simular: recusou ou não respondeu
            </Button>
          </div>
        </div>
      );
    }

    case "aprovacao": {
      const candidato = estado.candidatoQueAceitou;
      if (!candidato) return null;
      return (
        <div>
          <p className="mt-2 text-xs font-semibold text-marinho">
            06:30: a agenda do turista foi atualizada e esta mensagem chegou no WhatsApp dele:
          </p>
          <div className="mt-2 max-w-sm rounded-2xl bg-white p-4 shadow-md ring-1 ring-menta">
            <p className="text-sm font-extrabold text-marinho">Seu guia mudou. Aprova com 1 toque?</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex size-14 items-center justify-center rounded-xl bg-fundo ring-1 ring-borda">
                <Car className="size-7 text-marinho-suave" aria-hidden />
              </span>
              <div className="text-xs text-marinho">
                <p className="text-sm font-extrabold">{candidato.nomeFantasia}</p>
                <p>
                  {candidato.veiculoModelo} · placa <strong>{candidato.placa}</strong>
                </p>
                <p className="flex items-center gap-1">
                  <Star className="size-3.5 fill-dourado text-dourado" aria-hidden /> Confiabilidade {candidato.score}/100
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-marinho-suave">
              Mesmo roteiro, mesma saída e o mesmo preço que você já pagou. A foto real do veículo vem do cadastro do guia.
            </p>
          </div>
          <RotuloDeSimulacao />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="acao" size="pequeno" onClick={() => aoAgir({ tipo: "turista-aprovou" })}>
              <UserCheck /> Simular: turista aprovou
            </Button>
            <Button type="button" variant="contorno" size="pequeno" onClick={() => aoAgir({ tipo: "turista-recusou" })}>
              Simular: turista prefere outro guia
            </Button>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
