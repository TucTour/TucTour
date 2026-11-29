/*
  LINHA DO TEMPO ANTI-FURO (SPEC.md, Seção 3.2, item 2)

  Para cada dia de passeio vendido:
    19:00 da véspera ... o Bot pergunta ao guia se o dia seguinte continua de pé (check-in).
    20:00 da véspera ... o Bot envia ao turista o Card Oficial de Embarque.
    06:00 da manhã ..... prazo limite: o guia titular confirma (ou avisa um imprevisto).
    06:01 às 06:30 ..... MOTOR DE SUBSTITUIÇÃO: se o guia não confirmou ou deu imprevisto, a oferta
                         (mesmo roteiro e mesmo preço) vai primeiro aos 3 Parceiros de Confiança de
                         Backup do titular e depois ao Top 5 do Score de Confiabilidade da cidade.
    06:30 .............. a agenda do turista é atualizada e ele aprova o novo guia com 1 toque,
                         vendo a foto e a placa.
    30 min antes ....... (SPEC.md, Seção 3.2) o Bot envia ao turista o link da localização ao vivo do
                         guia a caminho. Se houve troca às 06:30, o link é de quem assumiu o dia.

  Este arquivo só contém as regras e os textos. Nesta demonstração, quem "responde" no lugar dos
  guias é o simulador da tela; em produção, as mensagens saem pelo WhatsApp oficial e o relógio é real.
*/

import type { Substituto } from "@/lib/contatos-demo";
import type { ItemDaReserva, Reserva, StatusDeEtapa } from "@/lib/fechamento";
import { formatarMoeda } from "@/lib/precos";
import { horarioEmMinutos, localDeEmbarque, nomeLimpoDoPasseio, type ExecutorComContato } from "@/lib/calendario";

/* ---------------- Horários de cada etapa ---------------- */

export type HorariosDoDia = {
  checkin19h: Date;
  card20h: Date;
  prazo06h: Date;
  inicioDaSubstituicao0601: Date;
  fechamento0630: Date;
  /** 30 minutos antes da saída: o turista recebe a localização ao vivo do guia a caminho. */
  localizacao30MinAntes: Date;
  saidaDoPasseio: Date;
};

/** Minutos de antecedência do aviso de localização (SPEC.md, Seção 3.2). */
export const MINUTOS_ANTES_DA_LOCALIZACAO = 30;

function criarData(dataIso: string, diasDeDiferenca: number, hora: number, minuto: number): Date {
  const [ano, mes, dia] = dataIso.split("-").map(Number);
  return new Date(ano, mes - 1, dia + diasDeDiferenca, hora, minuto);
}

export function horariosDoDia(item: ItemDaReserva): HorariosDoDia {
  const minutosDeSaida = horarioEmMinutos(item.horarioSaida) ?? 8 * 60;
  const minutosDaLocalizacao = minutosDeSaida - MINUTOS_ANTES_DA_LOCALIZACAO;
  return {
    checkin19h: criarData(item.dataIso, -1, 19, 0),
    card20h: criarData(item.dataIso, -1, 20, 0),
    prazo06h: criarData(item.dataIso, 0, 6, 0),
    inicioDaSubstituicao0601: criarData(item.dataIso, 0, 6, 1),
    fechamento0630: criarData(item.dataIso, 0, 6, 30),
    localizacao30MinAntes: criarData(
      item.dataIso,
      0,
      Math.floor(minutosDaLocalizacao / 60),
      minutosDaLocalizacao % 60,
    ),
    saidaDoPasseio: criarData(item.dataIso, 0, Math.floor(minutosDeSaida / 60), minutosDeSaida % 60),
  };
}

/* ---------------- Máquina de estados de cada dia ---------------- */

export type EtapaDoDia =
  | "checkin" // aguardando a resposta das 19:00
  | "card" // 20:00: Card de Embarque enviado
  | "prazo" // 06:00: aguardando o guia titular
  | "substituicao" // 06:01–06:30: oferecendo a um substituto
  | "aprovacao" // um substituto aceitou; falta o turista aprovar com 1 toque
  | "confirmado" // fim feliz: o titular confirmou
  | "substituido" // fim: o substituto foi aprovado
  | "sem-substituto"; // ninguém aceitou: atendimento humano

export type MotivoDaTroca = "imprevisto" | "sem-confirmacao";

export type RecusaDeOferta = {
  substituto: Substituto;
  quem: "guia" | "turista";
};

export type EstadoDoDia = {
  etapa: EtapaDoDia;
  checkin: StatusDeEtapa;
  motivo: MotivoDaTroca | null;
  /** Posição, na fila de ofertas, de quem está sendo consultado agora. */
  posicaoDaOferta: number;
  candidatoQueAceitou: Substituto | null;
  recusas: RecusaDeOferta[];
  substitutoAprovado: Substituto | null;
};

export const ESTADO_INICIAL_DO_DIA: EstadoDoDia = {
  etapa: "checkin",
  checkin: "pendente",
  motivo: null,
  posicaoDaOferta: 0,
  candidatoQueAceitou: null,
  recusas: [],
  substitutoAprovado: null,
};

export type AcaoDoDia =
  | { tipo: "checkin-confirmou" }
  | { tipo: "checkin-sem-resposta" }
  | { tipo: "ir-para-0600" }
  | { tipo: "guia-confirmou-ate-0600" }
  | { tipo: "guia-falhou"; motivo: MotivoDaTroca }
  | { tipo: "candidato-aceitou" }
  | { tipo: "candidato-recusou" }
  | { tipo: "turista-aprovou" }
  | { tipo: "turista-recusou" }
  | { tipo: "reiniciar" };

/**
 * Aplica uma ação ao dia. `fila` é a lista de ofertas na ordem da regra: primeiro os 3 backups do
 * titular, depois o Top 5 de confiabilidade.
 */
export function reduzirDia(estado: EstadoDoDia, acao: AcaoDoDia, fila: Substituto[]): EstadoDoDia {
  /** Passa para a próxima pessoa da fila (ou encerra sem substituto). */
  function oferecerAoProximo(base: EstadoDoDia, recusa: RecusaDeOferta): EstadoDoDia {
    const proxima = base.posicaoDaOferta + 1;
    const recusas = [...base.recusas, recusa];
    if (proxima >= fila.length) {
      return { ...base, etapa: "sem-substituto", recusas, candidatoQueAceitou: null, posicaoDaOferta: proxima };
    }
    return { ...base, etapa: "substituicao", recusas, candidatoQueAceitou: null, posicaoDaOferta: proxima };
  }

  switch (acao.tipo) {
    case "reiniciar":
      return ESTADO_INICIAL_DO_DIA;

    case "checkin-confirmou":
      return estado.etapa === "checkin" ? { ...estado, etapa: "card", checkin: "confirmado" } : estado;

    case "checkin-sem-resposta":
      // O Card das 20:00 sai de qualquer jeito: o turista não pode ficar sem informação.
      return estado.etapa === "checkin" ? { ...estado, etapa: "card", checkin: "sem-resposta" } : estado;

    case "ir-para-0600":
      return estado.etapa === "card" ? { ...estado, etapa: "prazo" } : estado;

    case "guia-confirmou-ate-0600":
      return estado.etapa === "prazo" ? { ...estado, etapa: "confirmado" } : estado;

    case "guia-falhou":
      if (estado.etapa !== "prazo") return estado;
      if (fila.length === 0) return { ...estado, etapa: "sem-substituto", motivo: acao.motivo };
      return { ...estado, etapa: "substituicao", motivo: acao.motivo, posicaoDaOferta: 0 };

    case "candidato-aceitou":
      if (estado.etapa !== "substituicao") return estado;
      return { ...estado, etapa: "aprovacao", candidatoQueAceitou: fila[estado.posicaoDaOferta] ?? null };

    case "candidato-recusou":
      if (estado.etapa !== "substituicao") return estado;
      return oferecerAoProximo(estado, { substituto: fila[estado.posicaoDaOferta], quem: "guia" });

    case "turista-aprovou":
      if (estado.etapa !== "aprovacao" || !estado.candidatoQueAceitou) return estado;
      return { ...estado, etapa: "substituido", substitutoAprovado: estado.candidatoQueAceitou };

    case "turista-recusou":
      if (estado.etapa !== "aprovacao" || !estado.candidatoQueAceitou) return estado;
      return oferecerAoProximo(estado, { substituto: estado.candidatoQueAceitou, quem: "turista" });
  }
}

/* ---------------- Textos do Bot ---------------- */

function descreverDiaDaSemana(dataIso: string): string {
  const [ano, mes, dia] = dataIso.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(
    new Date(ano, mes - 1, dia),
  );
}

function descreverSaida(item: ItemDaReserva): string {
  return horarioEmMinutos(item.horarioSaida) !== null ? `às ${item.horarioSaida}` : "no horário combinado (conforme a maré)";
}

/** Mensagem das 19:00 da véspera, enviada ao guia. */
export function mensagemDeCheckinDoGuia(item: ItemDaReserva, reserva: Reserva, executor: ExecutorComContato): string {
  const nomes = reserva.nomeConjuge ? `${reserva.nomeTurista} e ${reserva.nomeConjuge}` : reserva.nomeTurista;
  const local = item.tipoEmbarque === "hotel" && reserva.hotel ? `no ${reserva.hotel}` : "no ponto de encontro fixo";
  return (
    `Oi, ${executor.nomeFantasia}! 👋 Amanhã (${descreverDiaDaSemana(item.dataIso)}) você leva *${nomes}* ` +
    `no *${nomeLimpoDoPasseio(item.passeioTitulo)}*, saída ${descreverSaida(item)} ${local}.\n` +
    `Você confirma o veículo e a saída? Responda *SIM* para confirmar ou *IMPREVISTO* se algo mudou.`
  );
}

export type CardDeEmbarque = {
  titulo: string;
  horarioNaRecepcao: string;
  local: string;
  recomendacoes: string;
  guia: string;
  veiculo: string;
  placa: string;
  whatsappDoGuia: string;
};

/** Card Oficial de Embarque das 20:00 da véspera, enviado ao turista. */
export function montarCardDeEmbarque(item: ItemDaReserva, reserva: Reserva, executor: ExecutorComContato): CardDeEmbarque {
  return {
    titulo: nomeLimpoDoPasseio(item.passeioTitulo),
    horarioNaRecepcao:
      horarioEmMinutos(item.horarioSaida) !== null
        ? `Esteja na recepção às ${item.horarioSaida}`
        : "O guia combina o horário exato conforme a maré",
    local:
      item.tipoEmbarque === "hotel"
        ? reserva.hotel || "Hotel a informar"
        : "Ponto de encontro fixo (mapa enviado pelo guia)",
    recomendacoes: item.regrasDaVespera.trim() || "Sem recomendações especiais. Bom passeio!",
    guia: executor.nomeFantasia,
    veiculo: executor.veiculoModelo,
    placa: executor.placa,
    whatsappDoGuia: executor.whatsapp,
  };
}

/** Horário em texto, no formato 08:00. */
function formatarHoraMinuto(data: Date): string {
  return `${String(data.getHours()).padStart(2, "0")}:${String(data.getMinutes()).padStart(2, "0")}`;
}

export type AvisoDeLocalizacao = {
  /** Mensagem pronta que o turista recebe no WhatsApp. */
  texto: string;
  /** Hora em que o aviso sai (30 minutos antes da saída). */
  horaDoAviso: string;
  /** Link de demonstração: abre o mapa do hotel ou do ponto de encontro da reserva. */
  linkDoMapa: string;
  /** Nome de quem está a caminho (o guia que assumiu, se houve troca às 06:30). */
  nomeDoGuia: string;
};

/**
 * Aviso enviado ao turista 30 minutos antes da saída, com a localização ao vivo do guia a caminho.
 * `executor` é quem realmente vai: o titular, ou o substituto aprovado às 06:30.
 * Nesta demonstração o link abre o mapa do local de embarque; em produção seria o rastreio do guia.
 */
export function montarAvisoDeLocalizacao(
  item: ItemDaReserva,
  reserva: Reserva,
  executor: ExecutorComContato,
  houveSubstituicao: boolean,
): AvisoDeLocalizacao {
  const horarios = horariosDoDia(item);
  const local = localDeEmbarque(item, reserva);
  const saida = horarioEmMinutos(item.horarioSaida) !== null ? item.horarioSaida : formatarHoraMinuto(horarios.saidaDoPasseio);
  const primeiroNome = reserva.nomeTurista.trim().split(" ")[0];
  // A saudação acompanha a hora em que o aviso sai (passeio das 16h não recebe "Bom dia").
  const horaDoAviso = horarios.localizacao30MinAntes.getHours();
  const cumprimento = horaDoAviso < 12 ? "Bom dia" : horaDoAviso < 18 ? "Boa tarde" : "Boa noite";
  const saudacao = primeiroNome ? `${cumprimento}, ${primeiroNome}!` : `${cumprimento}!`;
  const quemAssumiu = houveSubstituicao ? " (ele assumiu o seu dia às 06:30, com o mesmo roteiro e o mesmo preço)" : "";

  const texto =
    `${saudacao} ☀️ *${executor.nomeFantasia}*${quemAssumiu} já está a caminho: ` +
    `${executor.veiculoModelo}, placa *${executor.placa}*. A saída é às *${saida}* em ${local.texto}.\n` +
    `Toque no link abaixo para ver a localização dele ao vivo.`;

  return {
    texto,
    horaDoAviso: formatarHoraMinuto(horarios.localizacao30MinAntes),
    linkDoMapa: local.link,
    nomeDoGuia: executor.nomeFantasia,
  };
}

/** Mensagem de oferta enviada ao possível substituto. */
export function mensagemDeOfertaAoSubstituto(item: ItemDaReserva, reserva: Reserva, candidato: Substituto): string {
  return (
    `Oi, ${candidato.nomeFantasia}! Surgiu um passeio para *amanhã* (${descreverDiaDaSemana(item.dataIso)}): ` +
    `*${nomeLimpoDoPasseio(item.passeioTitulo)}*, saída ${descreverSaida(item)}, em ${reserva.municipioBase}.\n` +
    `Mesmo roteiro e mesmo valor de sempre: você recebe *${formatarMoeda(item.valorLiquidoGuia)}* (100% líquido). ` +
    `Responda *ACEITO* para assumir o dia.`
  );
}

export function rotuloDaOrigem(candidato: Substituto): string {
  return candidato.origem === "backup-do-titular"
    ? `Parceiro de Backup ${candidato.ordem} de 3 (escolhido pelo guia titular)`
    : `Top ${candidato.ordem} do Score de Confiabilidade da cidade`;
}
