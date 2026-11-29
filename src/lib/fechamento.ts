/*
  FECHAMENTO DA RESERVA E SPLIT FINANCEIRO (SPEC.md, Seções 2 e 3.1)

  Transforma o roteiro aprovado numa RESERVA (espelho da tabela `reservas_e_pacotes`) e calcula,
  dia a dia, quanto cada pessoa recebe:

  - Guia executor do dia ......... 100% do valor líquido da temporada (regra sagrada).
  - Guia Anfitrião (dono do link):
      · nos dias em que ele mesmo executa .. recebe os 100% do líquido (taxa de 12% toda da plataforma);
      · nos dias de Parceiros Complementares .. recebe 8% de comissão passiva de indicação.
  - Plataforma Bora Viajar! ...... 12% (dia próprio via Link da Bio), 14% (dia de parceiro) ou 22% (portal).

  As contas de cada dia vêm de `calcularDivisaoDoDia` (src/lib/precos.ts). Aqui só juntamos tudo.
  Nesta demonstração o pagamento é simulado: o gateway Asaas ainda não está conectado.
*/

import type { DiaDoRoteiro, EntradaDoRoteiro, RoteiroGerado } from "@/lib/motor-roteiro";
import { arredondarCentavos } from "@/lib/precos";
import { formatarDataIso } from "@/lib/parametros-roteiro";

export type OrigemDaVenda = "LINK_BIO_PRIVADO_GUIA" | "PORTAL_BUSCA_DOCTORALIA";

export type StatusDeEtapa = "pendente" | "confirmado" | "sem-resposta";

/** Um dia agendado da reserva (espelho de `itens_roteiro_json`). */
export type ItemDaReserva = {
  numero: number;
  /** Data do passeio, no formato AAAA-MM-DD. */
  dataIso: string;
  horarioSaida: string;
  horarioRetorno: string;
  passeioId: string;
  passeioTitulo: string;
  modalidade: "privativo" | "compartilhado";
  capacidade: number;
  /** Quantos veículos (privativo) ou pessoas/vagas (compartilhado) entram no dia. */
  multiplicador: number;
  tipoEmbarque: "hotel" | "ponto-fixo";
  regrasDaVespera: string;
  guiaExecutorId: string;
  guiaExecutorNome: string;
  ehDoAnfitriao: boolean;
  valorLiquidoGuia: number;
  /** Taxa total paga pelo turista neste dia (12% ou 22%). */
  taxaTotalPaga: number;
  /** Parte da taxa que fica no caixa da plataforma. */
  taxaPlataforma: number;
  /** Comissão passiva de 8% do Guia Anfitrião (só nos dias de parceiros). */
  comissao8pctAnfitriao: number;
  totalPagoTurista: number;
  statusCheckin19h: StatusDeEtapa;
  statusConfirmacao06h: StatusDeEtapa;
};

export type DadosDoTurista = {
  nome: string;
  conjuge: string;
  whatsapp: string;
  hotel: string;
  voo: string;
};

/** Reserva paga (espelho da tabela `reservas_e_pacotes`). */
export type Reserva = {
  codigoVoucher: string;
  criadaEmIso: string;
  poloId: string;
  poloNome: string;
  uf: string;
  municipioBase: string;
  nomeTurista: string;
  nomeConjuge: string;
  whatsappTurista: string;
  dddTurista: string;
  hotel: string;
  voo: string;
  pessoas: number;
  dataCheckinIso: string;
  dataCheckoutIso: string;
  origemVenda: OrigemDaVenda;
  anfitriaoId: string | null;
  anfitriaoNome: string | null;
  anfitriaoHandle: string | null;
  itens: ItemDaReserva[];
  valorLiquidoTotalGuias: number;
  valorTaxaTotalPaga: number;
  valorComissaoAnfitriao: number;
  valorTaxaPlataforma: number;
  valorTotalPagoTurista: number;
  statusPagamento: "pago-simulado";
};

/* ---------------- Montagem da reserva ---------------- */

/** Só os números do telefone. */
export function somenteDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

/** Telefone brasileiro válido: DDD + 8 ou 9 dígitos (com ou sem +55). */
export function telefoneBrasileiroValido(texto: string): boolean {
  let digitos = somenteDigitos(texto);
  if (digitos.startsWith("55") && digitos.length > 11) digitos = digitos.slice(2);
  if (digitos.length < 10 || digitos.length > 11) return false;
  // DDD nunca começa com zero; celular (11 dígitos) sempre tem o 9 depois do DDD.
  if (digitos.startsWith("0")) return false;
  return digitos.length === 10 || digitos[2] === "9";
}

/** Lê o DDD do WhatsApp (para identificar os polos emissores de clientes). */
export function extrairDdd(texto: string): string {
  let digitos = somenteDigitos(texto);
  if (digitos.startsWith("55") && digitos.length > 11) digitos = digitos.slice(2);
  return digitos.slice(0, 2);
}

/** Ex.: "83999990000" -> "(83) 99999-0000". */
export function formatarTelefone(texto: string): string {
  let digitos = somenteDigitos(texto);
  if (digitos.startsWith("55") && digitos.length > 11) digitos = digitos.slice(2);
  if (digitos.length === 11) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  if (digitos.length === 10) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  return texto;
}

const PREFIXO_DO_POLO: Record<string, string> = { "joao-pessoa": "JP", "serra-gaucha": "SG", "minas-gerais": "MG" };

/** Ex.: "BV-2027-JP894". Usa números sorteados: chame só dentro de um clique, nunca ao desenhar a tela. */
export function gerarCodigoDoVoucher(poloId: string, dataDoCheckin: Date, sorteio: number): string {
  const prefixo = PREFIXO_DO_POLO[poloId] ?? "BV";
  const numero = String(Math.floor(sorteio * 900) + 100);
  return `BV-${dataDoCheckin.getFullYear()}-${prefixo}${numero}`;
}

function converterDia(dia: DiaDoRoteiro): ItemDaReserva {
  return {
    numero: dia.numero,
    dataIso: formatarDataIso(dia.data),
    horarioSaida: dia.horarioDeSaida,
    horarioRetorno: dia.passeio.horarioRetorno,
    passeioId: dia.passeio.id,
    passeioTitulo: dia.passeio.titulo,
    modalidade: dia.passeio.modalidade,
    capacidade: dia.passeio.capacidade,
    multiplicador: dia.multiplicador,
    tipoEmbarque: dia.passeio.tipoEmbarque,
    regrasDaVespera: dia.passeio.regrasDaVespera,
    guiaExecutorId: dia.guia.id,
    guiaExecutorNome: dia.guia.nomeFantasia,
    ehDoAnfitriao: dia.ehDoAnfitriao,
    valorLiquidoGuia: dia.divisao.valorLiquidoGuia,
    taxaTotalPaga: dia.divisao.taxaTotalPaga,
    taxaPlataforma: dia.divisao.taxaPlataforma,
    comissao8pctAnfitriao: dia.divisao.comissaoAnfitriao,
    totalPagoTurista: dia.divisao.totalPagoTurista,
    statusCheckin19h: "pendente",
    statusConfirmacao06h: "pendente",
  };
}

/** Cria a reserva a partir do roteiro aprovado. */
export function montarReserva(
  entrada: EntradaDoRoteiro,
  roteiro: RoteiroGerado,
  turista: DadosDoTurista,
  codigoDoVoucher: string,
  criadaEmIso: string,
): Reserva {
  const itens = roteiro.dias.map(converterDia);
  const soma = (campo: (item: ItemDaReserva) => number) =>
    arredondarCentavos(itens.reduce((total, item) => total + campo(item), 0));
  const anfitriao = entrada.anfitriao;

  return {
    codigoVoucher: codigoDoVoucher,
    criadaEmIso,
    poloId: entrada.polo.id,
    poloNome: entrada.polo.nome,
    uf: entrada.polo.uf,
    municipioBase: anfitriao?.municipioBase ?? entrada.polo.nome,
    nomeTurista: turista.nome.trim(),
    nomeConjuge: turista.conjuge.trim(),
    whatsappTurista: formatarTelefone(turista.whatsapp),
    dddTurista: extrairDdd(turista.whatsapp),
    hotel: turista.hotel.trim(),
    voo: turista.voo.trim(),
    pessoas: entrada.pessoas,
    dataCheckinIso: formatarDataIso(entrada.entrada),
    dataCheckoutIso: formatarDataIso(entrada.saida),
    origemVenda: anfitriao ? "LINK_BIO_PRIVADO_GUIA" : "PORTAL_BUSCA_DOCTORALIA",
    anfitriaoId: anfitriao?.id ?? null,
    anfitriaoNome: anfitriao?.nomeFantasia ?? null,
    anfitriaoHandle: anfitriao?.handle ?? null,
    itens,
    valorLiquidoTotalGuias: soma((item) => item.valorLiquidoGuia),
    valorTaxaTotalPaga: soma((item) => item.taxaTotalPaga),
    valorComissaoAnfitriao: soma((item) => item.comissao8pctAnfitriao),
    valorTaxaPlataforma: soma((item) => item.taxaPlataforma),
    valorTotalPagoTurista: soma((item) => item.totalPagoTurista),
    statusPagamento: "pago-simulado",
  };
}

/* ---------------- Repasses (o split de cada pagamento) ---------------- */

/** Quem passou a executar um dia depois da Substituição das 06:30. */
export type ExecutorSubstituto = { guiaId: string; nomeFantasia: string };

export type LinhaDeRepasse = {
  /** "plataforma" ou o id do guia. */
  destinatarioId: string;
  nome: string;
  papel: "guia" | "plataforma";
  /** Valor líquido dos dias que ele executa (100% do valor combinado). */
  valorDosDiasExecutados: number;
  /** Comissão passiva de 8% por indicar parceiros (só o Guia Anfitrião). */
  comissaoDeIndicacao: number;
  total: number;
  /** Frase pronta para explicar ao leitor de onde vem o valor. */
  explicacao: string;
};

export function executorDoItem(
  item: ItemDaReserva,
  substituicoes: Record<number, ExecutorSubstituto | undefined> = {},
): ExecutorSubstituto {
  return substituicoes[item.numero] ?? { guiaId: item.guiaExecutorId, nomeFantasia: item.guiaExecutorNome };
}

/**
 * Junta o dinheiro de todos os dias e diz quanto cai na conta de cada um.
 * Se um dia foi trocado às 06:30, os 100% do líquido daquele dia vão para o substituto.
 */
export function calcularRepasses(
  reserva: Reserva,
  substituicoes: Record<number, ExecutorSubstituto | undefined> = {},
): LinhaDeRepasse[] {
  const porGuia = new Map<string, LinhaDeRepasse>();

  function linhaDoGuia(id: string, nome: string): LinhaDeRepasse {
    const existente = porGuia.get(id);
    if (existente) return existente;
    const nova: LinhaDeRepasse = {
      destinatarioId: id,
      nome,
      papel: "guia",
      valorDosDiasExecutados: 0,
      comissaoDeIndicacao: 0,
      total: 0,
      explicacao: "",
    };
    porGuia.set(id, nova);
    return nova;
  }

  let plataforma = 0;
  for (const item of reserva.itens) {
    const executor = executorDoItem(item, substituicoes);
    const linha = linhaDoGuia(executor.guiaId, executor.nomeFantasia);
    linha.valorDosDiasExecutados = arredondarCentavos(linha.valorDosDiasExecutados + item.valorLiquidoGuia);

    if (item.comissao8pctAnfitriao > 0 && reserva.anfitriaoId) {
      const anfitriao = linhaDoGuia(reserva.anfitriaoId, reserva.anfitriaoNome ?? "Guia Anfitrião");
      anfitriao.comissaoDeIndicacao = arredondarCentavos(anfitriao.comissaoDeIndicacao + item.comissao8pctAnfitriao);
    }
    plataforma = arredondarCentavos(plataforma + item.taxaPlataforma);
  }

  const linhasDosGuias = Array.from(porGuia.values()).map((linha) => {
    const total = arredondarCentavos(linha.valorDosDiasExecutados + linha.comissaoDeIndicacao);
    const partes: string[] = [];
    if (linha.valorDosDiasExecutados > 0) partes.push("100% do valor líquido dos dias que ele executa");
    if (linha.comissaoDeIndicacao > 0) partes.push("8% de comissão passiva pelos dias dos parceiros do pacote dele");
    return { ...linha, total, explicacao: partes.join(" + ") };
  });
  linhasDosGuias.sort((a, b) => b.total - a.total);

  const linhaDaPlataforma: LinhaDeRepasse = {
    destinatarioId: "plataforma",
    nome: "Bora Viajar!",
    papel: "plataforma",
    valorDosDiasExecutados: 0,
    comissaoDeIndicacao: 0,
    total: plataforma,
    explicacao: "Taxa de tecnologia, seguro de substituição às 06:30 e roteiro inteligente (12%, 14% ou 22%, conforme o dia)",
  };

  return [...linhasDosGuias, linhaDaPlataforma];
}

/** Confere se a soma dos repasses é exatamente o que o turista pagou (nem um centavo a mais ou a menos). */
export function repassesBatemComOTotal(reserva: Reserva, repasses: LinhaDeRepasse[]): boolean {
  const soma = arredondarCentavos(repasses.reduce((total, linha) => total + linha.total, 0));
  return soma === reserva.valorTotalPagoTurista;
}