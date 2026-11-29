"use client";

/*
  MODO DONO (SPEC.md, Seção 3.5, item 2)

  Regras e textos da Barra de Controle de Bolso do guia. Nada aqui chama WhatsApp, banco ou
  cobrança de verdade: tudo é simulação que fica guardada no navegador, no mesmo espírito de
  `edicoes-do-guia.ts`. Os valores vêm das regras reais de `precos.ts`.
*/

import { useMemo, useSyncExternalStore } from "react";

import { horarioEmMinutos } from "@/lib/calendario";
import { perfilOperacionalDoGuia } from "@/lib/contatos-demo";
import { converterTextoEmData, hojeEmTexto, somarDiasIso } from "@/lib/datas";
import type { EdicoesDoGuia } from "@/lib/edicoes-do-guia";
import type { Guia, Passeio } from "@/lib/guias-demo";
import { calcularDivisaoDoDia, formatarMoeda } from "@/lib/precos";
import { descobrirTemporada, NOMES_DAS_TEMPORADAS, type Temporada } from "@/lib/temporadas";

/* ---------------- Datas ---------------- */

function assinarNada() {
  return () => {};
}

/**
 * Hoje (AAAA-MM-DD). Antes de a página abrir no navegador devolve null, porque o servidor não
 * pode saber a data do aparelho do guia.
 */
export function useDataDeHojeIso(): string | null {
  return useSyncExternalStore(assinarNada, hojeEmTexto, () => null);
}

/** Ex.: "sexta-feira, 14 de novembro". */
export function descreverDataIso(dataIso: string): string {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(
    converterTextoEmData(dataIso),
  );
}

/** Ex.: "sex., 14/11". */
export function descreverDataIsoCurta(dataIso: string): string {
  const data = converterTextoEmData(dataIso);
  const semana = new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(data).replace(".", "");
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  return `${semana}., ${dia}/${mes}`;
}

export function amanhaIso(hojeIso: string): string {
  return somarDiasIso(hojeIso, 1);
}

/* ---------------- Dias bloqueados e vagas ---------------- */

export function diaEstaBloqueado(edicoes: EdicoesDoGuia, dataIso: string): boolean {
  return (edicoes.diasBloqueados ?? []).includes(dataIso);
}

/** Liga ou desliga o bloqueio de um dia e devolve a nova lista (sempre em ordem de data). */
export function alternarBloqueioDoDia(diasBloqueados: string[] | undefined, dataIso: string): string[] {
  const atuais = diasBloqueados ?? [];
  const novos = atuais.includes(dataIso) ? atuais.filter((dia) => dia !== dataIso) : [...atuais, dataIso];
  return novos.sort();
}

export function vagasVendidasNaAreia(edicoes: EdicoesDoGuia, passeioId: string, dataIso: string): number {
  return edicoes.vagasVendidasNaAreia?.[passeioId]?.[dataIso] ?? 0;
}

/** Quantas vagas ainda restam num passeio compartilhado, depois das vendidas na areia. */
export function vagasRestantes(passeio: Passeio, vendidasNaAreia: number): number {
  return Math.max(0, passeio.capacidade - vendidasNaAreia);
}

/**
 * Soma ou tira uma vaga vendida na areia. Nunca fica abaixo de zero nem passa da capacidade.
 * `variacao` = +1 vende uma vaga (restam menos); -1 devolve uma vaga.
 */
export function ajustarVagasVendidas(
  anterior: Record<string, Record<string, number>> | undefined,
  passeio: Passeio,
  dataIso: string,
  variacao: 1 | -1,
): Record<string, Record<string, number>> {
  const base = anterior ?? {};
  const atual = base[passeio.id]?.[dataIso] ?? 0;
  const novo = Math.min(passeio.capacidade, Math.max(0, atual + variacao));
  return { ...base, [passeio.id]: { ...(base[passeio.id] ?? {}), [dataIso]: novo } };
}

/* ---------------- Cobrança express ---------------- */

export type CobrancaExpress = {
  /** Mensagem pronta, no formato do Card Oficial de Embarque. */
  texto: string;
  valorLiquidoDoGuia: number;
  totalDoCliente: number;
  temporada: Temporada;
  nomeDaTemporada: string;
};

/**
 * Monta o card que o guia envia a um cliente que o chamou no WhatsApp pessoal.
 * O valor líquido é o que o guia já cadastrou para a temporada da data escolhida (100% dele).
 * O cliente paga o líquido mais a taxa do Link da Bio no dia do próprio guia (+12%),
 * calculada pela regra real `calcularDivisaoDoDia`.
 */
export function montarCobrancaExpress(
  guia: Guia,
  passeio: Passeio,
  dataIso: string,
  nomeDoCliente: string,
): CobrancaExpress {
  const temporada = descobrirTemporada(converterTextoEmData(dataIso), guia.uf);
  const valorLiquidoDoGuia = passeio.valoresLiquidos[temporada];
  const divisao = calcularDivisaoDoDia(valorLiquidoDoGuia, { viaLinkDaBio: true, diaDoAnfitriao: true });
  const contato = perfilOperacionalDoGuia(guia);

  const cliente = nomeDoCliente.trim();
  const horario =
    horarioEmMinutos(passeio.horarioSaida) !== null
      ? `Esteja na recepção às ${passeio.horarioSaida}`
      : "O guia combina o horário exato conforme a maré";
  const embarque =
    passeio.tipoEmbarque === "hotel"
      ? "Busca no hotel (você informa o hotel ao pagar)"
      : "Ponto de encontro fixo (o guia envia o mapa)";
  const recomendacoes = passeio.regrasDaVespera.trim() || "Sem recomendações especiais. Bom passeio!";
  const nomeDoPasseio = passeio.titulo.split(" - ")[0];

  const texto =
    `*Card Oficial de Embarque* · ${nomeDoPasseio}\n` +
    (cliente ? `Para: ${cliente}\n` : "") +
    `Data: ${descreverDataIso(dataIso)}\n` +
    `${horario}\n` +
    `Embarque: ${embarque}\n` +
    `Leve / regras: ${recomendacoes}\n` +
    `Guia: *${guia.nomeFantasia}* · ${contato.veiculoModelo} · placa *${contato.placa}*\n` +
    `Valor: *${formatarMoeda(divisao.totalPagoTurista)}* (taxa de conveniência incluída)\n` +
    `Pague pelo link seguro abaixo. Assim que o pagamento cair, você recebe o voucher com o horário exato, a foto do carro e o evento na sua agenda.`;

  return {
    texto,
    valorLiquidoDoGuia,
    totalDoCliente: divisao.totalPagoTurista,
    temporada,
    nomeDaTemporada: NOMES_DAS_TEMPORADAS[temporada],
  };
}

/* ---------------- Extrato dos 8% ---------------- */

const PREFIXO_DAS_RESERVAS = "bora-viajar:reserva:";

function assinarArmazenamento(aoMudar: () => void) {
  window.addEventListener("storage", aoMudar);
  return () => window.removeEventListener("storage", aoMudar);
}

/** Soma, nas reservas deste navegador, as comissões de 8% que o guia ganhou como anfitrião. */
function lerResumoDasComissoes(guiaId: string): string {
  let centavos = 0;
  let quantidade = 0;
  try {
    for (let posicao = 0; posicao < window.localStorage.length; posicao++) {
      const chave = window.localStorage.key(posicao);
      if (!chave || !chave.startsWith(PREFIXO_DAS_RESERVAS)) continue;
      const lida = JSON.parse(window.localStorage.getItem(chave) ?? "null") as {
        anfitriaoId?: string | null;
        valorComissaoAnfitriao?: number;
      } | null;
      if (lida && lida.anfitriaoId === guiaId) {
        quantidade += 1;
        centavos += Math.round((lida.valorComissaoAnfitriao ?? 0) * 100);
      }
    }
  } catch {
    // armazenamento bloqueado: o extrato fica zerado
  }
  return `${quantidade}|${centavos}`;
}

export type ExtratoDosOito = { quantidadeDeReservas: number; comissaoTotal: number };

/** Extrato dos 8% do guia, lido das reservas feitas pelo link dele neste navegador (simulação). */
export function useExtratoDosOito(guiaId: string): ExtratoDosOito {
  const resumo = useSyncExternalStore(assinarArmazenamento, () => lerResumoDasComissoes(guiaId), () => "0|0");
  return useMemo(() => {
    const [quantidade, centavos] = resumo.split("|").map(Number);
    return { quantidadeDeReservas: quantidade, comissaoTotal: centavos / 100 };
  }, [resumo]);
}
