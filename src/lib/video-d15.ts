/*
  VÍDEO PÓS-FECHAMENTO "D-15" (SPEC.md, Seção 3.3, item 4, e Tabela 4: `video_d15_checklist_enviado`)

  Disparado automaticamente no WhatsApp do turista 15 dias antes do check-in, com o Checklist Oficial
  do que levar para aquele destino e os links de afiliados do Mercado Livre e da Amazon.

  Este arquivo contém:
  - a regra dos 15 dias (quando disparar e quem já está na hora);
  - o checklist de cada destino, ajustado aos passeios que o turista comprou;
  - o texto da mensagem do WhatsApp.
  Nesta demonstração, quem aperta o "disparo" é o simulador da tela. Em produção, uma rotina diária
  procura as reservas com `video_d15_checklist_enviado = FALSE` cujo check-in é daqui a 15 dias.
*/

import { linkDaLoja, type Loja } from "@/lib/afiliados";
import { diasEntreIso, somarDiasIso } from "@/lib/datas";
import type { Reserva } from "@/lib/fechamento";
import { buscarPasseioPorId } from "@/lib/guias-demo";
import { URL_DO_SITE } from "@/lib/site";

export const DIAS_DE_ANTECEDENCIA_DO_D15 = 15;

/* ---------------- A regra dos 15 dias ---------------- */

/** Dia em que o vídeo deve sair: 15 dias antes do check-in (AAAA-MM-DD). */
export function dataDoDisparoD15(dataCheckinIso: string): string {
  return somarDiasIso(dataCheckinIso, -DIAS_DE_ANTECEDENCIA_DO_D15);
}

/** Dia da compra no horário local (a reserva guarda o carimbo em UTC, que pode cair no dia seguinte à noite). */
export function diaDaCompraIso(reserva: Reserva): string {
  const compra = new Date(reserva.criadaEmIso);
  return `${compra.getFullYear()}-${String(compra.getMonth() + 1).padStart(2, "0")}-${String(compra.getDate()).padStart(2, "0")}`;
}

/** A compra foi feita com menos de 15 dias de antecedência? Nesse caso o vídeo sai logo após o pagamento. */
export function compraTardiaParaOD15(reserva: Reserva): boolean {
  return diaDaCompraIso(reserva) > dataDoDisparoD15(reserva.dataCheckinIso);
}

/** Dia real em que o robô deve disparar (a data do D-15, ou o dia da compra se ela foi tardia). */
export function diaPrevistoDoDisparo(reserva: Reserva): string {
  return compraTardiaParaOD15(reserva) ? diaDaCompraIso(reserva) : dataDoDisparoD15(reserva.dataCheckinIso);
}

/**
 * Regra da rotina diária: esta reserva deve receber o vídeo hoje?
 * Sim, se ainda não foi enviado, já chegou o dia do disparo e a viagem ainda não começou.
 */
export function precisaDispararD15(reserva: Reserva, hojeIso: string, jaEnviado: boolean): boolean {
  if (jaEnviado) return false;
  return hojeIso >= diaPrevistoDoDisparo(reserva) && hojeIso <= reserva.dataCheckinIso;
}

export type SituacaoDoD15 =
  | { tipo: "enviado" }
  | { tipo: "na-hora" }
  | { tipo: "agendado"; diasParaODisparo: number }
  | { tipo: "viagem-passou" };

export function situacaoDoD15(reserva: Reserva, hojeIso: string, jaEnviado: boolean): SituacaoDoD15 {
  if (jaEnviado) return { tipo: "enviado" };
  if (hojeIso > reserva.dataCheckinIso) return { tipo: "viagem-passou" };
  if (precisaDispararD15(reserva, hojeIso, false)) return { tipo: "na-hora" };
  return { tipo: "agendado", diasParaODisparo: diasEntreIso(hojeIso, diaPrevistoDoDisparo(reserva)) };
}

/* ---------------- Checklist por destino ---------------- */

export type ItemDoChecklist = {
  id: string;
  emoji: string;
  nome: string;
  /** Por que levar (aparece no vídeo e na lista). */
  motivo: string;
  /** O que digitar na busca das lojas. */
  termoDeBusca: string;
};

export type ChecklistDoDestino = {
  titulo: string;
  itens: ItemDoChecklist[];
};

const ITENS = {
  sapatilha: { id: "sapatilha", emoji: "👟", nome: "Sapatilha Aquática Neoprene", motivo: "Protege os pés dos corais e das pedras nas piscinas naturais", termoDeBusca: "sapatilha aquatica neoprene" },
  camisaUv: { id: "camisa-uv", emoji: "👕", nome: "Camisa UV50+", motivo: "Proteção de verdade contra o sol forte, sem refazer o protetor toda hora", termoDeBusca: "camisa uv50 protecao solar" },
  protetor: { id: "protetor", emoji: "🧴", nome: "Protetor Solar", motivo: "Fator 50 ou mais para o rosto e o corpo", termoDeBusca: "protetor solar fps 50" },
  capinha: { id: "capinha", emoji: "📱", nome: "Capinha Impermeável IPX8", motivo: "Fotos dentro d'água sem arriscar o celular", termoDeBusca: "capinha impermeavel celular ipx8" },
  oculos: { id: "oculos", emoji: "🕶️", nome: "Óculos Polarizado", motivo: "Corta o reflexo do sol na água e na areia", termoDeBusca: "oculos de sol polarizado" },
  bolsaTermica: { id: "bolsa-termica", emoji: "🧊", nome: "Bolsa Térmica Flexível", motivo: "Mantém a bebida e o lanche gelados no passeio", termoDeBusca: "bolsa termica flexivel" },
  casaco: { id: "casaco", emoji: "🧥", nome: "Casaco Corta-Vento Térmico", motivo: "A serra esfria rápido, e nos cânions o vento é forte", termoDeBusca: "casaco corta vento termico" },
  gorroLuvas: { id: "gorro-luvas", emoji: "🧣", nome: "Gorro, Cachecol e Luvas", motivo: "Para as noites e as manhãs frias", termoDeBusca: "kit gorro cachecol luvas inverno" },
  meiaTermica: { id: "meia-termica", emoji: "🧦", nome: "Meia Térmica", motivo: "Pés quentes deixam o passeio muito mais gostoso", termoDeBusca: "meia termica" },
  botaImpermeavel: { id: "bota-impermeavel", emoji: "🥾", nome: "Bota ou Tênis Impermeável", motivo: "Solado aderente para chuva, trilha e calçadas molhadas", termoDeBusca: "tenis impermeavel trilha" },
  hidratante: { id: "hidratante", emoji: "💧", nome: "Hidratante e Protetor Labial", motivo: "O ar seco e o frio ressecam a pele", termoDeBusca: "hidratante corporal protetor labial" },
  capaDeChuva: { id: "capa-de-chuva", emoji: "☔", nome: "Capa de Chuva Leve", motivo: "O tempo muda rápido; cabe na bolsa", termoDeBusca: "capa de chuva leve poncho" },
  tenisDeTrilha: { id: "tenis-de-trilha", emoji: "🥾", nome: "Tênis ou Bota de Trilha", motivo: "Aderência em pedras, ladeiras e trilhas de cachoeira", termoDeBusca: "tenis de trilha" },
  repelente: { id: "repelente", emoji: "🦟", nome: "Repelente", motivo: "Para trilhas, cachoeiras e fim de tarde", termoDeBusca: "repelente de insetos" },
  garrafa: { id: "garrafa", emoji: "🥤", nome: "Garrafa Térmica", motivo: "Água sempre por perto, gelada ou quente", termoDeBusca: "garrafa termica 750ml" },
  mochila: { id: "mochila", emoji: "🎒", nome: "Mochila Leve com Capa Impermeável", motivo: "Leva o essencial do dia e protege contra a chuva", termoDeBusca: "mochila leve com capa de chuva" },
  boneProtetor: { id: "bone", emoji: "🧢", nome: "Boné ou Chapéu", motivo: "Sombra no rosto durante os passeios ao ar livre", termoDeBusca: "bone chapeu protecao uv" },
  toalha: { id: "toalha", emoji: "🏖️", nome: "Toalha de Secagem Rápida", motivo: "Seca em minutos e ocupa pouco espaço", termoDeBusca: "toalha secagem rapida" },
  buff: { id: "buff", emoji: "🧣", nome: "Lenço Tipo Buff", motivo: "Protege do sol e da poeira nos passeios de buggy e 4x4", termoDeBusca: "buff lenco protecao uv" },
  enjoo: { id: "enjoo", emoji: "💊", nome: "Pulseira Antienjoo", motivo: "Ajuda em passeios de barco (consulte seu médico antes de tomar qualquer remédio)", termoDeBusca: "pulseira antienjoo" },
  calcadoConfortavel: { id: "calcado-confortavel", emoji: "👞", nome: "Calçado Fechado e Confortável", motivo: "Ruas de pedra e ladeiras pedem solado antiderrapante", termoDeBusca: "tenis confortavel antiderrapante" },
} satisfies Record<string, ItemDoChecklist>;

/** Os 6 itens oficiais de cada polo (o do litoral é exatamente o do SPEC). */
const BASE_POR_POLO: Record<string, ItemDoChecklist[]> = {
  "joao-pessoa": [ITENS.sapatilha, ITENS.camisaUv, ITENS.protetor, ITENS.capinha, ITENS.oculos, ITENS.bolsaTermica],
  "serra-gaucha": [ITENS.casaco, ITENS.gorroLuvas, ITENS.meiaTermica, ITENS.botaImpermeavel, ITENS.hidratante, ITENS.capaDeChuva],
  "minas-gerais": [ITENS.tenisDeTrilha, ITENS.capaDeChuva, ITENS.repelente, ITENS.garrafa, ITENS.mochila, ITENS.boneProtetor],
};

/** Itens extras que entram quando o turista comprou certo tipo de passeio. */
const EXTRAS_POR_EXPERIENCIA: Record<string, ItemDoChecklist[]> = {
  buggy: [ITENS.buff],
  nautico: [ITENS.enjoo],
  canions: [ITENS.casaco],
  cultural: [ITENS.calcadoConfortavel],
  barroco: [ITENS.calcadoConfortavel],
  "cidades-historicas": [ITENS.calcadoConfortavel],
  cachoeiras: [ITENS.toalha],
};

const TITULO_DO_POLO: Record<string, string> = {
  "joao-pessoa": "Praia, sol e piscinas naturais",
  "serra-gaucha": "Frio, serra e cânions",
  "minas-gerais": "Trilhas, cachoeiras e cidades históricas",
};

/** Checklist oficial do destino, mais os itens extras dos passeios comprados (sem repetir nenhum). */
export function montarChecklist(reserva: Reserva): ChecklistDoDestino {
  const base = BASE_POR_POLO[reserva.poloId] ?? BASE_POR_POLO["joao-pessoa"];
  const itens: ItemDoChecklist[] = [...base];
  const jaTem = new Set(itens.map((item) => item.id));

  for (const dia of reserva.itens) {
    const passeio = buscarPasseioPorId(dia.passeioId);
    for (const experiencia of passeio?.experienciaIds ?? []) {
      for (const extra of EXTRAS_POR_EXPERIENCIA[experiencia] ?? []) {
        if (!jaTem.has(extra.id)) {
          itens.push(extra);
          jaTem.add(extra.id);
        }
      }
    }
  }

  return { titulo: TITULO_DO_POLO[reserva.poloId] ?? "Checklist de bagagem", itens };
}

export type LinkDeCompra = { loja: Loja; endereco: string };

export function linksDeCompra(item: ItemDoChecklist): LinkDeCompra[] {
  return (["mercado-livre", "amazon"] as const).map((loja) => ({ loja, endereco: linkDaLoja(loja, item.termoDeBusca) }));
}

/* ---------------- Mensagem do WhatsApp ---------------- */

export function enderecoDoD15(reserva: Reserva): string {
  return `${URL_DO_SITE}/reserva?codigo=${encodeURIComponent(reserva.codigoVoucher)}#d15`;
}

/** Texto enviado ao turista no WhatsApp junto com o vídeo. */
export function mensagemDoD15(reserva: Reserva, checklist: ChecklistDoDestino): string {
  const primeiroNome = reserva.nomeTurista.split(" ")[0];
  const lista = checklist.itens.map((item) => `${item.emoji} ${item.nome}`).join("\n");
  return (
    `Oi, ${primeiroNome}! 🌴 Faltam *${DIAS_DE_ANTECEDENCIA_DO_D15} dias* para a viagem a ${reserva.poloNome}!\n` +
    `Preparamos um vídeo com o checklist do que levar (${checklist.titulo.toLowerCase()}):\n\n${lista}\n\n` +
    `▶️ Veja o vídeo e onde comprar (Mercado Livre e Amazon): ${enderecoDoD15(reserva)}\n` +
    `Dá tempo de comprar com calma e receber em casa. Alguns links são de afiliados: o Bora Viajar! pode ganhar uma ` +
    `pequena comissão, sem custo extra para você.`
  );
}
