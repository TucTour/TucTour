/*
  GERADOR DE AGENDA (SPEC.md, Seção 3.2, item 1)

  Cria o arquivo .ics, que o Google Calendar e o Apple Calendar abrem com um toque, e o link
  "Adicionar ao Google Agenda". Os títulos seguem o padrão obrigatório:

  - Agenda do Turista: Passeio [Modalidade] [Nome do Passeio] - Guia [Nome Fantasia do Guia]
  - Agenda do Guia:    Passeio [Modalidade] [Nome do Passeio] - [Nome do Turista e Cônjuge]

  Os dois eventos levam o link do Google Maps do hotel de embarque (ou do ponto de encontro fixo),
  o horário exato, o telefone de contato e, na agenda do guia, o saldo financeiro a receber.
  Em passeios compartilhados o título do guia ganha o contador de vagas
  ([2/10 Vagas Confirmadas], [LOTADO 10/10]).

  Nesta demonstração o arquivo é baixado pelo turista. A sincronização automática com a
  Google Calendar API e o Apple CalDAV será ligada junto com o login dos guias.
*/

import { perfilOperacionalDoGuia, type Substituto } from "@/lib/contatos-demo";
import type { ItemDaReserva, Reserva } from "@/lib/fechamento";
import { formatarMoeda } from "@/lib/precos";
import { buscarGuiaPorId } from "@/lib/guias-demo";

export type DonoDaAgenda = { tipo: "turista" } | { tipo: "guia"; guiaId: string };

export type EventoDeAgenda = {
  uid: string;
  numeroDoDia: number;
  titulo: string;
  descricao: string;
  /** Texto curto do local (hotel ou ponto de encontro). */
  local: string;
  linkDoMapa: string;
  /** Hora de parede do Brasil, no formato AAAAMMDDTHHMMSS (sem fuso). */
  inicioLocal: string;
  fimLocal: string;
  /** Mesmos horários em UTC (AAAAMMDDTHHMMSSZ), para o arquivo .ics. */
  inicioUtc: string;
  fimUtc: string;
  /** Sobe a cada alteração (troca de guia às 06:30), para o calendário atualizar o mesmo evento. */
  versao: number;
};

/** Quem assumiu cada dia depois da Substituição das 06:30 (número do dia -> substituto). */
export type SubstituicoesAprovadas = Record<number, Substituto | undefined>;

const FUSO_DO_BRASIL_EM_HORAS = 3; // América/São Paulo é UTC-3 (sem horário de verão desde 2019)

/* ---------------- Textos padronizados ---------------- */

function rotuloDaModalidade(modalidade: ItemDaReserva["modalidade"]): string {
  return modalidade === "privativo" ? "Privativo" : "Compartilhado";
}

/** Tira "Privativo"/"Compartilhado" do nome para a palavra não aparecer duas vezes no título. */
export function nomeLimpoDoPasseio(titulo: string): string {
  return titulo
    .replace(/\b(Privativo|Compartilhado)\b\s*/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function tituloNaAgendaDoTurista(item: ItemDaReserva, nomeDoGuia: string): string {
  return `Passeio ${rotuloDaModalidade(item.modalidade)} ${nomeLimpoDoPasseio(item.passeioTitulo)} - Guia ${nomeDoGuia}`;
}

/** [2/10 Vagas Confirmadas] ou [LOTADO 10/10]. */
export function rotuloDeVagas(confirmadas: number, maximo: number): string {
  if (confirmadas >= maximo) return `[LOTADO ${maximo}/${maximo}]`;
  return `[${confirmadas}/${maximo} Vagas Confirmadas]`;
}

export function nomesDoTurista(reserva: Reserva): string {
  return reserva.nomeConjuge ? `${reserva.nomeTurista} e ${reserva.nomeConjuge}` : reserva.nomeTurista;
}

export function tituloNaAgendaDoGuia(item: ItemDaReserva, reserva: Reserva): string {
  const base = `Passeio ${rotuloDaModalidade(item.modalidade)} ${nomeLimpoDoPasseio(item.passeioTitulo)} - ${nomesDoTurista(reserva)}`;
  if (item.modalidade === "compartilhado") {
    return `${base} ${rotuloDeVagas(item.multiplicador, item.capacidade)}`;
  }
  return base;
}

/* ---------------- Local e horários ---------------- */

export function linkDoGoogleMaps(busca: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(busca)}`;
}

export function localDeEmbarque(item: ItemDaReserva, reserva: Reserva): { texto: string; link: string } {
  if (item.tipoEmbarque === "hotel" && reserva.hotel) {
    return {
      texto: reserva.hotel,
      link: linkDoGoogleMaps(`${reserva.hotel}, ${reserva.municipioBase} - ${reserva.uf}`),
    };
  }
  if (item.tipoEmbarque === "hotel") {
    return { texto: "Hotel a informar", link: linkDoGoogleMaps(`${reserva.municipioBase} - ${reserva.uf}`) };
  }
  return {
    texto: "Ponto de encontro fixo (o guia envia o mapa exato na véspera)",
    link: linkDoGoogleMaps(`Ponto de encontro ${nomeLimpoDoPasseio(item.passeioTitulo)}, ${reserva.municipioBase} - ${reserva.uf}`),
  };
}

/** "08:30" ou "07h25" -> minutos desde a meia-noite. Devolve null se não houver horário no texto. */
export function horarioEmMinutos(texto: string): number | null {
  const encontrado = texto.match(/(\d{1,2})[:h](\d{2})/);
  if (!encontrado) return null;
  const horas = Number(encontrado[1]);
  const minutos = Number(encontrado[2]);
  if (horas > 23 || minutos > 59) return null;
  return horas * 60 + minutos;
}

function dois(numero: number): string {
  return String(numero).padStart(2, "0");
}

/** Soma minutos a uma data (AAAA-MM-DD) e devolve a hora de parede e o horário UTC correspondentes. */
function montarHorarios(dataIso: string, minutosDoDia: number): { local: string; utc: string } {
  const [ano, mes, dia] = dataIso.split("-").map(Number);
  const baseLocal = Date.UTC(ano, mes - 1, dia, 0, 0) + minutosDoDia * 60_000;
  const formatar = (ms: number) => {
    const d = new Date(ms);
    return `${d.getUTCFullYear()}${dois(d.getUTCMonth() + 1)}${dois(d.getUTCDate())}T${dois(d.getUTCHours())}${dois(d.getUTCMinutes())}00`;
  };
  return {
    local: formatar(baseLocal),
    utc: `${formatar(baseLocal + FUSO_DO_BRASIL_EM_HORAS * 3_600_000)}Z`,
  };
}

/* ---------------- Quem executa o dia (titular ou substituto) ---------------- */

export type ExecutorComContato = {
  guiaId: string;
  nomeFantasia: string;
  whatsapp: string;
  veiculoModelo: string;
  placa: string;
};

export function executorComContato(item: ItemDaReserva, substituicoes: SubstituicoesAprovadas): ExecutorComContato {
  const substituto = substituicoes[item.numero];
  if (substituto) {
    return {
      guiaId: substituto.id,
      nomeFantasia: substituto.nomeFantasia,
      whatsapp: substituto.whatsapp,
      veiculoModelo: substituto.veiculoModelo,
      placa: substituto.placa,
    };
  }
  const guia = buscarGuiaPorId(item.guiaExecutorId);
  const perfil = guia ? perfilOperacionalDoGuia(guia) : null;
  return {
    guiaId: item.guiaExecutorId,
    nomeFantasia: item.guiaExecutorNome,
    whatsapp: perfil?.whatsapp ?? "a informar",
    veiculoModelo: perfil?.veiculoModelo ?? "Veículo do guia",
    placa: perfil?.placa ?? "a informar",
  };
}

/* ---------------- Montagem dos eventos ---------------- */

function descreverSaida(item: ItemDaReserva): string {
  return horarioEmMinutos(item.horarioSaida) !== null ? item.horarioSaida : "horário combinado pelo guia (conforme a maré)";
}

export function montarEventos(
  reserva: Reserva,
  dono: DonoDaAgenda,
  substituicoes: SubstituicoesAprovadas = {},
): EventoDeAgenda[] {
  const eventos: EventoDeAgenda[] = [];

  for (const item of reserva.itens) {
    const executor = executorComContato(item, substituicoes);
    if (dono.tipo === "guia" && executor.guiaId !== dono.guiaId) continue;

    const embarque = localDeEmbarque(item, reserva);
    const minutosDeSaida = horarioEmMinutos(item.horarioSaida) ?? 8 * 60;
    const minutosDeRetorno = horarioEmMinutos(item.horarioRetorno);
    const minutosDoFim =
      minutosDeRetorno !== null && minutosDeRetorno > minutosDeSaida ? minutosDeRetorno : minutosDeSaida + 8 * 60;
    const inicio = montarHorarios(item.dataIso, minutosDeSaida);
    const fim = montarHorarios(item.dataIso, minutosDoFim);
    const substituido = Boolean(substituicoes[item.numero]);

    let titulo: string;
    let descricao: string;
    if (dono.tipo === "turista") {
      titulo = tituloNaAgendaDoTurista(item, executor.nomeFantasia);
      descricao = [
        `Voucher ${reserva.codigoVoucher}`,
        `Saída: ${descreverSaida(item)} | Retorno previsto: ${item.horarioRetorno}`,
        `Embarque: ${embarque.texto}`,
        `Mapa: ${embarque.link}`,
        `Guia: ${executor.nomeFantasia} | WhatsApp: ${executor.whatsapp}`,
        `Veículo: ${executor.veiculoModelo} | Placa: ${executor.placa}`,
        item.regrasDaVespera.trim() ? `Recomendação do guia: ${item.regrasDaVespera}` : "",
        substituido
          ? "Guia substituto aprovado por você às 06:30, com o mesmo roteiro e o mesmo preço."
          : "Às 20h da véspera você recebe o Card de Embarque no WhatsApp.",
      ]
        .filter(Boolean)
        .join("\n");
    } else {
      titulo = tituloNaAgendaDoGuia(item, reserva);
      descricao = [
        `Voucher ${reserva.codigoVoucher}`,
        `Turistas: ${nomesDoTurista(reserva)} (${reserva.pessoas} ${reserva.pessoas === 1 ? "pessoa" : "pessoas"})`,
        `WhatsApp do turista: ${reserva.whatsappTurista}`,
        `Saída: ${descreverSaida(item)} | Retorno previsto: ${item.horarioRetorno}`,
        `Embarque: ${embarque.texto}`,
        `Mapa: ${embarque.link}`,
        `Saldo a receber: ${formatarMoeda(item.valorLiquidoGuia)} (100% do valor líquido combinado)`,
        "Confirme o veículo e a saída até as 06:00 da manhã do passeio.",
      ].join("\n");
    }

    eventos.push({
      uid: `${reserva.codigoVoucher}-dia${item.numero}-${dono.tipo === "turista" ? "turista" : dono.guiaId}@boraviajar.com.br`,
      numeroDoDia: item.numero,
      titulo,
      descricao,
      local: embarque.texto,
      linkDoMapa: embarque.link,
      inicioLocal: inicio.local,
      fimLocal: fim.local,
      inicioUtc: inicio.utc,
      fimUtc: fim.utc,
      versao: substituido ? 1 : 0,
    });
  }

  return eventos;
}

/* ---------------- Arquivo .ics ---------------- */

/** Protege vírgulas, ponto e vírgula, barras e quebras de linha, como o padrão iCalendar exige. */
function protegerTexto(texto: string): string {
  return texto
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** O padrão iCalendar manda quebrar linhas com mais de 75 bytes (contando letras acentuadas como 2). */
function dobrarLinha(linha: string): string {
  const codificador = new TextEncoder();
  if (codificador.encode(linha).length <= 75) return linha;
  const partes: string[] = [];
  let atual = "";
  let bytesDaAtual = 0;
  let limite = 75;
  for (const letra of linha) {
    const bytes = codificador.encode(letra).length;
    if (bytesDaAtual + bytes > limite) {
      partes.push(atual);
      atual = letra;
      bytesDaAtual = bytes;
      limite = 74; // as linhas seguintes começam com 1 espaço
    } else {
      atual += letra;
      bytesDaAtual += bytes;
    }
  }
  partes.push(atual);
  return partes.join("\r\n ");
}

function carimboDeCriacao(criadaEmIso: string): string {
  const data = new Date(criadaEmIso);
  if (Number.isNaN(data.getTime())) return "20260101T000000Z";
  return `${data.getUTCFullYear()}${dois(data.getUTCMonth() + 1)}${dois(data.getUTCDate())}T${dois(data.getUTCHours())}${dois(data.getUTCMinutes())}${dois(data.getUTCSeconds())}Z`;
}

/** Texto completo do arquivo .ics (use `\r\n` entre linhas, como manda o padrão). */
export function gerarArquivoIcs(
  reserva: Reserva,
  dono: DonoDaAgenda,
  substituicoes: SubstituicoesAprovadas = {},
): string {
  const eventos = montarEventos(reserva, dono, substituicoes);
  const carimbo = carimboDeCriacao(reserva.criadaEmIso);
  const nomeDaAgenda =
    dono.tipo === "turista" ? `Bora Viajar! - Viagem ${reserva.poloNome}` : `Bora Viajar! - Passeios ${reserva.codigoVoucher}`;

  const linhas: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bora Viajar//Agenda Espelhada//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${protegerTexto(nomeDaAgenda)}`,
    "X-WR-TIMEZONE:America/Sao_Paulo",
  ];

  for (const evento of eventos) {
    linhas.push(
      "BEGIN:VEVENT",
      `UID:${evento.uid}`,
      `DTSTAMP:${carimbo}`,
      `SEQUENCE:${evento.versao}`,
      `DTSTART:${evento.inicioUtc}`,
      `DTEND:${evento.fimUtc}`,
      `SUMMARY:${protegerTexto(evento.titulo)}`,
      `DESCRIPTION:${protegerTexto(evento.descricao)}`,
      `LOCATION:${protegerTexto(evento.local)}`,
      `URL:${evento.linkDoMapa}`,
      "STATUS:CONFIRMED",
      "TRANSP:OPAQUE",
      // Lembrete 2 horas antes da saída.
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${protegerTexto(evento.titulo)}`,
      "TRIGGER:-PT2H",
      "END:VALARM",
      "END:VEVENT",
    );
  }

  linhas.push("END:VCALENDAR");
  return `${linhas.map(dobrarLinha).join("\r\n")}\r\n`;
}

/** Link "Adicionar ao Google Agenda" de um único dia. */
export function linkDoGoogleAgenda(evento: EventoDeAgenda): string {
  const parametros = new URLSearchParams({
    action: "TEMPLATE",
    text: evento.titulo,
    dates: `${evento.inicioLocal}/${evento.fimLocal}`,
    ctz: "America/Sao_Paulo",
    details: evento.descricao,
    location: evento.local,
  });
  return `https://calendar.google.com/calendar/render?${parametros.toString()}`;
}

export function nomeDoArquivoIcs(reserva: Reserva, dono: DonoDaAgenda): string {
  const quem = dono.tipo === "turista" ? "turista" : `guia-${dono.guiaId}`;
  return `bora-viajar-${reserva.codigoVoucher}-${quem}.ics`;
}

/** Baixa o arquivo no aparelho (só funciona em um clique, no navegador). */
export function baixarArquivoIcs(nomeDoArquivo: string, conteudo: string) {
  const arquivo = new Blob([conteudo], { type: "text/calendar;charset=utf-8" });
  const endereco = URL.createObjectURL(arquivo);
  const ancora = document.createElement("a");
  ancora.href = endereco;
  ancora.download = nomeDoArquivo;
  document.body.appendChild(ancora);
  ancora.click();
  ancora.remove();
  setTimeout(() => URL.revokeObjectURL(endereco), 1000);
}
