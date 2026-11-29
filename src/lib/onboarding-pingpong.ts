/*
  ONBOARDING PING-PONG NO WHATSAPP (SIMULADOR)

  Como o guia monta a própria página conversando, sem formulário:
  - A secretária faz UMA pergunta por vez ("ping-pong").
  - O guia pode responder escrevendo, COLANDO um texto que já usa para vender, ou mandando
    ÁUDIO (a transcrição do áudio é lida do mesmo jeito que um texto).
  - Tudo o que já veio no texto colado ou no áudio é aproveitado: a secretária só pergunta o
    que ainda falta.
  - Na hora do preço, ela sugere a MÉDIA REGIONAL de passeios parecidos.

  Este arquivo é a "inteligência" da conversa (sem tela). Funciona por regras de leitura de
  texto em português. Dados de preço regional vêm do cadastro de demonstração
  (src/lib/guias-demo.ts) até o Supabase ser ligado.

  REGRAS DO SPEC.md QUE ELE OBEDECE
  - 3.1: o guia SEMPRE recebe 100% do valor líquido que informar; o turista paga a taxa por cima.
  - Seção 2 (passeios_guia): título, modalidade, capacidade, horários, embarque, paradas,
    recomendações da véspera (enviadas às 20h), nível de esforço, valores Alta/Média/Baixa, fotos.
*/

import { gerarIdCurto } from "@/lib/edicoes-do-guia";
import { PASSEIOS, type Guia, type Passeio } from "@/lib/guias-demo";
import { buscarPoloPorId } from "@/lib/polos";
import { TAXA_LINK_DA_BIO_PROPRIO, calcularPrecoFinal, formatarMoeda } from "@/lib/precos";

/* ---------------- Tipos ---------------- */

export type Passo =
  | "apelido"
  | "texto"
  | "titulo"
  | "horarios"
  | "modalidade"
  | "capacidade"
  | "embarque"
  | "paradas"
  | "valorMedia"
  | "valoresSazonais"
  | "vespera"
  | "foto"
  | "bio"
  | "fim";

export type Rascunho = {
  nomeFantasia?: string;
  textoOriginal?: string;
  categoria?: string;
  titulo?: string;
  modalidade?: "privativo" | "compartilhado";
  capacidade?: number;
  horarioSaida?: string;
  horarioRetorno?: string;
  tipoEmbarque?: "hotel" | "ponto-fixo";
  paradas?: string[];
  regrasDaVespera?: string;
  valorMedia?: number;
  valorAlta?: number;
  valorBaixa?: number;
  fotoVeiculo?: string;
  bio?: string;
  dependeMareBaixa?: boolean;
  ehPorDoSol?: boolean;
};

export type EstadoPingPong = {
  passo: Passo;
  rascunho: Rascunho;
  /** Perguntas opcionais que o guia preferiu pular. */
  puladas: Passo[];
};

export type EntradaDoGuia = {
  texto?: string;
  /** Foto já reduzida (texto base64). */
  foto?: string;
  /** Verdadeiro quando o texto veio de um áudio transcrito. */
  viaAudio?: boolean;
};

export type SaidaDoMotor = {
  estado: EstadoPingPong;
  /** Balões de mensagem da secretária, em ordem. O último contém a ÚNICA pergunta da vez. */
  mensagens: string[];
  concluido: boolean;
};

export type SugestaoRegional = {
  media: number;
  alta: number;
  baixa: number;
  amostra: number;
  escopo: string;
};

/* ---------------- Exemplos para testar rapidamente ---------------- */

export const TEXTO_DE_EXEMPLO = `Buggy Privativo Litoral Sul - Praias do Conde 🏖️
Saio às 8h30 e volto por volta das 16h30. Busco vocês no hotel, sem custo.
Paradas:
- Praia do Amor
- Praia de Coqueirinho
- Praia de Tambaba
- Mirante Dedo de Deus
Buggy fechado só para vocês, até 4 pessoas.
Levar roupa de banho, protetor solar e chinelo. Proibido cooler rígido no buggy.
Valor: R$ 350 por buggy.`;

export const TRANSCRICAO_DE_EXEMPLO =
  "então é assim o meu passeio é de buggy aqui no litoral sul eu saio oito e meia da manhã e volto por volta das quatro da tarde busco o pessoal no hotel o buggy é privativo cabe até quatro pessoas a gente passa na praia do amor em coqueirinho em tambaba e no mirante dedo de deus cobro trezentos e cinquenta reais por buggy e peço pra levar roupa de banho e protetor solar";

/* ---------------- Ferramentas de leitura de texto ---------------- */

/** Mesmo tamanho do texto original, só sem acentos (para achar posições e cortar o original). */
function semAcentos(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function simplificar(texto: string): string {
  return semAcentos(texto).toLowerCase();
}

function removerEmojis(texto: string): string {
  return texto.replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, "").replace(/\s+/g, " ").trim();
}

function primeiraLetraMaiuscula(texto: string): string {
  return texto.length > 0 ? texto[0].toUpperCase() + texto.slice(1) : texto;
}

const PALAVRAS_PEQUENAS = new Set(["de", "da", "do", "das", "dos", "e", "em", "na", "no", "a", "o"]);

function iniciaisMaiusculas(texto: string): string {
  return texto
    .split(/\s+/)
    .map((palavra, posicao) =>
      posicao > 0 && PALAVRAS_PEQUENAS.has(palavra.toLowerCase())
        ? palavra.toLowerCase()
        : primeiraLetraMaiuscula(palavra.toLowerCase()),
    )
    .join(" ");
}

/* --- Números falados: "trezentos e cinquenta" -> 350 --- */

const UNIDADES: Record<string, number> = {
  zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8,
  nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15,
  dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19,
};
const DEZENAS: Record<string, number> = {
  vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90,
};
const CENTENAS: Record<string, number> = {
  cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500,
  seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900,
};

function valorDaPalavra(palavra: string): number | null {
  if (palavra in UNIDADES) return UNIDADES[palavra];
  if (palavra in DEZENAS) return DEZENAS[palavra];
  if (palavra in CENTENAS) return CENTENAS[palavra];
  return null;
}

/** Troca números escritos por extenso por algarismos ("quatro da tarde" -> "4 da tarde"). */
export function trocarNumerosPorExtenso(textoSimplificado: string): string {
  const palavras = textoSimplificado.split(/(\s+)/); // mantém os espaços
  const resultado: string[] = [];
  let indice = 0;
  while (indice < palavras.length) {
    const palavra = palavras[indice];
    const ehNumero = valorDaPalavra(palavra) !== null || palavra === "mil";
    if (!ehNumero) {
      resultado.push(palavra);
      indice += 1;
      continue;
    }
    // Junta a sequência: números e "e" entre números.
    let total = 0;
    let atual = 0;
    let fim = indice;
    let posicao = indice;
    while (posicao < palavras.length) {
      const item = palavras[posicao];
      const valor = valorDaPalavra(item);
      if (valor !== null) {
        atual += valor;
        fim = posicao;
        posicao += 1;
      } else if (item === "mil") {
        total += (atual || 1) * 1000;
        atual = 0;
        fim = posicao;
        posicao += 1;
      } else if (/^\s+$/.test(item)) {
        posicao += 1;
      } else if (item === "e") {
        // "e" só continua o número se logo depois vier outra palavra numérica.
        const seguinte = palavras[posicao + 2];
        if (seguinte !== undefined && (valorDaPalavra(seguinte) !== null || seguinte === "mil")) {
          posicao += 1;
        } else break;
      } else break;
    }
    resultado.push(String(total + atual));
    indice = fim + 1;
  }
  return resultado.join("");
}

/** Texto pronto para análise: sem acentos, minúsculo e com números por extenso virando algarismos. */
function prepararParaLeitura(texto: string): string {
  return trocarNumerosPorExtenso(simplificar(texto));
}

/* --- Horários --- */

function formatarHorario(hora: number, minuto: number): string {
  return `${String(hora).padStart(2, "0")}:${String(minuto).padStart(2, "0")}`;
}

type HorarioLido = { hora: number; minuto: number; posicao: number; papel: "saida" | "retorno" | null };

const PADRAO_DE_HORARIO =
  /(?<![\d:])(\d{1,2})(?:\s*(?:horas?|h(?![a-z])|:)\s*([0-5]\d)?(?:\s+da\s+(manha|tarde|noite))?|\s+e\s+(meia|quinze|quarenta e cinco)(?:\s+da\s+(manha|tarde|noite))?|\s+da\s+(manha|tarde|noite))/g;

function lerHorarios(textoPreparado: string): HorarioLido[] {
  const lidos: HorarioLido[] = [];
  for (const achado of textoPreparado.matchAll(PADRAO_DE_HORARIO)) {
    let hora = Number(achado[1]);
    if (hora > 23) continue;
    const antes = textoPreparado.slice(Math.max(0, (achado.index ?? 0) - 24), achado.index ?? 0);
    const ehDuracao = /\b(dura|duracao|de|por|cerca de|umas|aproximadamente)\s*$/.test(antes) && /horas?/.test(achado[0]) && !/h\d|:/.test(achado[0]);
    if (ehDuracao) continue;

    let minuto = achado[2] ? Number(achado[2]) : 0;
    const complemento = achado[4];
    if (complemento === "meia") minuto = 30;
    if (complemento === "quinze") minuto = 15;
    if (complemento === "quarenta e cinco") minuto = 45;
    const periodo = achado[3] ?? achado[5] ?? achado[6];
    if ((periodo === "tarde" || periodo === "noite") && hora < 12) hora += 12;

    let papel: HorarioLido["papel"] = null;
    if (/(volta|voltamos|volto|retorno|retornamos|chegada|chegamos|termina|encerra|ate)\W*(as|a|por volta das|perto das)?\W*$/.test(antes)) papel = "retorno";
    else if (/(saida|saio|saimos|sai|partida|partimos|inicio|comeca|saindo|buscamos|busco)\W*(as|a|por volta das|perto das)?\W*$/.test(antes)) papel = "saida";
    lidos.push({ hora, minuto, posicao: achado.index ?? 0, papel });
  }
  return lidos;
}

export function extrairHorarios(
  texto: string,
  esperado?: "saida" | "retorno",
): { saida?: string; retorno?: string; todos: string[] } {
  const lidos = lerHorarios(prepararParaLeitura(texto));
  const todos = lidos.map((item) => formatarHorario(item.hora, item.minuto));
  let saida = lidos.find((item) => item.papel === "saida");
  let retorno = lidos.find((item) => item.papel === "retorno");
  const semPapel = lidos.filter((item) => item !== saida && item !== retorno);
  if (esperado === "retorno") {
    retorno = retorno ?? semPapel[0];
  } else if (esperado === "saida") {
    saida = saida ?? semPapel.find((item) => item !== retorno);
    retorno = retorno ?? semPapel.find((item) => item !== saida);
  } else {
    saida = saida ?? semPapel[0];
    retorno = retorno ?? semPapel.find((item) => item !== saida);
  }
  return {
    saida: saida ? formatarHorario(saida.hora, saida.minuto) : undefined,
    retorno: retorno ? formatarHorario(retorno.hora, retorno.minuto) : undefined,
    todos,
  };
}

/* --- Preços --- */

function converterNumero(texto: string): number {
  return Number(texto.replace(/\./g, "").replace(",", "."));
}

type PrecoLido = { valor: number; posicao: number; rotulo: "alta" | "media" | "baixa" | null };

const PADRAO_DE_PRECO = /(?:r\$\s*(\d{1,3}(?:\.\d{3})+|\d{2,5})(?:,\d{2})?)|(?:(\d{1,3}(?:\.\d{3})+|\d{2,5})(?:,\d{2})?\s*(?:reais|real|conto|contos))/g;

function lerPrecos(textoPreparado: string): PrecoLido[] {
  const lidos: PrecoLido[] = [];
  for (const achado of textoPreparado.matchAll(PADRAO_DE_PRECO)) {
    const valor = converterNumero(achado[1] ?? achado[2]);
    if (!Number.isFinite(valor) || valor < 20 || valor > 20000) continue;
    const inicio = achado.index ?? 0;
    const antes = textoPreparado.slice(Math.max(0, inicio - 28), inicio);
    const depois = textoPreparado.slice(inicio, inicio + achado[0].length + 22);
    let rotulo: PrecoLido["rotulo"] = null;
    const nomes = [
      { nome: "alta" as const, padrao: /\b(alta|carnaval|ano novo|reveillon|janeiro|julho|dezembro)\b/ },
      { nome: "media" as const, padrao: /\b(media|normal|comum)\b/ },
      { nome: "baixa" as const, padrao: /\b(baixa|chuva|inverno|maio|junho)\b/ },
    ];
    let melhorDistancia = Infinity;
    for (const { nome, padrao } of nomes) {
      for (const trecho of [antes, depois]) {
        const encontrado = trecho.match(padrao);
        if (encontrado && encontrado.index !== undefined) {
          const distancia = trecho === antes ? antes.length - encontrado.index : encontrado.index + 5;
          if (distancia < melhorDistancia) {
            melhorDistancia = distancia;
            rotulo = nome;
          }
        }
      }
    }
    lidos.push({ valor, posicao: inicio, rotulo });
  }
  return lidos;
}

/* --- Listas (paradas) --- */

function limparItemDeLista(item: string): string {
  return iniciaisMaiusculas(
    removerEmojis(item)
      .replace(/^[-•*→▪✅📍\d.)\s]+/u, "")
      .replace(/[.;:!]+$/g, "")
      .trim(),
  );
}

/** Quebra "Praia do Amor, Coqueirinho e Tambaba" (ou linhas com marcadores) em itens. */
export function separarItens(texto: string): string[] {
  const porLinhas = texto
    .split(/\n+/)
    .map((linha) => linha.trim())
    .filter(Boolean);
  const temMarcadores = porLinhas.length > 1 && porLinhas.every((linha) => /^[-•*→▪✅📍\d]/u.test(linha));
  const brutos = temMarcadores
    ? porLinhas
    : texto.split(/,|;|\n|\s+e\s+(?:no|na|nos|nas|o|a)\s+|\s+e\s+|\s+em\s+|\s+no\s+|\s+na\s+/i);
  return brutos
    .map(limparItemDeLista)
    .filter((item) => item.length >= 3 && item.length <= 50)
    .slice(0, 10);
}

/* ---------------- Categoria do passeio ---------------- */

const CATEGORIAS: { id: string; padrao: RegExp; esforco: number }[] = [
  { id: "piscinas", padrao: /piscina|areia vermelha|picaozinho|mare baixa/, esforco: 30 },
  { id: "buggy", padrao: /buggy|bugue|duna|4x4|quadriciclo|jipe|off ?road/, esforco: 80 },
  { id: "nautico", padrao: /catama|lancha|jangada|barco|veleiro|escuna|nautic|rio paraiba|jacare/, esforco: 25 },
  { id: "trem", padrao: /\btrem\b|maria fumaca/, esforco: 20 },
  { id: "vinicolas", padrao: /vinic|vinho|vinhedo/, esforco: 25 },
  { id: "canions", padrao: /canion|canions|itaimbezinho|trilha/, esforco: 70 },
  { id: "chocolate", padrao: /chocolate/, esforco: 20 },
  { id: "cachoeiras", padrao: /cachoeira/, esforco: 65 },
  { id: "serras", padrao: /canastra|serra do|monte verde|capitolio/, esforco: 55 },
  { id: "barroco", padrao: /barroc|ouro preto|tiradentes/, esforco: 40 },
  { id: "cidades-historicas", padrao: /cidades historicas|diamantina|mariana/, esforco: 35 },
  { id: "gastronomia", padrao: /gastronom|fondue|culinar|restaurante|degusta/, esforco: 20 },
  { id: "cultural", padrao: /city tour|centro historico|historic|cultura|igreja|museu|farol/, esforco: 30 },
  { id: "gramado-canela", padrao: /gramado|canela/, esforco: 30 },
];

export function detectarCategoria(texto: string): string | null {
  const simples = simplificar(texto);
  return CATEGORIAS.find((categoria) => categoria.padrao.test(simples))?.id ?? null;
}

function esforcoDaCategoria(categoria: string | undefined): number {
  return CATEGORIAS.find((item) => item.id === categoria)?.esforco ?? 50;
}

/* ---------------- Média regional de preço ---------------- */

function arredondarParaCinco(valor: number): number {
  return Math.round(valor / 5) * 5;
}

/** Média dos valores líquidos de passeios parecidos (mesmo polo e categoria; se faltar, amplia a busca). */
export function calcularSugestaoRegional(
  poloId: string,
  categoria: string | null,
  modalidade: "privativo" | "compartilhado",
): SugestaoRegional | null {
  const niveis: { escopo: string; lista: Passeio[] }[] = [
    {
      escopo: "passeios parecidos na sua região",
      lista: PASSEIOS.filter(
        (p) => p.poloId === poloId && categoria !== null && p.experienciaIds.includes(categoria) && p.modalidade === modalidade,
      ),
    },
    {
      escopo: "passeios parecidos na sua região",
      lista: PASSEIOS.filter((p) => p.poloId === poloId && categoria !== null && p.experienciaIds.includes(categoria)),
    },
    {
      escopo: `passeios ${modalidade === "privativo" ? "privativos" : "compartilhados"} da sua região`,
      lista: PASSEIOS.filter((p) => p.poloId === poloId && p.modalidade === modalidade),
    },
    {
      escopo: "passeios parecidos em outras regiões",
      lista: PASSEIOS.filter((p) => categoria !== null && p.experienciaIds.includes(categoria) && p.modalidade === modalidade),
    },
  ];
  const nivel = niveis.find((item) => item.lista.length > 0);
  if (!nivel) return null;
  const media = (chave: "alta" | "media" | "baixa") =>
    arredondarParaCinco(nivel.lista.reduce((soma, p) => soma + p.valoresLiquidos[chave], 0) / nivel.lista.length);
  return {
    media: media("media"),
    alta: media("alta"),
    baixa: media("baixa"),
    amostra: nivel.lista.length,
    escopo: nivel.escopo,
  };
}

/* ---------------- Extração de um texto colado ou áudio transcrito ---------------- */

type Extracao = { parcial: Rascunho; achados: string[] };

function acharTitulo(original: string): string | undefined {
  const linhas = original
    .split(/\n+/)
    .map((linha) => removerEmojis(linha).replace(/[*_]/g, "").trim())
    .filter(Boolean);

  const nomeado = simplificar(original).match(/(?:chamad[oa]|se chama|nome (?:e|do passeio e))\s+([^.\n,]{6,80})/);
  if (nomeado && nomeado.index !== undefined) {
    const inicio = nomeado.index + nomeado[0].length - nomeado[1].length;
    return limparItemDeLista(original.slice(inicio, inicio + nomeado[1].length));
  }
  const primeira = linhas[0];
  if (!primeira || linhas.length < 2) return undefined;
  const simples = simplificar(primeira);
  const pareceSaudacao = /^(oi|ola|bom dia|boa tarde|boa noite|ei|e ai)\b/.test(simples);
  const temNumeroDeCobranca = /r\$|\d+\s*(reais|h\b|horas)/.test(simples);
  if (pareceSaudacao || temNumeroDeCobranca) return undefined;
  if (primeira.length < 8 || primeira.length > 90) return undefined;
  return primeira.replace(/[:.]+$/, "");
}

function acharParadas(original: string): string[] | undefined {
  const linhas = original.split(/\n/);
  // 1) Linhas com marcadores (-, •, ✅, 📍...) que não falam de preço nem horário.
  const marcadas = linhas
    .map((linha) => linha.trim())
    .filter((linha) => /^[-•*→▪✅📍]/u.test(linha))
    .filter((linha) => !/r\$|\d{1,2}\s*h\b|\d{1,2}:\d{2}/i.test(linha));
  if (marcadas.length >= 1) {
    const itens = separarItens(marcadas.join("\n"));
    if (itens.length > 0) return itens;
  }
  // 2) Frases do tipo "paradas: A, B e C" ou "a gente passa em A, B e C".
  const plano = simplificar(original);
  const gatilho = plano.match(
    /(?:paradas?\s*(?:incluidas?|do passeio)?\s*:|passamos (?:por|pela|pelo|na|no|em)|a gente passa (?:por|na|no|em|pela|pelo)|paramos (?:em|na|no)|visitamos|vamos (?:a|ao|na|no|para|pra)|inclui:?)\s*/,
  );
  if (gatilho && gatilho.index !== undefined) {
    const inicio = gatilho.index + gatilho[0].length;
    const resto = original.slice(inicio);
    const restoPlano = plano.slice(inicio);
    const corte = restoPlano.search(/\.|\n|\bcobro\b|\bvalor\b|\bpreco\b|\bpeco\b|\blevar\b|\bleve\b|\bsaio\b|\bvolto\b|\bproibido\b|\bbusco\b/);
    const trecho = corte > 0 ? resto.slice(0, corte) : resto;
    const itens = separarItens(trecho);
    if (itens.length > 0) return itens;
  }
  return undefined;
}

function acharRecomendacoes(original: string): string | undefined {
  const plano = simplificar(original);
  const partes: string[] = [];
  const padrao = /\b(levar|leve|traga|usar|use|proibido|nao pode|nao leve|chegar|chegue)\b[^.\n!]*/g;
  for (const achado of plano.matchAll(padrao)) {
    const inicio = achado.index ?? 0;
    const trecho = original
      .slice(inicio, inicio + achado[0].length)
      .replace(/\s+(e )?(cobro|valor|preco)\b.*$/i, "")
      .trim();
    if (trecho.length >= 8) partes.push(primeiraLetraMaiuscula(trecho.replace(/[.;,]+$/, "")));
  }
  if (partes.length === 0) return undefined;
  return `${partes.join(". ")}.`.slice(0, 320);
}

export function extrairDoTexto(original: string): Extracao {
  const preparado = prepararParaLeitura(original);
  const parcial: Rascunho = {};
  const achados: string[] = [];

  const categoria = detectarCategoria(original);
  if (categoria) parcial.categoria = categoria;

  const titulo = acharTitulo(original);
  if (titulo) {
    parcial.titulo = titulo;
    achados.push(`Nome do passeio: *${titulo}*`);
  }

  const horarios = extrairHorarios(original);
  if (horarios.saida) {
    parcial.horarioSaida = horarios.saida;
    if (horarios.retorno) parcial.horarioRetorno = horarios.retorno;
    achados.push(`Horário: saída *${horarios.saida}*${horarios.retorno ? `, volta *${horarios.retorno}*` : ""}`);
  }

  if (/\b(privativ|so voces|exclusiv|fechado|so para voces|buggy para)/.test(preparado)) parcial.modalidade = "privativo";
  else if (/\b(compartilh|por pessoa|por cabeca|vagas|grupo aberto|lugares)/.test(preparado)) parcial.modalidade = "compartilhado";
  const capacidade = preparado.match(/\b(?:ate|cabem|cabe ate|para ate|maximo de)\s+(\d{1,2})\b|\b(\d{1,2})\s+(?:pessoas|passageiros|lugares|vagas)\b/);
  if (capacidade) {
    const numero = Number(capacidade[1] ?? capacidade[2]);
    if (numero >= 1 && numero <= 60) parcial.capacidade = numero;
  }
  if (parcial.modalidade || parcial.capacidade) {
    const modalidade = parcial.modalidade ?? "privativo";
    parcial.modalidade = modalidade;
    achados.push(
      parcial.capacidade
        ? `${modalidade === "privativo" ? "Privativo" : "Compartilhado"}, até *${parcial.capacidade}* ${modalidade === "privativo" ? "pessoas por veículo" : "vagas por dia"}`
        : `Modalidade: *${modalidade}*`,
    );
  }

  if (/\b(busc(o|amos|a|am)|pego|pegamos|no hotel|na pousada|na porta|sem custo)/.test(preparado) && /hotel|pousada|porta/.test(preparado)) {
    parcial.tipoEmbarque = "hotel";
    achados.push("Embarque: *busca gratuita no hotel*");
  } else if (/(ponto de encontro|nos encontramos|encontro (?:na|no)|marina|cais|praca|ponto fixo|local de encontro)/.test(preparado)) {
    parcial.tipoEmbarque = "ponto-fixo";
    achados.push("Embarque: *ponto de encontro fixo*");
  }

  const paradas = acharParadas(original);
  if (paradas) {
    parcial.paradas = paradas;
    achados.push(`Paradas: *${paradas.join(", ")}*`);
  }

  const recomendacoes = acharRecomendacoes(original);
  if (recomendacoes) {
    parcial.regrasDaVespera = recomendacoes;
    achados.push("Recomendações para a véspera (eu envio às 20h)");
  }

  const precos = lerPrecos(preparado);
  const alta = precos.find((preco) => preco.rotulo === "alta");
  const media = precos.find((preco) => preco.rotulo === "media");
  const baixa = precos.find((preco) => preco.rotulo === "baixa");
  if (alta) parcial.valorAlta = alta.valor;
  if (baixa) parcial.valorBaixa = baixa.valor;
  if (media) parcial.valorMedia = media.valor;
  const semRotulo = precos.filter((preco) => preco.rotulo === null);
  if (!media && semRotulo.length === 1 && !alta && !baixa) parcial.valorMedia = semRotulo[0].valor;
  const partesDePreco = [
    parcial.valorAlta ? `alta ${formatarMoeda(parcial.valorAlta)}` : null,
    parcial.valorMedia ? `média ${formatarMoeda(parcial.valorMedia)}` : null,
    parcial.valorBaixa ? `baixa ${formatarMoeda(parcial.valorBaixa)}` : null,
  ].filter(Boolean);
  if (partesDePreco.length > 0) achados.push(`Valor que você recebe: *${partesDePreco.join(" · ")}*`);

  if (/\b(por do sol|entardecer)\b/.test(preparado)) parcial.ehPorDoSol = true;
  if (/\bmare baixa\b|\bpiscinas? naturais?\b/.test(preparado)) parcial.dependeMareBaixa = true;

  return { parcial, achados };
}

/** Junta o que foi extraído ao rascunho, sem sobrescrever o que o guia já respondeu. */
function mesclarSemSobrescrever(rascunho: Rascunho, novo: Rascunho): Rascunho {
  const resultado: Rascunho = { ...rascunho };
  for (const chave of Object.keys(novo) as (keyof Rascunho)[]) {
    if (resultado[chave] === undefined && novo[chave] !== undefined) {
      (resultado as Record<string, unknown>)[chave] = novo[chave];
    }
  }
  return resultado;
}

/* ---------------- Qual é a próxima pergunta ---------------- */

function ficha(rascunho: Rascunho, puladas: Passo[]): Record<Exclude<Passo, "fim">, boolean> {
  return {
    apelido: Boolean(rascunho.nomeFantasia),
    texto: Boolean(rascunho.textoOriginal) || puladas.includes("texto"),
    titulo: Boolean(rascunho.titulo),
    horarios: Boolean(rascunho.horarioSaida && rascunho.horarioRetorno),
    modalidade: Boolean(rascunho.modalidade),
    capacidade: Boolean(rascunho.capacidade),
    embarque: Boolean(rascunho.tipoEmbarque),
    paradas: Boolean(rascunho.paradas && rascunho.paradas.length > 0),
    valorMedia: Boolean(rascunho.valorMedia),
    valoresSazonais: Boolean(rascunho.valorAlta && rascunho.valorBaixa),
    vespera: rascunho.regrasDaVespera !== undefined,
    foto: Boolean(rascunho.fotoVeiculo) || puladas.includes("foto"),
    bio: Boolean(rascunho.bio) || puladas.includes("bio"),
  };
}

const ORDEM_DOS_PASSOS: Exclude<Passo, "fim">[] = [
  "apelido",
  "texto",
  "titulo",
  "horarios",
  "modalidade",
  "capacidade",
  "embarque",
  "paradas",
  "valorMedia",
  "valoresSazonais",
  "vespera",
  "foto",
  "bio",
];

export function proximoPasso(rascunho: Rascunho, puladas: Passo[]): Passo {
  const respondidos = ficha(rascunho, puladas);
  return ORDEM_DOS_PASSOS.find((passo) => !respondidos[passo]) ?? "fim";
}

/** Itens da "ficha do passeio" mostrada ao lado da conversa (o que já sabemos e o que falta). */
export function resumirFicha(rascunho: Rascunho, puladas: Passo[]): { rotulo: string; valor: string | null }[] {
  const respondidos = ficha(rascunho, puladas);
  const horario =
    rascunho.horarioSaida || rascunho.horarioRetorno
      ? `${rascunho.horarioSaida ?? "?"} → ${rascunho.horarioRetorno ?? "?"}`
      : null;
  const preco = [
    rascunho.valorAlta ? `Alta ${formatarMoeda(rascunho.valorAlta)}` : null,
    rascunho.valorMedia ? `Média ${formatarMoeda(rascunho.valorMedia)}` : null,
    rascunho.valorBaixa ? `Baixa ${formatarMoeda(rascunho.valorBaixa)}` : null,
  ].filter(Boolean);
  return [
    { rotulo: "Como você é chamado", valor: rascunho.nomeFantasia ?? null },
    { rotulo: "Nome do passeio", valor: rascunho.titulo ?? null },
    { rotulo: "Horários", valor: horario },
    {
      rotulo: "Modalidade",
      valor: rascunho.modalidade
        ? `${rascunho.modalidade === "privativo" ? "Privativo" : "Compartilhado"}${rascunho.capacidade ? ` · ${rascunho.capacidade} ${rascunho.modalidade === "privativo" ? "pessoas" : "vagas"}` : ""}`
        : null,
    },
    {
      rotulo: "Embarque",
      valor: rascunho.tipoEmbarque ? (rascunho.tipoEmbarque === "hotel" ? "Busca no hotel" : "Ponto de encontro fixo") : null,
    },
    { rotulo: "Paradas", valor: rascunho.paradas && rascunho.paradas.length > 0 ? rascunho.paradas.join(", ") : null },
    { rotulo: "Você recebe (100% seu)", valor: preco.length > 0 ? preco.join(" · ") : null },
    {
      rotulo: "Recomendações da véspera",
      valor: rascunho.regrasDaVespera ? rascunho.regrasDaVespera : respondidos.vespera ? "Nenhuma" : null,
    },
    { rotulo: "Foto", valor: rascunho.fotoVeiculo ? "Enviada" : puladas.includes("foto") ? "Pulada" : null },
    { rotulo: "Sua apresentação", valor: rascunho.bio ?? (puladas.includes("bio") ? "Pulada" : null) },
  ];
}

/* ---------------- Perguntas (uma por vez) ---------------- */

function categoriaDoRascunho(rascunho: Rascunho): string | null {
  return rascunho.categoria ?? detectarCategoria(`${rascunho.titulo ?? ""} ${rascunho.textoOriginal ?? ""}`);
}

function sugestaoDoRascunho(rascunho: Rascunho, guia: Guia): SugestaoRegional | null {
  return calcularSugestaoRegional(guia.poloId, categoriaDoRascunho(rascunho), rascunho.modalidade ?? "privativo");
}

function proporcaoSazonal(rascunho: Rascunho, guia: Guia): { alta: number; baixa: number } | null {
  const sugestao = sugestaoDoRascunho(rascunho, guia);
  if (!sugestao || !rascunho.valorMedia) return null;
  return {
    alta: arredondarParaCinco(rascunho.valorMedia * (sugestao.alta / sugestao.media)),
    baixa: arredondarParaCinco(rascunho.valorMedia * (sugestao.baixa / sugestao.media)),
  };
}

export function perguntaDoPasso(passo: Passo, rascunho: Rascunho, guia: Guia): string {
  switch (passo) {
    case "apelido":
      return "Como você gosta de ser chamado pelos turistas? Pode ser só o primeiro nome ou o nome da sua empresa. 😊";
    case "texto":
      return `Agora me conta sobre o seu *passeio principal*. Você pode *escrever*, *colar* aquele texto que já manda para os clientes ou *mandar um áudio* 🎤. Eu leio tudo e separo as informações para você.`;
    case "titulo":
      return "Qual é o *nome* desse passeio, do jeito que o turista vai ver na sua página? (Ex.: Buggy Privativo Litoral Sul - Coqueirinho e Mirantes)";
    case "horarios":
      if (rascunho.dependeMareBaixa && rascunho.horarioSaida === undefined) {
        return "Como esse passeio depende da *maré baixa*, eu calculo sozinha a saída (1 hora antes da maré). Quantas *horas* ele dura, mais ou menos?";
      }
      if (!rascunho.horarioSaida) return "Que horas o passeio *sai*? (Ex.: 8h30)";
      return "E que horas ele *volta*? (Ex.: 16h30)";
    case "modalidade":
      return "O passeio é *privativo* (o veículo é só do grupo) ou *compartilhado* (cada pessoa paga a sua vaga)?";
    case "capacidade":
      return rascunho.modalidade === "compartilhado"
        ? "Quantas *vagas* você tem por dia nesse passeio?"
        : "Quantas *pessoas* cabem no seu veículo, no máximo?";
    case "embarque":
      return "Você *busca o turista no hotel* (sem custo) ou ele precisa ir até um *ponto de encontro fixo*?";
    case "paradas":
      return "Quais são as *paradas* do passeio? Pode listar separando por vírgula. (Ex.: Praia do Amor, Coqueirinho, Mirante Dedo de Deus)";
    case "valorMedia": {
      const sugestao = sugestaoDoRascunho(rascunho, guia);
      const base =
        "Agora o preço. 💰 Quanto você quer *receber* por esse passeio na *média temporada*? Esse valor é *100% seu*: a taxa do Bora Viajar! é paga pelo turista, por cima.";
      if (!sugestao) return `${base}\n\nMe diga só o valor. (Ex.: 350)`;
      return `${base}\n\nGuias de ${sugestao.escopo} costumam receber cerca de *${formatarMoeda(sugestao.media)}* na média temporada (média de ${sugestao.amostra} ${sugestao.amostra === 1 ? "passeio" : "passeios"}; números de demonstração). Responda *sim* para usar esse valor ou me diga o seu.`;
    }
    case "valoresSazonais": {
      const proporcao = proporcaoSazonal(rascunho, guia);
      const sugestao = sugestaoDoRascunho(rascunho, guia);
      const poloNome = buscarPoloPorId(guia.poloId)?.nome ?? "sua região";
      if (!proporcao || !sugestao || !rascunho.valorMedia) {
        return `Para a *alta* e a *baixa* temporada, quanto você quer receber? Me diga os dois valores. (Ex.: alta 500, baixa 300)`;
      }
      const diferenca = (rascunho.valorMedia - sugestao.media) / sugestao.media;
      const comparacao =
        Math.abs(diferenca) <= 0.1
          ? "está bem alinhado com"
          : diferenca < 0
            ? "está um pouco abaixo d"
            : "está acima d";
      const frase =
        Math.abs(diferenca) <= 0.1
          ? `O seu valor de média temporada (${formatarMoeda(rascunho.valorMedia)}) ${comparacao} a média da região (${formatarMoeda(sugestao.media)}, ${sugestao.amostra} ${sugestao.amostra === 1 ? "passeio parecido" : "passeios parecidos"}; números de demonstração).`
          : `O seu valor de média temporada (${formatarMoeda(rascunho.valorMedia)}) ${comparacao}a média da região (${formatarMoeda(sugestao.media)}, ${sugestao.amostra} ${sugestao.amostra === 1 ? "passeio parecido" : "passeios parecidos"}; números de demonstração). A decisão é sua.`;
      return `${frase}\n\nPara a *alta* e a *baixa* temporada em ${poloNome}, sugiro seguir a mesma proporção da região: *alta ${formatarMoeda(proporcao.alta)}* e *baixa ${formatarMoeda(proporcao.baixa)}*. Posso usar? Responda *sim* ou me diga os dois valores.`;
    }
    case "vespera":
      return "O que o turista precisa saber ou levar? Eu mando isso no WhatsApp dele às *20h da véspera*. (Ex.: Leve roupa seca. Proibido cooler rígido.) Se não tiver nada, responda *pular*.";
    case "foto":
      return "Me manda uma *foto do seu veículo ou do passeio*? 📸 Toque no clipe aqui embaixo. Se preferir deixar para depois, responda *pular*.";
    case "bio":
      return "Última! Escreva em *uma ou duas frases* quem é você e o que torna o seu passeio especial. Se quiser deixar para depois, responda *pular*.";
    case "fim":
      return "";
  }
}

/* ---------------- Início da conversa ---------------- */

export function iniciarConversa(guia: Guia): SaidaDoMotor {
  const estado: EstadoPingPong = { passo: "apelido", rascunho: {}, puladas: [] };
  return {
    estado,
    concluido: false,
    mensagens: [
      "Oi! 👋 Aqui é a secretária do *Bora Viajar!*.",
      `Achei o seu cadastro no *Cadastur* ✅ (guia em ${guia.municipioBase}/${guia.uf}, certificado válido até ${guia.validadeCertificado}). Vou montar a sua página conversando com você, em poucos minutos.`,
      "Só faço *uma pergunta por vez*, prometo! Você pode responder escrevendo, colando um texto ou mandando áudio. 🎤",
      perguntaDoPasso("apelido", estado.rascunho, guia),
    ],
  };
}

/* ---------------- Interpretação das respostas ---------------- */

const AFIRMATIVA = /^(sim|pode|pode ser|ok|okay|beleza|fechado|combinado|tudo bem|isso|usa|use|quero|perfeito|concordo|aceito|bora|claro|positivo|isso mesmo|uhum|aham|s)\b/;
const PULAR = /^(pular|pula|depois|deixa pra depois|nao tenho|nao tem|sem nada|nada|nenhum|nenhuma|prefiro nao|agora nao|nao)\b/;

function limparNome(texto: string): string {
  const primeiraLinha = removerEmojis(texto.split("\n")[0]);
  const simples = simplificar(primeiraLinha);
  const declarado = simples.match(/(?:me chamo|meu nome e|pode me chamar de|sou o|sou a|me chamam de|sou)\s+(.+)/);
  let nome = primeiraLinha;
  if (declarado && declarado.index !== undefined) {
    const inicio = declarado.index + declarado[0].length - declarado[1].length;
    nome = primeiraLinha.slice(inicio);
  }
  nome = nome.replace(/[.!,;:]+$/g, "").trim().slice(0, 40);
  const soMinusculo = nome === nome.toLowerCase();
  const soMaiusculo = nome === nome.toUpperCase();
  return soMinusculo || soMaiusculo ? iniciaisMaiusculas(nome) : nome;
}

type ResultadoDoPasso = { mensagens: string[]; invalido?: string };

function tratarPasso(
  passo: Passo,
  texto: string,
  entrada: EntradaDoGuia,
  rascunho: Rascunho,
  puladas: Passo[],
  guia: Guia,
): ResultadoDoPasso {
  const preparado = prepararParaLeitura(texto);
  const pulou = PULAR.test(preparado.trim());

  switch (passo) {
    case "apelido": {
      const nome = limparNome(texto);
      if (nome.length < 2) return { mensagens: [], invalido: "Não entendi o nome. Pode escrever de novo? (Ex.: Zeno)" };
      rascunho.nomeFantasia = nome;
      return { mensagens: [`Prazer, *${nome}*! 🤝`] };
    }
    case "texto": {
      if (pulou && texto.length < 20) {
        puladas.push("texto");
        return { mensagens: ["Sem problema! Vou te perguntar uma coisa de cada vez."] };
      }
      rascunho.textoOriginal = texto;
      const { parcial, achados } = extrairDoTexto(texto);
      Object.assign(rascunho, mesclarSemSobrescrever(rascunho, parcial));
      const origem = entrada.viaAudio ? "Ouvi o seu áudio" : "Li o seu texto";
      if (achados.length === 0) {
        return {
          mensagens: [`${origem} com atenção, mas não consegui separar os detalhes sozinha. Sem problema: vou perguntar uma coisa de cada vez.`],
        };
      }
      return { mensagens: [`${origem} e já entendi:\n${achados.map((item) => `✅ ${item}`).join("\n")}`] };
    }
    case "titulo": {
      const titulo = removerEmojis(texto).replace(/[*_]/g, "").trim();
      if (titulo.length < 5) return { mensagens: [], invalido: "O nome ficou curtinho demais. Pode escrever o nome completo do passeio?" };
      rascunho.titulo = primeiraLetraMaiuscula(titulo.slice(0, 100));
      rascunho.categoria = rascunho.categoria ?? detectarCategoria(titulo) ?? undefined;
      return { mensagens: [`Anotado: *${rascunho.titulo}*.`] };
    }
    case "horarios": {
      if (rascunho.dependeMareBaixa && rascunho.horarioSaida === undefined) {
        const horas = preparado.match(/\b(\d{1,2})\b/);
        if (!horas) return { mensagens: [], invalido: "Não entendi. Me diga só quantas horas o passeio dura. (Ex.: 3)" };
        rascunho.horarioSaida = "Dinâmico conforme Maré Baixa (<= 0.3m)";
        rascunho.horarioRetorno = `Cerca de ${horas[1]} ${Number(horas[1]) === 1 ? "hora" : "horas"} depois da saída`;
        return { mensagens: [`Combinado: saída calculada pela maré e duração de cerca de *${horas[1]}h*.`] };
      }
      const esperado: "saida" | "retorno" = rascunho.horarioSaida ? "retorno" : "saida";
      const lidos = extrairHorarios(texto, esperado);
      if (esperado === "saida") {
        if (!lidos.saida) return { mensagens: [], invalido: "Não entendi o horário. Pode escrever assim: 8h30?" };
        rascunho.horarioSaida = lidos.saida;
        if (lidos.retorno) rascunho.horarioRetorno = lidos.retorno;
        return { mensagens: [`Anotado: saída às *${lidos.saida}*${lidos.retorno ? ` e volta às *${lidos.retorno}*` : ""}.`] };
      }
      if (!lidos.retorno) return { mensagens: [], invalido: "Não entendi o horário de volta. Pode escrever assim: 16h30?" };
      rascunho.horarioRetorno = lidos.retorno;
      return { mensagens: [`Anotado: volta às *${lidos.retorno}*.`] };
    }
    case "modalidade": {
      if (/privativ|so voces|fechado|exclusiv|veiculo/.test(preparado)) rascunho.modalidade = "privativo";
      else if (/compartilh|por pessoa|vaga|grupo/.test(preparado)) rascunho.modalidade = "compartilhado";
      else return { mensagens: [], invalido: "Responda *privativo* (veículo só do grupo) ou *compartilhado* (cada pessoa paga a sua vaga)." };
      return { mensagens: [`Perfeito, passeio *${rascunho.modalidade}*.`] };
    }
    case "capacidade": {
      const numero = preparado.match(/\b(\d{1,2})\b/);
      const valor = numero ? Number(numero[1]) : 0;
      if (valor < 1 || valor > 60) return { mensagens: [], invalido: "Me diga só o número. (Ex.: 4)" };
      rascunho.capacidade = valor;
      return { mensagens: [`Anotado: *${valor}* ${rascunho.modalidade === "compartilhado" ? "vagas por dia" : "pessoas por veículo"}.`] };
    }
    case "embarque": {
      if (/hotel|pousada|busco|buscamos|busca|pego|porta|te pego/.test(preparado) && !/nao busco|ponto/.test(preparado)) {
        rascunho.tipoEmbarque = "hotel";
        return { mensagens: ["Ótimo: *busca gratuita no hotel* é um diferencial que o turista adora. 🏨"] };
      }
      if (/ponto|encontro|fixo|marina|cais|praca|local/.test(preparado)) {
        rascunho.tipoEmbarque = "ponto-fixo";
        return { mensagens: ["Anotado: *ponto de encontro fixo*. Eu envio o mapa para o turista na véspera. 📍"] };
      }
      return { mensagens: [], invalido: "Responda *hotel* (você busca o turista) ou *ponto de encontro* (ele vai até você)." };
    }
    case "paradas": {
      const itens = separarItens(texto);
      if (itens.length === 0) return { mensagens: [], invalido: "Não consegui ler as paradas. Pode separar por vírgula? (Ex.: Praia do Amor, Coqueirinho)" };
      rascunho.paradas = itens;
      return { mensagens: [`Anotei *${itens.length}* ${itens.length === 1 ? "parada" : "paradas"}: ${itens.join(", ")}.`] };
    }
    case "valorMedia": {
      const sugestao = sugestaoDoRascunho(rascunho, guia);
      if (AFIRMATIVA.test(preparado.trim()) && sugestao) {
        rascunho.valorMedia = sugestao.media;
        return { mensagens: [`Fechado: você recebe *${formatarMoeda(sugestao.media)}* na média temporada, 100% seu.`] };
      }
      const precos = lerPrecos(preparado);
      const solto = preparado.match(/\b(\d{1,3}(?:\.\d{3})+|\d{2,5})(?:,\d{2})?\b/);
      const valor = precos[0]?.valor ?? (solto ? converterNumero(solto[0]) : NaN);
      if (!Number.isFinite(valor) || valor < 20 || valor > 20000) {
        return { mensagens: [], invalido: "Não entendi o valor. Me diga só o número em reais. (Ex.: 350)" };
      }
      rascunho.valorMedia = valor;
      return { mensagens: [`Anotado: você recebe *${formatarMoeda(valor)}* na média temporada, 100% seu.`] };
    }
    case "valoresSazonais": {
      const proporcao = proporcaoSazonal(rascunho, guia);
      if (AFIRMATIVA.test(preparado.trim()) && proporcao) {
        rascunho.valorAlta = proporcao.alta;
        rascunho.valorBaixa = proporcao.baixa;
        return { mensagens: [`Pronto: alta *${formatarMoeda(proporcao.alta)}* e baixa *${formatarMoeda(proporcao.baixa)}*.`] };
      }
      const precos = lerPrecos(preparado);
      let alta = precos.find((preco) => preco.rotulo === "alta")?.valor;
      let baixa = precos.find((preco) => preco.rotulo === "baixa")?.valor;
      if (alta === undefined || baixa === undefined) {
        const numeros = [...preparado.matchAll(/\b(\d{1,3}(?:\.\d{3})+|\d{2,5})(?:,\d{2})?\b/g)].map((item) => converterNumero(item[0]));
        if (numeros.length >= 2) {
          alta = Math.max(numeros[0], numeros[1]);
          baixa = Math.min(numeros[0], numeros[1]);
        }
      }
      if (alta === undefined || baixa === undefined || alta < 20 || baixa < 20 || alta > 20000) {
        return { mensagens: [], invalido: "Não consegui pegar os dois valores. Responda *sim* para usar a sugestão ou escreva assim: alta 500, baixa 300." };
      }
      rascunho.valorAlta = alta;
      rascunho.valorBaixa = baixa;
      return { mensagens: [`Anotado: alta *${formatarMoeda(alta)}* e baixa *${formatarMoeda(baixa)}*.`] };
    }
    case "vespera": {
      if (pulou && texto.length < 25) {
        rascunho.regrasDaVespera = "";
        return { mensagens: ["Sem problema, sem recomendações extras."] };
      }
      const limpo = primeiraLetraMaiuscula(texto.replace(/\s+/g, " ").trim().slice(0, 320));
      rascunho.regrasDaVespera = limpo;
      return { mensagens: ["Combinado! Vou enviar isso ao turista às *20h da véspera*, no Card de Embarque. 📲"] };
    }
    case "foto": {
      if (entrada.foto) return { mensagens: [] };
      if (pulou) {
        puladas.push("foto");
        return { mensagens: ["Tudo bem, você pode trocar a foto depois no *Modo Edição Fácil*."] };
      }
      return { mensagens: [], invalido: "Para mandar a foto, toque no clipe 📎 aqui embaixo. Ou responda *pular*." };
    }
    case "bio": {
      if (pulou && texto.length < 25) {
        puladas.push("bio");
        return { mensagens: ["Tudo bem, você pode escrever depois no *Modo Edição Fácil*."] };
      }
      if (texto.length < 15) return { mensagens: [], invalido: "Escreva pelo menos uma frasezinha sobre você, ou responda *pular*." };
      rascunho.bio = primeiraLetraMaiuscula(texto.replace(/\s+/g, " ").trim().slice(0, 400));
      return { mensagens: ["Que apresentação boa! 💛"] };
    }
    case "fim":
      return { mensagens: [] };
  }
}

/* ---------------- Motor principal ---------------- */

export function processarEntrada(estadoAtual: EstadoPingPong, entrada: EntradaDoGuia, guia: Guia): SaidaDoMotor {
  const rascunho: Rascunho = { ...estadoAtual.rascunho };
  const puladas: Passo[] = [...estadoAtual.puladas];
  const mensagens: string[] = [];
  const texto = (entrada.texto ?? "").trim();
  const passoAtual = estadoAtual.passo;

  if (passoAtual === "fim") {
    return {
      estado: estadoAtual,
      mensagens: ["A sua página já está pronta! 🎉 Toque em *Ver minha página* ou use o *Modo Edição Fácil* para mudar qualquer texto ou foto."],
      concluido: true,
    };
  }

  if (entrada.foto) {
    rascunho.fotoVeiculo = entrada.foto;
    mensagens.push("Recebi a foto, ficou ótima! 📸");
  }

  let invalido: string | undefined;
  if (texto) {
    const resultado = tratarPasso(passoAtual, texto, entrada, rascunho, puladas, guia);
    invalido = resultado.invalido;
    mensagens.push(...resultado.mensagens);

    // Texto longo respondido em outro passo: aproveita o que mais veio nele.
    const ehLongo = texto.length >= 60 || texto.includes("\n");
    if (!invalido && ehLongo && passoAtual !== "texto") {
      const { parcial, achados } = extrairDoTexto(texto);
      const antes = JSON.stringify(rascunho);
      Object.assign(rascunho, mesclarSemSobrescrever(rascunho, parcial));
      if (JSON.stringify(rascunho) !== antes && achados.length > 0) {
        mensagens.push(`Aproveitei também o que você escreveu:\n${achados.map((item) => `✅ ${item}`).join("\n")}`);
      }
    }
  }

  if (invalido) {
    return {
      estado: { passo: passoAtual, rascunho: estadoAtual.rascunho, puladas: estadoAtual.puladas },
      mensagens: [invalido, perguntaDoPasso(passoAtual, estadoAtual.rascunho, guia)],
      concluido: false,
    };
  }

  const proximo = proximoPasso(rascunho, puladas);
  const estado: EstadoPingPong = { passo: proximo, rascunho, puladas };

  if (proximo === "fim") {
    return { estado, mensagens: [...mensagens, ...mensagemFinal(rascunho)], concluido: true };
  }
  return { estado, mensagens: [...mensagens, perguntaDoPasso(proximo, rascunho, guia)], concluido: false };
}

function mensagemFinal(rascunho: Rascunho): string[] {
  const media = rascunho.valorMedia ?? 0;
  const alta = rascunho.valorAlta ?? media;
  const baixa = rascunho.valorBaixa ?? media;
  const final = (valor: number) => formatarMoeda(calcularPrecoFinal(valor, TAXA_LINK_DA_BIO_PROPRIO));
  const horario =
    rascunho.horarioSaida?.startsWith("Dinâmico")
      ? "saída conforme a maré baixa"
      : `${rascunho.horarioSaida} às ${rascunho.horarioRetorno}`;
  return [
    `Pronto, *${rascunho.nomeFantasia}*! 🎉 Sua página já está atualizada com o passeio *${rascunho.titulo}*.`,
    `Resumo:\n• ${horario}\n• Você recebe 100%: alta ${formatarMoeda(alta)} · média ${formatarMoeda(media)} · baixa ${formatarMoeda(baixa)}\n• O turista vê (com +12% de taxa no seu Link da Bio): alta ${final(alta)} · média ${final(media)} · baixa ${final(baixa)}\n• Agenda: às 19h da véspera eu pergunto se o dia seguinte está livre e às 20h o turista recebe o Card de Embarque.`,
    "Toque em *Ver minha página* para conferir. Se quiser mudar qualquer texto ou foto, use o *Modo Edição Fácil*.",
  ];
}

/* ---------------- Resultado final: o passeio que vai para a página ---------------- */

export function montarPasseioCriado(rascunho: Rascunho, guia: Guia): Passeio {
  const polo = buscarPoloPorId(guia.poloId);
  const categoria = categoriaDoRascunho(rascunho) ?? undefined;
  const media = rascunho.valorMedia ?? 0;
  const paradas = rascunho.paradas && rascunho.paradas.length > 0 ? rascunho.paradas : ["Paradas a combinar"];
  const privativo = (rascunho.modalidade ?? "privativo") === "privativo";
  const titulo = rascunho.titulo ?? "Novo passeio";
  const resumo = `${privativo ? "Passeio privativo" : "Passeio compartilhado"} com paradas em ${paradas.slice(0, 3).join(", ")}${paradas.length > 3 ? " e mais" : ""}.`;
  const aMare = Boolean(rascunho.dependeMareBaixa) || categoria === "piscinas";

  return {
    id: gerarIdCurto("novo-"),
    guiaId: guia.id,
    poloId: guia.poloId,
    titulo,
    resumo,
    experienciaIds: categoria ? [categoria] : [],
    modalidade: rascunho.modalidade ?? "privativo",
    capacidade: rascunho.capacidade ?? 4,
    horarioSaida: aMare ? "Dinâmico conforme Maré Baixa (<= 0.3m)" : (rascunho.horarioSaida ?? "08:00"),
    horarioRetorno: rascunho.horarioRetorno ?? "16:00",
    tipoEmbarque: rascunho.tipoEmbarque ?? "hotel",
    paradas,
    nivelEsforco: esforcoDaCategoria(categoria),
    dependeMareBaixa: aMare,
    ehPorDoSol: Boolean(rascunho.ehPorDoSol),
    valoresLiquidos: {
      alta: rascunho.valorAlta ?? media,
      media,
      baixa: rascunho.valorBaixa ?? media,
    },
    fotos: [rascunho.fotoVeiculo ?? polo?.imagem ?? "/imagens/hero-praia.jpg"],
    regrasDaVespera: rascunho.regrasDaVespera ?? "",
  };
}
