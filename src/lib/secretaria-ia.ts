/*
  SECRETÁRIA CONCIERGE IA 24H DO GUIA
  Responde o turista dentro da página do guia (Link da Bio Blindado), a qualquer hora.

  COMO FUNCIONA HOJE (honesto): é um motor de respostas por regras. Ele entende a pergunta
  em português, descobre o passeio, a data e o número de pessoas e responde com os DADOS REAIS
  da página (preços por temporada, horários, paradas, parceiros de confiança). Quando não sabe,
  diz que não sabe e encaminha ao guia: nunca inventa. Mais adiante este mesmo módulo pode ser
  ligado a um modelo de linguagem (IA generativa) sem mudar a tela.

  REGRAS DO SPEC.md QUE ELA OBEDECE
  - 3.1: preço = valor líquido do guia + 12% (passeio do próprio anfitrião no Link da Bio) ou
         + 22% (passeio de parceiro). Sem pechincha no chat da IA. Ambiente blindado: nunca
         recomenda outros guias além dos parceiros de confiança do próprio anfitrião.
  - 3.2: linha do tempo anti-furo 19h -> 20h -> 06h -> 06h30 e substituição automática.
  - 3.3: gangorra fisiológica (nível de esforço) e maré baixa até 0,3 m.
*/

import { inicioDoDia } from "@/lib/datas";
import { certificadoVigenteNaData, type Guia, type Passeio } from "@/lib/guias-demo";
import { descreverEsforco } from "@/lib/motor-roteiro";
import { formatarAlturaDaMare, formatarMinutosComoHorario, melhorMareDeManha } from "@/lib/mares";
import {
  TAXA_LINK_DA_BIO_PROPRIO,
  TAXA_PORTAL,
  calcularPrecoFinal,
  formatarMoeda,
} from "@/lib/precos";
import {
  NOMES_DAS_TEMPORADAS,
  ORDEM_DAS_TEMPORADAS,
  descobrirTemporada,
  descreverMesesDaTemporada,
  type Temporada,
} from "@/lib/temporadas";

export type ContextoDaSecretaria = {
  guia: Guia;
  /** Passeios do próprio guia (já com as edições dele). */
  passeios: Passeio[];
  /** Parceiros de confiança complementares escolhidos pelo guia. */
  parceiros: Guia[];
  passeiosDosParceiros: Passeio[];
  /** Momento da pergunta (criado no clique de enviar, nunca durante a renderização). */
  agora: Date;
};

/** Assuntos que a secretária lembra para entender perguntas de continuação ("e em 18 de janeiro?"). */
export type Assunto = "preco" | "horario" | "embarque" | "levar" | "mare" | "esforco";

/** O que a secretária lembra durante a conversa (para entender "e na alta temporada?"). */
export type MemoriaDaConversa = {
  passeioId: string | null;
  data: Date | null;
  /** Temporada pedida direto pelo turista ("e na baixa?"), sem uma data. */
  temporada: Temporada | null;
  pessoas: number | null;
  assunto: Assunto | null;
};

export type AcaoDaResposta = { tipo: "montar-roteiro" | "ver-passeios"; rotulo: string };

export type RespostaDaSecretaria = {
  texto: string;
  sugestoes: string[];
  acao: AcaoDaResposta | null;
  memoria: MemoriaDaConversa;
};

export const MEMORIA_INICIAL: MemoriaDaConversa = {
  passeioId: null,
  data: null,
  temporada: null,
  pessoas: null,
  assunto: null,
};

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/* ---------------- Ferramentas de leitura do texto ---------------- */

/** Minúsculas, sem acentos e sem pontuação: facilita reconhecer palavras. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9/ ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const PALAVRAS_SEM_VALOR = new Set([
  "de", "da", "do", "das", "dos", "em", "no", "na", "nos", "nas", "para", "pra", "com", "sem",
  "que", "qual", "quais", "quanto", "tem", "uma", "uns", "umas", "por", "sobre", "esse", "essa",
  "isso", "voce", "voces", "para", "ele", "ela", "mais", "muito", "como", "onde", "quando",
  "passeio", "passeios", "preco", "valor", "custa", "horario", "saida", "volta",
]);

function nomeDoMes(data: Date): string {
  return MESES[data.getMonth()];
}

function descreverData(data: Date): string {
  return `${data.getDate()} de ${nomeDoMes(data)}`;
}

function montarDataValida(dia: number, mes: number, ano: number): Date | null {
  const data = new Date(ano, mes - 1, dia);
  const valida = data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
  return valida ? data : null;
}

/** Usa o ano atual se a data ainda não passou; senão, o próximo ano. */
function escolherAno(dia: number, mes: number, hoje: Date): Date | null {
  const inicioHoje = inicioDoDia(hoje);
  const esteAno = montarDataValida(dia, mes, hoje.getFullYear());
  if (esteAno && esteAno.getTime() >= inicioHoje.getTime()) return esteAno;
  return montarDataValida(dia, mes, hoje.getFullYear() + 1);
}

/** Entende "18/01", "18/01/2027", "dia 18 de janeiro" ou só "janeiro". */
export function extrairData(textoNormalizado: string, hoje: Date): Date | null {
  const numerica = textoNormalizado.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (numerica) {
    const dia = Number(numerica[1]);
    const mes = Number(numerica[2]);
    if (numerica[3]) {
      const ano = numerica[3].length === 2 ? 2000 + Number(numerica[3]) : Number(numerica[3]);
      return montarDataValida(dia, mes, ano);
    }
    return escolherAno(dia, mes, hoje);
  }
  const nomesNormalizados = MESES.map((mes) => normalizar(mes));
  for (let indice = 0; indice < nomesNormalizados.length; indice++) {
    const nome = nomesNormalizados[indice];
    const comDia = textoNormalizado.match(new RegExp(`\\b(\\d{1,2}) de ${nome}\\b`));
    if (comDia) return escolherAno(Number(comDia[1]), indice + 1, hoje);
    if (new RegExp(`\\b${nome}\\b`).test(textoNormalizado)) return escolherAno(15, indice + 1, hoje);
  }
  return null;
}

function extrairPessoas(textoNormalizado: string): number | null {
  const encontrado = textoNormalizado.match(
    /\b(\d{1,2}) (?:pessoas|adultos|turistas|pax|amigos|lugares)\b|\bsomos (\d{1,2})\b|\bfamilia de (\d{1,2})\b|\bgrupo de (\d{1,2})\b/,
  );
  if (encontrado) {
    const numero = Number(encontrado[1] ?? encontrado[2] ?? encontrado[3] ?? encontrado[4]);
    if (numero >= 1 && numero <= 60) return numero;
  }
  if (/\b(casal|eu e minha|eu e meu|nos dois|somos dois)\b/.test(textoNormalizado)) return 2;
  return null;
}

/** Procura qual passeio a pessoa citou, comparando palavras com o título, as paradas e o tipo. */
function acharPasseioCitado(textoNormalizado: string, lista: Passeio[]): Passeio | null {
  const palavras = textoNormalizado
    .split(" ")
    .filter((palavra) => palavra.length >= 3 && !PALAVRAS_SEM_VALOR.has(palavra));
  let melhor: Passeio | null = null;
  let melhorPontos = 0;
  for (const passeio of lista) {
    const base = normalizar(`${passeio.titulo} ${passeio.paradas.join(" ")} ${passeio.experienciaIds.join(" ")}`);
    const palavrasDoPasseio = new Set(base.split(" "));
    let pontos = 0;
    for (const palavra of palavras) {
      if (palavrasDoPasseio.has(palavra)) pontos += 2;
      else if (palavra.length >= 5 && base.includes(palavra.slice(0, 5))) pontos += 1;
    }
    if (pontos > melhorPontos) {
      melhorPontos = pontos;
      melhor = passeio;
    }
  }
  return melhorPontos >= 2 ? melhor : null;
}

const tem = (texto: string, padrao: RegExp) => padrao.test(texto);

/* ---------------- Preços ---------------- */

function descreverModalidade(passeio: Passeio): string {
  return passeio.modalidade === "privativo"
    ? `por veículo, até ${passeio.capacidade} pessoas`
    : "por pessoa";
}

function calcularPrecoDoPasseio(
  passeio: Passeio,
  temporada: Temporada,
  taxa: number,
  pessoas: number | null,
): { unitario: number; veiculos: number; total: number } {
  const unitario = calcularPrecoFinal(passeio.valoresLiquidos[temporada], taxa);
  let veiculos = 1;
  let total = unitario;
  if (pessoas) {
    if (passeio.modalidade === "privativo") {
      veiculos = Math.max(1, Math.ceil(pessoas / passeio.capacidade));
      total = unitario * veiculos;
    } else {
      total = unitario * pessoas;
    }
  }
  return { unitario, veiculos, total };
}

function linhaDePreco(passeio: Passeio, temporada: Temporada, taxa: number, pessoas: number | null): string {
  const { unitario, veiculos, total } = calcularPrecoDoPasseio(passeio, temporada, taxa, pessoas);
  let texto = `• *${passeio.titulo.split(" - ")[0]}*: ${formatarMoeda(unitario)} (${descreverModalidade(passeio)})`;
  if (pessoas) {
    texto +=
      passeio.modalidade === "privativo"
        ? ` → para ${pessoas} ${pessoas === 1 ? "pessoa" : "pessoas"}: ${veiculos} ${veiculos === 1 ? "veículo" : "veículos"}, ${formatarMoeda(total)}`
        : ` → para ${pessoas} ${pessoas === 1 ? "pessoa" : "pessoas"}: ${formatarMoeda(total)}`;
  }
  return texto;
}

function guiaDoPasseio(passeio: Passeio, ctx: ContextoDaSecretaria): Guia {
  return ctx.parceiros.find((parceiro) => parceiro.id === passeio.guiaId) ?? ctx.guia;
}

/* ---------------- Montagem das respostas ---------------- */

const SUGESTOES_INICIAIS = [
  "Quanto custa o passeio?",
  "O que preciso levar?",
  "Vocês buscam no hotel?",
  "E se o guia não aparecer?",
  "Montar meu roteiro",
];

function saudacaoDoHorario(agora: Date): string {
  const hora = agora.getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

/** Mensagem de boas-vindas (criada quando o turista abre o chat). */
export function mensagemDeBoasVindas(ctx: ContextoDaSecretaria): RespostaDaSecretaria {
  return {
    texto:
      `${saudacaoDoHorario(ctx.agora)}! 👋 Eu sou a *secretária virtual de ${ctx.guia.nomeFantasia}*, disponível 24 horas.\n\n` +
      `Posso te ajudar com preços por temporada, horários, o que levar, embarque no hotel e como funciona a confirmação do passeio. ` +
      `Sou uma inteligência artificial: quando eu não souber algo, aviso ${ctx.guia.nomeFantasia} em vez de inventar.`,
    sugestoes: SUGESTOES_INICIAIS,
    acao: null,
    memoria: MEMORIA_INICIAL,
  };
}

type Pedido = {
  ctx: ContextoDaSecretaria;
  texto: string;
  normal: string;
  memoria: MemoriaDaConversa;
  data: Date;
  dataFoiCitada: boolean;
  /** Quando o turista pede uma temporada direto (sem data), ela vale no lugar da data. */
  temporada: Temporada | null;
  pessoas: number | null;
  passeio: Passeio | null;
  parceiroCitado: boolean;
};

function temporadaDoPedido(pedido: Pedido): Temporada {
  return pedido.temporada ?? descobrirTemporada(pedido.data, pedido.ctx.guia.uf);
}

function responder(
  pedido: Pedido,
  texto: string,
  extras: Partial<RespostaDaSecretaria> & { assunto?: Assunto } = {},
): RespostaDaSecretaria {
  return {
    texto,
    sugestoes: extras.sugestoes ?? SUGESTOES_INICIAIS.slice(0, 4),
    acao: extras.acao ?? null,
    memoria: {
      passeioId: pedido.passeio?.id ?? pedido.memoria.passeioId,
      data: pedido.dataFoiCitada ? pedido.data : null,
      temporada: pedido.temporada,
      pessoas: pedido.pessoas ?? pedido.memoria.pessoas,
      assunto: extras.assunto ?? pedido.memoria.assunto,
    },
  };
}

function primeiraMaiuscula(texto: string): string {
  return texto.length > 0 ? texto[0].toUpperCase() + texto.slice(1) : texto;
}

function respostaDePreco(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, passeio, data, dataFoiCitada, pessoas } = pedido;
  const temporada = temporadaDoPedido(pedido);
  const cabecalho = pedido.temporada
    ? `Na *${NOMES_DAS_TEMPORADAS[temporada]}* (${descreverMesesDaTemporada(ctx.guia.uf, temporada)}):`
    : primeiraMaiuscula(
        `${dataFoiCitada ? `em ${descreverData(data)}` : `hoje (${nomeDoMes(data)})`} é *${NOMES_DAS_TEMPORADAS[temporada]}*.`,
      );

  if (passeio) {
    const ehDoParceiro = passeio.guiaId !== ctx.guia.id;
    const taxa = ehDoParceiro ? TAXA_PORTAL : TAXA_LINK_DA_BIO_PROPRIO;
    const todas = ORDEM_DAS_TEMPORADAS.map(
      (t) => `${NOMES_DAS_TEMPORADAS[t].replace(" temporada", "")}: ${formatarMoeda(calcularPrecoFinal(passeio.valoresLiquidos[t], taxa))}`,
    ).join(" · ");
    const quemFaz = ehDoParceiro
      ? `\n\nEsse passeio é feito por *${guiaDoPasseio(passeio, ctx).nomeFantasia}*, parceiro de confiança de ${ctx.guia.nomeFantasia}. Ao montar o roteiro aqui, ${ctx.guia.nomeFantasia} organiza tudo e você paga em um só lugar.`
      : "";
    return responder(
      pedido,
      `${cabecalho}\n\n${linhaDePreco(passeio, temporada, taxa, pessoas)}\n\nTodas as temporadas: ${todas}.${quemFaz}\n\n💡 Os valores já incluem a taxa de conveniência (tecnologia, seguro de substituição às 06h30 e roteiro inteligente). Sem surpresas no fechamento.`,
      {
        sugestoes: ["E em outra data?", "Quantas pessoas cabem?", "Qual o horário?", "Montar meu roteiro"],
        acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro com preço final" },
      },
    );
  }

  const linhas = ctx.passeios.map((p) => linhaDePreco(p, temporada, TAXA_LINK_DA_BIO_PROPRIO, pessoas));
  if (linhas.length === 0) {
    return responder(
      pedido,
      `Ainda não há passeios publicados na página de ${ctx.guia.nomeFantasia}. Vou avisá-lo da sua pergunta.`,
    );
  }
  return responder(
    pedido,
    `${cabecalho} Os passeios de ${ctx.guia.nomeFantasia} ficam assim:\n\n${linhas.join("\n")}\n\n💡 O preço muda sozinho conforme a temporada e já inclui a taxa de conveniência de 12%. Me diga a data da viagem (ex.: “18 de janeiro”) que eu calculo certinho.`,
    {
      sugestoes: ["Quanto fica em janeiro?", "Somos 5 pessoas", "Tem desconto?", "Montar meu roteiro"],
      acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro com preço final" },
    },
  );
}

function respostaDeTemporada(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, data, dataFoiCitada } = pedido;
  const atual = temporadaDoPedido(pedido);
  const linhas = ORDEM_DAS_TEMPORADAS.map(
    (t) => `• *${NOMES_DAS_TEMPORADAS[t]}*: ${descreverMesesDaTemporada(ctx.guia.uf, t)}`,
  );
  const fechamento = pedido.temporada
    ? `Quer ver quanto custa o passeio na *${NOMES_DAS_TEMPORADAS[atual]}*? É só perguntar.`
    : `${dataFoiCitada ? `Em ${descreverData(data)}` : `Hoje (${nomeDoMes(data)})`} é *${NOMES_DAS_TEMPORADAS[atual]}*. Quer pagar menos? Viajando na baixa temporada o valor do passeio é menor, sem mudar a qualidade.`;
  return responder(
    pedido,
    `As temporadas em ${ctx.guia.municipioBase}/${ctx.guia.uf}:\n\n${linhas.join("\n")}\n\n${fechamento}`,
    { sugestoes: ["Quanto custa o passeio?", "Montar meu roteiro"] },
  );
}

function respostaDeHorario(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, passeio, data, dataFoiCitada } = pedido;
  const lista = passeio ? [passeio] : ctx.passeios;
  const linhas = lista.map((p) => {
    if (p.dependeMareBaixa) {
      const mare = melhorMareDeManha(data);
      const detalhe =
        mare && dataFoiCitada
          ? ` Em ${descreverData(data)} a maré baixa estimada é de ${formatarAlturaDaMare(mare.alturaEmMetros)} às ${formatarMinutosComoHorario(mare.minutoDoDia)}, então a saída fica por volta de ${formatarMinutosComoHorario(Math.max(0, mare.minutoDoDia - 60))} (horário ilustrativo até conectarmos a tábua oficial da Marinha).`
          : " Calculamos a saída para 1 hora antes da maré baixa (até 0,3 m).";
      return `• *${p.titulo.split(" - ")[0]}*: saída conforme a maré.${detalhe}`;
    }
    return `• *${p.titulo.split(" - ")[0]}*: saída às ${p.horarioSaida}, volta às ${p.horarioRetorno}.`;
  });
  return responder(pedido, `Os horários:\n\n${linhas.join("\n")}`, {
    sugestoes: ["Vocês buscam no hotel?", "O que preciso levar?", "Quanto custa o passeio?"],
  });
}

function respostaDeEmbarque(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, passeio } = pedido;
  const lista = passeio ? [passeio] : ctx.passeios;
  const linhas = lista.map((p) =>
    p.tipoEmbarque === "hotel"
      ? `• *${p.titulo.split(" - ")[0]}*: busca gratuita no seu hotel.`
      : `• *${p.titulo.split(" - ")[0]}*: ponto de encontro fixo (enviamos o mapa na véspera).`,
  );
  return responder(
    pedido,
    `${linhas.join("\n")}\n\n📍 Na hora de montar o roteiro você informa o hotel, e o endereço vai direto para a agenda do guia com o link do Google Maps.`,
    { sugestoes: ["Qual o horário?", "O que preciso levar?", "Montar meu roteiro"] },
  );
}

function respostaDoQueLevar(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, passeio } = pedido;
  const lista = (passeio ? [passeio] : ctx.passeios).filter((p) => p.regrasDaVespera.trim().length > 0);
  if (lista.length === 0) {
    return responder(
      pedido,
      `${ctx.guia.nomeFantasia} ainda não cadastrou recomendações para esse passeio. Vou pedir a ele e, na véspera, você recebe tudo no WhatsApp.`,
    );
  }
  const linhas = lista.map((p) => `• *${p.titulo.split(" - ")[0]}*: ${p.regrasDaVespera}`);
  return responder(
    pedido,
    `${linhas.join("\n")}\n\n📲 Às 20h da véspera você recebe o *Card Oficial de Embarque* no WhatsApp com horário, roupa recomendada, regras do veículo e foto do guia.`,
    { sugestoes: ["Vocês buscam no hotel?", "E se o guia não aparecer?", "Quanto custa o passeio?"] },
  );
}

function respostaDeEsforco(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, passeio } = pedido;
  const lista = passeio ? [passeio] : ctx.passeios;
  const linhas = lista.map((p) => {
    const nivel = descreverEsforco(p.nivelEsforco);
    return `• *${p.titulo.split(" - ")[0]}*: ${nivel.rotulo.toLowerCase()}`;
  });
  return responder(
    pedido,
    `${linhas.join("\n")}\n\n💛 Nos roteiros de vários dias nunca colocamos dois dias de muita energia seguidos: intercalamos com um dia mais leve para vocês descansarem.\n\nSobre crianças pequenas, idosos ou mobilidade reduzida, prefiro não arriscar uma regra de idade que eu não tenho certeza: o melhor é combinar com ${ctx.guia.nomeFantasia} antes. Quer que eu deixe a pergunta registrada para ele?`,
    { sugestoes: ["Sim, avise o guia", "Quanto custa o passeio?", "Montar meu roteiro"] },
  );
}

function respostaDeMare(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, data, dataFoiCitada } = pedido;
  const todos = [...ctx.passeios, ...ctx.passeiosDosParceiros].filter((p) => p.dependeMareBaixa);
  const mare = melhorMareDeManha(data);
  const quem = todos[0] ? guiaDoPasseio(todos[0], ctx) : null;
  const sobreData =
    mare && dataFoiCitada
      ? `\n\nEm ${descreverData(data)} a maré baixa estimada é de ${formatarAlturaDaMare(mare.alturaEmMetros)} às ${formatarMinutosComoHorario(mare.minutoDoDia)}${mare.alturaEmMetros <= 0.3 ? ", ótima para as piscinas naturais" : ", acima do ideal (0,3 m): talvez valha escolher outro dia"} (horário ilustrativo).`
      : dataFoiCitada
        ? `\n\nEm ${descreverData(data)} não encontrei uma maré baixa boa de manhã (até 0,3 m). No roteiro, o sistema sugere o dia mais próximo com maré favorável.`
        : "";
  const quemFaz =
    quem && quem.id !== ctx.guia.id
      ? ` Esse passeio é feito por ${quem.nomeFantasia}, parceiro de confiança de ${ctx.guia.nomeFantasia}.`
      : "";
  return responder(
    pedido,
    `As piscinas naturais só aparecem na *maré baixa de até 0,3 m*. No roteiro, o sistema cruza a tábua de marés com as suas datas e escolhe sozinho o melhor dia, de preferência de manhã, para vocês dormirem até mais tarde.${quemFaz}${sobreData}`,
    { sugestoes: ["Quanto custa?", "Montar meu roteiro"], acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro" } },
  );
}

function respostaDeDisponibilidade(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, data, dataFoiCitada } = pedido;
  if (!dataFoiCitada) {
    return responder(
      pedido,
      `Me diga a data (ex.: “20 de janeiro”) que eu confiro. O calendário de ${ctx.guia.nomeFantasia} (Google ou Apple) bloqueia sozinho os dias em que ele já está ocupado.`,
      { sugestoes: ["20 de janeiro", "Quanto custa o passeio?"] },
    );
  }
  const vigente = certificadoVigenteNaData(ctx.guia, data);
  if (!vigente) {
    return responder(
      pedido,
      `Em ${descreverData(data)} a agenda de ${ctx.guia.nomeFantasia} está pausada: o certificado Cadastur dele vence em ${ctx.guia.validadeCertificado} e a lei (8.623/93) exige certificado em dia. Posso te mostrar outra data?`,
      { sugestoes: ["Quanto custa o passeio?", "Montar meu roteiro"] },
    );
  }
  return responder(
    pedido,
    `Em ${descreverData(data)} o certificado Cadastur de ${ctx.guia.nomeFantasia} está em dia, então a agenda está aberta. A confirmação final do dia acontece ao montar o roteiro: o calendário do guia é cruzado com o seu e, se houver vaga, você vê tudo antes de pagar.`,
    {
      sugestoes: ["Quanto custa nessa data?", "Montar meu roteiro"],
      acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro nessas datas" },
    },
  );
}

function respostaDeImprevisto(pedido: Pedido): RespostaDaSecretaria {
  const { ctx } = pedido;
  return responder(
    pedido,
    `Você não fica na mão. Funciona assim, todo dia de passeio:\n\n` +
      `⏰ *19h da véspera*: pergunto ao guia se o dia continua livre ou confirmo o veículo e a saída.\n` +
      `📲 *20h da véspera*: você recebe o Card de Embarque com horário, roupa, regras do veículo, modelo, placa e foto.\n` +
      `✅ *06h da manhã*: prazo final para o guia confirmar ou avisar um imprevisto.\n` +
      `🔁 *06h01 às 06h30*: se ele não confirmar, oferecemos o mesmo roteiro e o mesmo preço primeiro aos 3 parceiros de backup que ${ctx.guia.nomeFantasia} escolheu e, depois, aos melhores guias da cidade em confiabilidade de agenda.\n\n` +
      `Às 06h30 sua agenda é atualizada e você aprova o novo guia com 1 toque, vendo a foto e a placa.`,
    { sugestoes: ["O guia é verificado?", "Quanto custa o passeio?", "Montar meu roteiro"] },
  );
}

function respostaDeConfianca(pedido: Pedido): RespostaDaSecretaria {
  const { ctx } = pedido;
  return responder(
    pedido,
    `${ctx.guia.nomeFantasia} é *guia com Cadastur verificado* (Ministério do Turismo), certificado nº ${ctx.guia.numeroCadastur}, válido até ${ctx.guia.validadeCertificado}. ` +
      `Sua reserva é protegida pelo Bora Viajar!: pagamento só depois de ver o roteiro completo, e substituição automática às 06h30 se houver imprevisto.`,
    { sugestoes: ["E se o guia não aparecer?", "Quanto custa o passeio?"] },
  );
}

function respostaDePagamento(pedido: Pedido): RespostaDaSecretaria {
  return responder(
    pedido,
    `Você monta o roteiro, vê o vídeo e os valores de cada dia, e só então decide: o pagamento é por *cartão ou Pix* no botão “Garantir Nossas Datas”. O guia recebe 100% do valor combinado dele; a taxa de conveniência já está dentro do preço que você vê. (Nesta demonstração a cobrança online ainda não está ativa.)`,
    { sugestoes: ["Quanto custa o passeio?", "Montar meu roteiro"], acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro" } },
  );
}

function respostaDePechincha(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, passeio } = pedido;
  const alvo = passeio ?? ctx.passeios[0] ?? null;
  let dica = "";
  if (alvo && alvo.guiaId === ctx.guia.id) {
    const ordenadas = [...ORDEM_DAS_TEMPORADAS].sort((a, b) => alvo.valoresLiquidos[a] - alvo.valoresLiquidos[b]);
    const barata = ordenadas[0];
    const atual = temporadaDoPedido(pedido);
    if (barata !== atual) {
      dica = `\n\n💡 Uma forma legítima de pagar menos: viajar na *${NOMES_DAS_TEMPORADAS[barata].toLowerCase()}* (${descreverMesesDaTemporada(ctx.guia.uf, barata)}), quando o ${alvo.titulo.split(" - ")[0]} custa ${formatarMoeda(calcularPrecoFinal(alvo.valoresLiquidos[barata], TAXA_LINK_DA_BIO_PROPRIO))}.`;
    }
  }
  return responder(
    pedido,
    `Aqui os preços são *fixos e transparentes*, iguais para todos, e não negocio valores por este chat. É assim que o guia recebe 100% do valor dele e você sabe exatamente quanto vai pagar, sem surpresas.${dica}`,
    { sugestoes: ["Quanto custa o passeio?", "Montar meu roteiro"] },
  );
}

function respostaDeEncaminhamento(pedido: Pedido, motivo: "cancelamento" | "humano" | "duvida"): RespostaDaSecretaria {
  const { ctx } = pedido;
  const abertura =
    motivo === "cancelamento"
      ? `Sobre cancelamento, reembolso ou troca de data, eu não tenho a regra completa aqui com segurança e prefiro não inventar.`
      : motivo === "humano"
        ? `Claro! Vou chamar ${ctx.guia.nomeFantasia} para falar com você pessoalmente.`
        : `Boa pergunta! Não tenho essa informação com segurança e prefiro não inventar.`;
  return responder(
    pedido,
    `${abertura} Deixei sua pergunta registrada para ${ctx.guia.nomeFantasia} responder (nesta demonstração o aviso ainda não é enviado ao WhatsApp dele). Enquanto isso, posso ajudar com preços, horários, o que levar, embarque e confirmação do passeio.`,
    { sugestoes: SUGESTOES_INICIAIS.slice(0, 4) },
  );
}

function respostaDeConcorrencia(pedido: Pedido): RespostaDaSecretaria {
  const { ctx } = pedido;
  const parceiros = ctx.parceiros.map((p) => `${p.nomeFantasia} (${p.macroTipoTurismo})`).join(", ");
  const complemento = parceiros
    ? ` Para passeios que ele não faz, ele escolheu a dedo estes parceiros de confiança: ${parceiros}.`
    : "";
  return responder(
    pedido,
    `Esta página é o espaço exclusivo de ${ctx.guia.nomeFantasia}, então não comparo com outros guias.${complemento}`,
    { sugestoes: ["Quanto custa o passeio?", "Montar meu roteiro"] },
  );
}

function respostaDeParceiro(pedido: Pedido): RespostaDaSecretaria {
  const { ctx, passeio } = pedido;
  if (!passeio) return respostaDeEncaminhamento(pedido, "duvida");
  const parceiro = guiaDoPasseio(passeio, ctx);
  return responder(
    pedido,
    `Esse passeio é feito por *${parceiro.nomeFantasia}* (${parceiro.macroTipoTurismo}), parceiro de confiança de ${ctx.guia.nomeFantasia} e também com Cadastur verificado.\n\n` +
      `${descreverDetalhes(passeio)}\n\nAo montar o roteiro, ${ctx.guia.nomeFantasia} encaixa esse passeio nos melhores dias e você paga tudo em um só lugar.`,
    {
      sugestoes: ["Quanto custa?", "Montar meu roteiro"],
      acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro" },
    },
  );
}

function descreverDetalhes(passeio: Passeio): string {
  const horario = passeio.dependeMareBaixa
    ? "saída conforme a maré baixa"
    : `saída às ${passeio.horarioSaida}, volta às ${passeio.horarioRetorno}`;
  const embarque = passeio.tipoEmbarque === "hotel" ? "busca gratuita no hotel" : "ponto de encontro fixo";
  return `*${passeio.titulo}*\n${passeio.resumo}\n🕘 ${horario}\n📍 ${embarque}\n🏖️ Paradas: ${passeio.paradas.join(", ")}\n${descreverModalidade(passeio) === "por pessoa" ? "👥 Compartilhado" : `🚙 Privativo, até ${passeio.capacidade} pessoas`}`;
}

function respostaDeDetalhes(pedido: Pedido): RespostaDaSecretaria {
  const { passeio, ctx } = pedido;
  if (!passeio) return respostaDeEncaminhamento(pedido, "duvida");
  const ehDoParceiro = passeio.guiaId !== ctx.guia.id;
  const temporada = temporadaDoPedido(pedido);
  const preco = calcularPrecoFinal(passeio.valoresLiquidos[temporada], ehDoParceiro ? TAXA_PORTAL : TAXA_LINK_DA_BIO_PROPRIO);
  return responder(
    pedido,
    `${descreverDetalhes(passeio)}\n💰 ${NOMES_DAS_TEMPORADAS[temporada]}: ${formatarMoeda(preco)} (${descreverModalidade(passeio)})`,
    {
      sugestoes: ["O que preciso levar?", "Qual o horário?", "Montar meu roteiro"],
      acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro" },
    },
  );
}

/* ---------------- Entrada principal ---------------- */

/** Recebe a pergunta do turista e devolve a resposta da secretária (e o que ela lembra). */
export function responderPergunta(
  pergunta: string,
  ctx: ContextoDaSecretaria,
  memoria: MemoriaDaConversa,
): RespostaDaSecretaria {
  const normal = normalizar(pergunta);
  const dataCitada = extrairData(normal, ctx.agora);
  const todosOsPasseios = [...ctx.passeios, ...ctx.passeiosDosParceiros];
  const citado = acharPasseioCitado(normal, todosOsPasseios);
  const lembrado = memoria.passeioId
    ? (todosOsPasseios.find((p) => p.id === memoria.passeioId) ?? null)
    : null;

  // Se a pessoa disse "alta", "média" ou "baixa", essa temporada vale no lugar de uma data.
  const trechoDeTemporada = normal.match(/\b(alta|media|baixa) temporada\b|\bna (alta|media|baixa)\b|\be (alta|media|baixa)\b/);
  const temporadaPedida: Temporada | null =
    trechoDeTemporada && !dataCitada
      ? ((trechoDeTemporada[1] ?? trechoDeTemporada[2] ?? trechoDeTemporada[3]) as Temporada)
      : null;
  const temporadaEmUso = dataCitada ? null : (temporadaPedida ?? memoria.temporada);
  const pessoasNaFrase = extrairPessoas(normal);

  const pedido: Pedido = {
    ctx,
    texto: pergunta,
    normal,
    memoria,
    data: dataCitada ?? memoria.data ?? ctx.agora,
    dataFoiCitada: !temporadaEmUso && Boolean(dataCitada ?? memoria.data),
    temporada: temporadaEmUso,
    pessoas: pessoasNaFrase ?? memoria.pessoas,
    // "e na alta temporada?" continua falando do último passeio citado.
    passeio: citado ?? lembrado,
    parceiroCitado: citado ? citado.guiaId !== ctx.guia.id : false,
  };

  /** Guarda o assunto da resposta para entender a próxima pergunta curta ("e em 18 de janeiro?"). */
  const comAssunto = (assunto: Assunto, resposta: RespostaDaSecretaria): RespostaDaSecretaria => ({
    ...resposta,
    memoria: { ...resposta.memoria, assunto },
  });

  // Ordem importa: assuntos delicados primeiro.
  if (tem(normal, /\b(oi|ola|bom dia|boa tarde|boa noite|e ai|opa)\b/) && normal.split(" ").length <= 4) {
    return {
      ...mensagemDeBoasVindas(ctx),
      texto: `${saudacaoDoHorario(ctx.agora)}! 😊 Como posso ajudar com o seu passeio com ${ctx.guia.nomeFantasia}?`,
      memoria,
    };
  }
  if (tem(normal, /\b(obrigad|valeu|show|perfeito|otimo|legal demais)\b/) && normal.split(" ").length <= 5) {
    return responder(pedido, `Imagina! 💛 Se precisar de mais alguma coisa, é só chamar. Estou aqui 24 horas.`, {
      sugestoes: ["Montar meu roteiro", "Quanto custa o passeio?"],
      acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro" },
    });
  }
  if (tem(normal, /\b(cancel|reembols|devol|estorn|desist|remarc|adiar|trocar a data|mudar a data)/)) {
    return respostaDeEncaminhamento(pedido, "cancelamento");
  }
  if (tem(normal, /\b(outro guia|outros guias|concorrent|comparar|outras opcoes de guia|mais guias|indica outro)/)) {
    return respostaDeConcorrencia(pedido);
  }
  if (tem(normal, /\b(desconto|abatimento|mais barato|negoci|pechinch|baixar o preco|fazer por|faz por|cupom|promocao)/)) {
    return respostaDePechincha(pedido);
  }
  if (
    tem(normal, /\b(nao aparecer|nao aparece|furo|furar|quebr|imprevisto|substitu|doente|faltar|falta|atras|plano b|backup|06 ?30|6 ?30)/) ||
    (tem(normal, /\bse o guia\b/) && tem(normal, /\b(nao|falhar|desistir)\b/))
  ) {
    return respostaDeImprevisto(pedido);
  }
  if (tem(normal, /\b(pix|cartao|pagar|pagamento|parcel|boleto|sinal|entrada|cobranc)/)) {
    return respostaDePagamento(pedido);
  }
  if (tem(normal, /\b(falar com|chamar o|chama o|humano|atendente|pessoa de verdade|ligar|telefone|whatsapp do|sim avise|sim, avise|avise o guia|avisa o guia)/)) {
    return respostaDeEncaminhamento(pedido, "humano");
  }
  if (tem(normal, /\b(preco|valor|valores|quanto|custa|custo|tarifa|orcamento|reais|fica em|fica pra|sai por)/) && !tem(normal, /quanto tempo/)) {
    return comAssunto("preco", respostaDePreco(pedido));
  }
  if (tem(normal, /\b(mare|piscina|areia vermelha|picaozinho|banco de areia)/)) {
    return comAssunto("mare", respostaDeMare(pedido));
  }
  if (tem(normal, /\b(horario|hora|horas|que horas|saida|sai |saem|volta|retorno|duracao|quanto tempo|dura)/)) {
    return comAssunto("horario", respostaDeHorario(pedido));
  }
  if (tem(normal, /\b(hotel|busca|buscam|buscar|pegam|pegar|embarque|ponto de encontro|onde encontr|onde sai|onde fica|me buscam)/)) {
    return comAssunto("embarque", respostaDeEmbarque(pedido));
  }
  // Crianças, idosos e esforço vêm antes de "o que levar" (a pergunta "posso levar criança?" é sobre esforço).
  if (tem(normal, /\b(crianc|bebe|idoso|idosa|mobilidade|cadeirante|gestante|gravida|cansativ|pesado|fisico|esforco|saude|coluna)/)) {
    return comAssunto("esforco", respostaDeEsforco(pedido));
  }
  if (tem(normal, /\b(levar|leve|roupa|traje|calcado|chinelo|protetor|o que preciso|o que usar|cooler|comida|bebida|recomenda|toalha)/)) {
    return comAssunto("levar", respostaDoQueLevar(pedido));
  }
  if (tem(normal, /\b(disponivel|disponibilidade|livre|vaga|vagas|agenda|tem data|datas|ocupado|lotado)/)) {
    return respostaDeDisponibilidade(pedido);
  }
  // Pergunta curta de continuação ("e em 18 de janeiro?", "somos 5 pessoas", "e o catamarã?"):
  // repete o último assunto com o dado novo, em vez de começar do zero.
  if (memoria.assunto && (dataCitada || temporadaPedida || pessoasNaFrase !== null || citado)) {
    switch (memoria.assunto) {
      case "preco":
        return comAssunto("preco", respostaDePreco(pedido));
      case "mare":
        return comAssunto("mare", respostaDeMare(pedido));
      case "horario":
        return comAssunto("horario", respostaDeHorario(pedido));
      case "embarque":
        return comAssunto("embarque", respostaDeEmbarque(pedido));
      case "esforco":
        return comAssunto("esforco", respostaDeEsforco(pedido));
      case "levar":
        return comAssunto("levar", respostaDoQueLevar(pedido));
    }
  }
  if (tem(normal, /\b(temporada|epoca|melhor epoca|alta|baixa|media)\b/) && !citado) {
    return respostaDeTemporada(pedido);
  }
  if (dataCitada && normal.split(" ").length <= 5) {
    return respostaDeDisponibilidade(pedido);
  }
  if (tem(normal, /\b(cadastur|verificado|confiavel|seguro|seguranca|golpe|oficial|licenca|registro|certificado)/)) {
    return respostaDeConfianca(pedido);
  }
  if (tem(normal, /\b(veiculo|carro|buggy|placa|modelo|capacete|cinto)/) && !pedido.passeio) {
    const veiculo = ctx.guia.veiculo
      ? `${ctx.guia.nomeFantasia} atende com: *${ctx.guia.veiculo}*. Veja as fotos reais na galeria desta página.`
      : `Veja as fotos reais do veículo na galeria desta página. O modelo e a placa chegam no Card de Embarque, às 20h da véspera.`;
    return responder(pedido, `${veiculo}\n\n📲 O modelo, a placa e a foto do veículo também vão no Card de Embarque, às 20h da véspera.`, {
      sugestoes: ["O que preciso levar?", "Quanto custa o passeio?"],
    });
  }
  if (tem(normal, /\b(roteiro|pacote|4 dias|5 dias|quatro dias|cinco dias|itinerario|montar|dias de passeio|varios dias)/)) {
    return responder(
      pedido,
      `Monto um *roteiro de 4 a 5 dias* para vocês: ${ctx.guia.nomeFantasia} faz os dias que ele já faz e chama os parceiros de confiança dele para o resto. O sistema ainda cuida do descanso (nunca dois dias pesados seguidos) e escolhe os dias de maré baixa certos. Você vê tudo, inclusive um vídeo, antes de pagar.`,
      { acao: { tipo: "montar-roteiro", rotulo: "Montar meu roteiro" }, sugestoes: ["Quanto custa o passeio?", "O que preciso levar?"] },
    );
  }
  if (tem(normal, /\b(ingles|espanhol|idioma|fala|lingua|frances)/)) {
    return responder(
      pedido,
      `${ctx.guia.nomeFantasia} atende em: *${ctx.guia.idiomas.join(", ")}*.`,
      { sugestoes: ["Quanto custa o passeio?", "Montar meu roteiro"] },
    );
  }
  if (tem(normal, /\b(quem e|quem voce|sobre o guia|historia|experiencia|tier|diamante|apresent)/)) {
    return responder(pedido, `${ctx.guia.apresentacao}`, {
      sugestoes: ["O guia é verificado?", "Quanto custa o passeio?"],
    });
  }
  if (pedido.parceiroCitado) return respostaDeParceiro(pedido);
  // Só mostra os detalhes se o turista citou o passeio agora; senão, não adivinha: encaminha ao guia.
  if (citado) return respostaDeDetalhes(pedido);
  return respostaDeEncaminhamento(pedido, "duvida");
}
