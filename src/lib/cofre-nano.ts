/*
  COFRE DE FÉRIAS DOS NANO-VIAJANTES (SPEC.md, Seção 2, Tabela 5: `cofre_nano_viajantes`)
  Programa Embaixadores: criadores de conteúdo de 2 mil a 10 mil seguidores (micro seletivo até 50 mil).

  REGRAS DO SPEC (INVIOLÁVEIS):
  1) Bônus de entrada de R$ 150,00 creditado no cadastro, BLOQUEADO (custo zero no dia 1 para o caixa).
  2) O bônus é desbloqueado ao gerar 2 vendas indicadas OU ao reservar um pacote próprio de 4 dias ou mais.
  3) Cashback de 8% do valor dos pacotes comprados pelos seguidores.
  4) Todo crédito vale por 18 meses, contados a partir do dia em que foi creditado. Passou disso, expira.
  5) O DDD do WhatsApp do criador é lido automaticamente (veja src/lib/ddds.ts).

  Este arquivo só tem regras e contas (sem tela). Os valores guardados aqui espelham as colunas da tabela:
  saldo_bonus_entrada_bloqueado, saldo_cashback_disponivel e data_expiracao_18_meses.
*/

import { diasEntreIso } from "@/lib/datas";
import { arredondarCentavos } from "@/lib/precos";

export const BONUS_DE_ENTRADA = 150;
export const TAXA_DO_CASHBACK = 0.08;
export const VALIDADE_EM_MESES = 18;
export const VENDAS_PARA_DESBLOQUEAR = 2;
export const DIAS_DO_PACOTE_PROPRIO = 4;

export const SEGUIDORES_MINIMO = 2000;
export const SEGUIDORES_MAXIMO_IDEAL = 10000;
export const SEGUIDORES_MAXIMO_MICRO = 50000;

/** Texto curto da faixa principal do programa (usado nas páginas). */
export const TEXTO_DA_FAIXA = `${SEGUIDORES_MINIMO.toLocaleString("pt-BR")} a ${SEGUIDORES_MAXIMO_IDEAL.toLocaleString("pt-BR")} seguidores`;

/* ---------------- Faixa de seguidores ---------------- */

export type FaixaDeSeguidores = "abaixo" | "ideal" | "micro" | "acima";

export type ClassificacaoDeSeguidores = {
  faixa: FaixaDeSeguidores;
  /** Verdadeiro quando a pessoa pode abrir o cofre. */
  podeEntrar: boolean;
  titulo: string;
  explicacao: string;
};

export function classificarSeguidores(seguidores: number): ClassificacaoDeSeguidores {
  if (seguidores < SEGUIDORES_MINIMO) {
    return {
      faixa: "abaixo",
      podeEntrar: false,
      titulo: "Ainda abaixo da faixa do programa",
      explicacao: `O programa começa em ${SEGUIDORES_MINIMO.toLocaleString("pt-BR")} seguidores. Volte quando chegar lá!`,
    };
  }
  if (seguidores <= SEGUIDORES_MAXIMO_IDEAL) {
    return {
      faixa: "ideal",
      podeEntrar: true,
      titulo: "Faixa ideal de Nano-Viajante",
      explicacao: "De 2 mil a 10 mil seguidores: é o público principal do programa.",
    };
  }
  if (seguidores <= SEGUIDORES_MAXIMO_MICRO) {
    return {
      faixa: "micro",
      podeEntrar: true,
      titulo: "Micro-influenciador (entrada seletiva)",
      explicacao: "De 10 mil a 50 mil seguidores: aceitamos de forma seletiva, com análise do perfil.",
    };
  }
  return {
    faixa: "acima",
    podeEntrar: false,
    titulo: "Acima da faixa do programa",
    explicacao: "Por enquanto o programa Embaixadores atende criadores de até 50 mil seguidores.",
  };
}

/* ---------------- Datas (sempre texto AAAA-MM-DD) ---------------- */

/** Soma meses a uma data. Se o dia não existir no mês final, usa o último dia (31/08 + 6 meses = 28/02). */
export function somarMeses(dataIso: string, meses: number): string {
  const [ano, mes, dia] = dataIso.split("-").map(Number);
  const totalDeMeses = mes - 1 + meses;
  const novoAno = ano + Math.floor(totalDeMeses / 12);
  const novoMes = ((totalDeMeses % 12) + 12) % 12;
  const ultimoDiaDoMes = new Date(novoAno, novoMes + 1, 0).getDate();
  const novoDia = Math.min(dia, ultimoDiaDoMes);
  return `${String(novoAno).padStart(4, "0")}-${String(novoMes + 1).padStart(2, "0")}-${String(novoDia).padStart(2, "0")}`;
}

/** Quantos dias faltam entre duas datas (negativo se já passou). */
export const diasEntre = diasEntreIso;

/* ---------------- Cupom e endereço da vitrine ---------------- */

/** "@apenasmis" -> "apenasmis" (só letras e números, minúsculas). */
export function limparInstagram(texto: string): string {
  return texto
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "");
}

export function instagramValido(texto: string): boolean {
  const limpo = limparInstagram(texto);
  return limpo.length >= 2 && limpo.length <= 30;
}

/** "apenasmis" -> "APENAS10". Cupom exclusivo do criador (SPEC: Ex.: MIS10). */
export function gerarCupom(instagram: string): string {
  const letras = limparInstagram(instagram).replace(/[^a-z]/g, "").toUpperCase();
  return `${letras.slice(0, 6) || "BORA"}10`;
}

/** Página da vitrine do criador: boraviajar.com.br/roteiro/<slug>. */
export function gerarSlugDaVitrine(instagram: string): string {
  return limparInstagram(instagram).replace(/[._]+/g, "-").replace(/^-|-$/g, "");
}

/* ---------------- O cofre ---------------- */

export type TipoDeLancamento = "bonus-entrada" | "cashback";

/** Cada entrada de dinheiro no cofre, com a própria validade de 18 meses. */
export type LancamentoDoCofre = {
  id: string;
  tipo: TipoDeLancamento;
  valor: number;
  descricao: string;
  /** Dia em que o valor foi creditado. */
  creditadoEmIso: string;
  /** Último dia em que o valor pode ser usado (18 meses depois do crédito). */
  expiraEmIso: string;
  /** Verdadeiro quando o valor já pode ser usado. O bônus de entrada começa bloqueado. */
  liberado: boolean;
};

export type Cofre = {
  nomeCriador: string;
  instagram: string;
  whatsapp: string;
  dddOrigem: string;
  seguidores: number;
  faixa: FaixaDeSeguidores;
  cupom: string;
  slugDaVitrine: string;
  criadoEmIso: string;
  /** "Hoje" do cofre. Na simulação pode ser adiantado para mostrar a validade de 18 meses. */
  hojeIso: string;
  vendasIndicadas: number;
  /** Maior pacote próprio já reservado pelo criador (em dias). */
  maiorPacoteProprioEmDias: number;
  bonusDesbloqueadoEmIso: string | null;
  lancamentos: LancamentoDoCofre[];
};

export type DadosDeCadastro = {
  nomeCriador: string;
  instagram: string;
  whatsapp: string;
  dddOrigem: string;
  seguidores: number;
};

/** Cria o cofre já com o bônus de R$ 150 creditado e bloqueado. */
export function criarCofre(dados: DadosDeCadastro, hojeIso: string): Cofre {
  const instagram = limparInstagram(dados.instagram);
  return {
    nomeCriador: dados.nomeCriador.trim(),
    instagram,
    whatsapp: dados.whatsapp,
    dddOrigem: dados.dddOrigem,
    seguidores: dados.seguidores,
    faixa: classificarSeguidores(dados.seguidores).faixa,
    cupom: gerarCupom(instagram),
    slugDaVitrine: gerarSlugDaVitrine(instagram),
    criadoEmIso: hojeIso,
    hojeIso,
    vendasIndicadas: 0,
    maiorPacoteProprioEmDias: 0,
    bonusDesbloqueadoEmIso: null,
    lancamentos: [
      {
        id: "bonus-de-entrada",
        tipo: "bonus-entrada",
        valor: BONUS_DE_ENTRADA,
        descricao: "Bônus de entrada do programa Embaixadores",
        creditadoEmIso: hojeIso,
        expiraEmIso: somarMeses(hojeIso, VALIDADE_EM_MESES),
        liberado: false,
      },
    ],
  };
}

/** Desbloqueia o bônus quando uma das duas condições do SPEC é cumprida. */
function avaliarDesbloqueio(cofre: Cofre): Cofre {
  if (cofre.bonusDesbloqueadoEmIso) return cofre;
  const cumpriuVendas = cofre.vendasIndicadas >= VENDAS_PARA_DESBLOQUEAR;
  const cumpriuPacote = cofre.maiorPacoteProprioEmDias >= DIAS_DO_PACOTE_PROPRIO;
  if (!cumpriuVendas && !cumpriuPacote) return cofre;

  // Só desbloqueia se o bônus ainda estiver dentro dos 18 meses.
  const bonus = cofre.lancamentos.find((lancamento) => lancamento.tipo === "bonus-entrada");
  if (!bonus || cofre.hojeIso > bonus.expiraEmIso) return cofre;

  return {
    ...cofre,
    bonusDesbloqueadoEmIso: cofre.hojeIso,
    lancamentos: cofre.lancamentos.map((lancamento) =>
      lancamento.tipo === "bonus-entrada" ? { ...lancamento, liberado: true } : lancamento,
    ),
  };
}

/** Cashback de 8% sobre o valor total pago pelo seguidor. */
export function calcularCashback(valorTotalPagoPeloSeguidor: number): number {
  return arredondarCentavos(valorTotalPagoPeloSeguidor * TAXA_DO_CASHBACK);
}

/** Um seguidor comprou um pacote com o cupom do criador: soma a venda e credita 8%. */
export function registrarVendaIndicada(cofre: Cofre, valorTotalPagoPeloSeguidor: number): Cofre {
  const numeroDaVenda = cofre.vendasIndicadas + 1;
  const comCashback: Cofre = {
    ...cofre,
    vendasIndicadas: numeroDaVenda,
    lancamentos: [
      ...cofre.lancamentos,
      {
        id: `cashback-${numeroDaVenda}`,
        tipo: "cashback",
        valor: calcularCashback(valorTotalPagoPeloSeguidor),
        descricao: `Cashback de 8% da venda indicada nº ${numeroDaVenda}`,
        creditadoEmIso: cofre.hojeIso,
        expiraEmIso: somarMeses(cofre.hojeIso, VALIDADE_EM_MESES),
        liberado: true,
      },
    ],
  };
  return avaliarDesbloqueio(comCashback);
}

/** O criador reservou um pacote próprio. Com 4 dias ou mais, o bônus é desbloqueado. */
export function registrarPacoteProprio(cofre: Cofre, dias: number): Cofre {
  return avaliarDesbloqueio({ ...cofre, maiorPacoteProprioEmDias: Math.max(cofre.maiorPacoteProprioEmDias, dias) });
}

/** Simulação: o tempo passa. Serve para mostrar a validade de 18 meses funcionando. */
export function avancarTempo(cofre: Cofre, meses: number): Cofre {
  return { ...cofre, hojeIso: somarMeses(cofre.hojeIso, meses) };
}

/* ---------------- Situação (o que aparece na tela) ---------------- */

export type StatusDoLancamento = "bloqueado" | "disponivel" | "expirado";

export function statusDoLancamento(lancamento: LancamentoDoCofre, hojeIso: string): StatusDoLancamento {
  if (hojeIso > lancamento.expiraEmIso) return "expirado";
  return lancamento.liberado ? "disponivel" : "bloqueado";
}

export type SituacaoDoCofre = {
  /** Bônus de entrada ainda bloqueado e dentro da validade (coluna saldo_bonus_entrada_bloqueado). */
  saldoBonusBloqueado: number;
  /** Cashback + bônus liberado, dentro da validade (coluna saldo_cashback_disponivel). */
  saldoDisponivel: number;
  saldoCashbackDisponivel: number;
  saldoBonusLiberado: number;
  /** Total que já caducou (passou de 18 meses). */
  saldoExpirado: number;
  /** Data em que o próximo valor com saldo vai expirar (coluna data_expiracao_18_meses). */
  proximaExpiracaoIso: string | null;
  diasParaProximaExpiracao: number | null;
  vendasQueFaltam: number;
};

export function situacaoDoCofre(cofre: Cofre): SituacaoDoCofre {
  let bloqueado = 0;
  let cashback = 0;
  let bonusLiberado = 0;
  let expirado = 0;
  let proximaExpiracao: string | null = null;

  for (const lancamento of cofre.lancamentos) {
    const status = statusDoLancamento(lancamento, cofre.hojeIso);
    if (status === "expirado") {
      expirado += lancamento.valor;
      continue;
    }
    if (status === "bloqueado") bloqueado += lancamento.valor;
    else if (lancamento.tipo === "cashback") cashback += lancamento.valor;
    else bonusLiberado += lancamento.valor;

    if (proximaExpiracao === null || lancamento.expiraEmIso < proximaExpiracao) proximaExpiracao = lancamento.expiraEmIso;
  }

  return {
    saldoBonusBloqueado: arredondarCentavos(bloqueado),
    saldoCashbackDisponivel: arredondarCentavos(cashback),
    saldoBonusLiberado: arredondarCentavos(bonusLiberado),
    saldoDisponivel: arredondarCentavos(cashback + bonusLiberado),
    saldoExpirado: arredondarCentavos(expirado),
    proximaExpiracaoIso: proximaExpiracao,
    diasParaProximaExpiracao: proximaExpiracao ? diasEntre(cofre.hojeIso, proximaExpiracao) : null,
    vendasQueFaltam: Math.max(0, VENDAS_PARA_DESBLOQUEAR - cofre.vendasIndicadas),
  };
}

/** Linha no formato da tabela `cofre_nano_viajantes` (pronta para gravar no Supabase quando for conectado). */
export function paraLinhaDaTabela(cofre: Cofre) {
  const situacao = situacaoDoCofre(cofre);
  return {
    nome_criador: cofre.nomeCriador,
    instagram_handle: `@${cofre.instagram}`,
    whatsapp_criador: cofre.whatsapp,
    ddd_origem: cofre.dddOrigem,
    numero_seguidores: cofre.seguidores,
    codigo_cupom_exclusivo: cofre.cupom,
    slug_vitrine_viagem: cofre.slugDaVitrine,
    saldo_bonus_entrada_bloqueado: situacao.saldoBonusBloqueado,
    saldo_cashback_disponivel: situacao.saldoDisponivel,
    data_expiracao_18_meses: situacao.proximaExpiracaoIso ?? somarMeses(cofre.criadoEmIso, VALIDADE_EM_MESES),
  };
}
