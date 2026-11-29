/*
  SEO LOCAL: GERADOR DAS PÁGINAS "PERGUNTE AO ESPECIALISTA" (SPEC.md, Seção 2, Tabela 6)

  Cada uma das 216 palavras-chave auditadas da planilha vira uma página pública, no estilo
  "Pergunte ao Especialista" do Doctoralia. O texto muda conforme a "família" da busca
  (guia, maré, checklist, transfer, roteiro, descoberta ou preço) e usa os dados reais da planilha:
  destino, meses de alta e de baixa procura e quantidade de guias com Cadastur.

  REGRAS DE HONESTIDADE DO CONTEÚDO:
  - Nenhum preço, horário de maré ou fato inventado sobre o destino. Onde não temos dado, a página diz isso.
  - Colunas internas (CPC, CAC, estratégia de anúncios) nunca aparecem: só os dados do arquivo público.
*/

import dadosBrutos from "@/data/palavras-chave-seo.json";
import { POLOS, formatarNumero, type Polo } from "@/lib/polos";
import { CAMINHO_DO_ESPECIALISTA } from "@/lib/site";

export type FamiliaDaBusca = "guia" | "mare" | "checklist" | "transfer" | "roteiro" | "descoberta" | "preco";

export type PalavraChave = {
  id: string;
  slug: string;
  palavra: string;
  familia: FamiliaDaBusca;
  corredor: string;
  uf: string;
  destino: string;
  funil: number;
  modal: string;
  mesesPico: string;
  mesesBaixa: string;
  guiasNoDestino: number;
  guiasElite: number;
};

export const PALAVRAS_CHAVE: PalavraChave[] = dadosBrutos as PalavraChave[];

const PALAVRA_POR_SLUG = new Map(PALAVRAS_CHAVE.map((item) => [item.slug, item]));

export function buscarPalavraPorSlug(slug: string): PalavraChave | null {
  return PALAVRA_POR_SLUG.get(slug) ?? null;
}

export function enderecoDaPalavra(palavra: PalavraChave): string {
  return `${CAMINHO_DO_ESPECIALISTA}/${palavra.slug}`;
}

/* ---------------- Nomes e títulos ---------------- */

const PALAVRAS_PEQUENAS = new Set(["a", "e", "o", "as", "os", "de", "da", "do", "das", "dos", "em", "no", "na", "nos", "nas", "para", "por", "com", "ou"]);

/** "guia em joão pessoa" -> "Guia em João Pessoa". */
export function tituloDaPalavra(palavra: string): string {
  return palavra
    .split(" ")
    .map((parte, indice) => (indice > 0 && PALAVRAS_PEQUENAS.has(parte) ? parte : parte.charAt(0).toUpperCase() + parte.slice(1)))
    .join(" ");
}

/** "Bento Gonçalves (Vale dos Vinhedos)" -> "Bento Gonçalves"; "Gramado & Canela" -> "Gramado e Canela". */
export function nomeDoDestino(destino: string): string {
  return destino.replace(/\s*\(.*?\)/g, "").replace(/\s*&\s*/g, " e ").trim();
}

/** Nome do corredor sem o número da planilha ("2. Caribe Brasileiro (AL/PE)" -> "Caribe Brasileiro (AL/PE)"). */
export function nomeDoCorredor(corredor: string): string {
  return corredor.replace(/^\d+\.\s*/, "");
}

/* ---------------- Destinos e polos em operação ---------------- */

const POLO_POR_DESTINO: Record<string, string> = {
  "João Pessoa": "joao-pessoa",
  "Gramado & Canela": "gramado-canela",
  "Bento Gonçalves (Vale dos Vinhedos)": "gramado-canela",
  "Cambará do Sul & Praia Grande (Cânions)": "gramado-canela",
  "Tiradentes, Ouro Preto & Capitólio": "rota-do-ouro",
};

/** Polo do Bora Viajar! que atende o destino, ou null se ainda não operamos lá. */
export function poloDoDestino(destino: string): Polo | null {
  const id = POLO_POR_DESTINO[destino];
  return POLOS.find((polo) => polo.id === id) ?? null;
}

export type DestinoAgrupado = {
  destino: string;
  nome: string;
  uf: string;
  polo: Polo | null;
  palavras: PalavraChave[];
};

export type CorredorAgrupado = { corredor: string; nome: string; destinos: DestinoAgrupado[] };

/** Agrupa as 216 palavras por corredor e destino (usado no índice do especialista e no sitemap). */
export function agruparPorCorredor(): CorredorAgrupado[] {
  const corredores = new Map<string, Map<string, DestinoAgrupado>>();
  for (const item of PALAVRAS_CHAVE) {
    const destinos = corredores.get(item.corredor) ?? new Map<string, DestinoAgrupado>();
    const atual =
      destinos.get(item.destino) ??
      ({ destino: item.destino, nome: nomeDoDestino(item.destino), uf: item.uf, polo: poloDoDestino(item.destino), palavras: [] } satisfies DestinoAgrupado);
    atual.palavras.push(item);
    destinos.set(item.destino, atual);
    corredores.set(item.corredor, destinos);
  }
  return [...corredores.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "pt-BR"))
    .map(([corredor, destinos]) => ({
      corredor,
      nome: nomeDoCorredor(corredor),
      destinos: [...destinos.values()].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")),
    }));
}

/* ---------------- Conteúdo da página ---------------- */

export type SecaoDaPagina = { titulo: string; paragrafos: string[]; itens?: string[] };
export type PerguntaEResposta = { pergunta: string; resposta: string };
export type FatoRapido = { rotulo: string; valor: string };

export type ChamadaParaAcao = {
  titulo: string;
  texto: string;
  botao: string;
  endereco: string;
  /** Verdadeiro quando o destino já está em operação (muda a cor e o texto do cartão). */
  emOperacao: boolean;
};

export type AncoraJpExtra = {
  imagens: { id: string; arquivo: string; legenda: string; credito: string }[];
  clusters: { id: string; rotulo: string; termos: string[] }[];
  termosParaMetadados: string[];
};

export type PaginaDeSeo = {
  palavra: PalavraChave;
  titulo: string;
  tituloDaAba: string;
  descricao: string;
  resumo: string;
  fatos: FatoRapido[];
  secoes: SecaoDaPagina[];
  perguntas: PerguntaEResposta[];
  chamada: ChamadaParaAcao;
  maisDoDestino: PalavraChave[];
  maisDaMesmaBusca: PalavraChave[];
  /** Só na página âncora-mestre de João Pessoa. */
  ancoraJp?: AncoraJpExtra;
};

type TemaDePreco = "viagem" | "canions" | "buggy" | "quadriciclo" | "nautico" | "quatro-por-quatro";

function temaDoPreco(palavra: string): TemaDePreco {
  const texto = palavra.toLowerCase();
  if (texto.startsWith("quanto custa viajar")) return "viagem";
  if (texto.includes("cânions")) return "canions";
  if (texto.includes("buggy")) return "buggy";
  if (texto.includes("quadriciclo")) return "quadriciclo";
  if (texto.includes("barco") || texto.includes("lancha")) return "nautico";
  return "quatro-por-quatro";
}

function montarFatos(item: PalavraChave, polo: Polo | null): FatoRapido[] {
  const nome = nomeDoDestino(item.destino);
  return [
    { rotulo: "Destino", valor: `${nome} (${item.uf})` },
    {
      rotulo: "Guias com Cadastur na região",
      valor: `${formatarNumero(item.guiasNoDestino)}, sendo ${formatarNumero(item.guiasElite)} de nível Diamante ou Ouro`,
    },
    { rotulo: "Meses de mais procura por passeios", valor: item.mesesPico },
    { rotulo: "Meses mais tranquilos", valor: item.mesesBaixa },
    {
      rotulo: "Bora Viajar! neste destino",
      valor: polo ? `Em operação a partir de ${polo.textoInicioDaOperacao}` : "Ainda não operamos aqui (em breve)",
    },
  ];
}

function montarChamada(item: PalavraChave, polo: Polo | null): ChamadaParaAcao {
  const nome = nomeDoDestino(item.destino);
  if (polo) {
    return {
      titulo: `Monte o seu roteiro em ${polo.titulo}`,
      texto: `Escolha as datas reais da viagem e receba um roteiro de 4 a 5 dias com guias verificados, agenda confirmada e plano B automático às 06:30. A operação começa em ${polo.textoInicioDaOperacao}.`,
      botao: "Planejar minha viagem",
      endereco: "/#planejar",
      emOperacao: true,
    };
  }
  return {
    titulo: `${nome} ainda não está aberto no Bora Viajar!`,
    texto:
      "Começamos por três polos: Grande João Pessoa (PB), Serra Gaúcha (RS) e Minas Gerais (MG). Enquanto a sua região não abre, as dicas desta página valem para qualquer guia que você contratar.",
    botao: "Ver os destinos que já abrimos",
    endereco: "/#destinos",
    emOperacao: false,
  };
}

/* ----- Texto de cada família de busca ----- */

function textoDeGuia(item: PalavraChave, nome: string, polo: Polo | null): { secoes: SecaoDaPagina[]; perguntas: PerguntaEResposta[]; resumo: string } {
  const ehTrilha = item.palavra.includes("trilhas");
  const secoes: SecaoDaPagina[] = [
    {
      titulo: `Como escolher um guia de turismo em ${nome}`,
      paragrafos: [
        "A profissão de guia de turismo é regulamentada no Brasil. O jeito mais seguro de contratar é conferir o cadastro oficial do guia no Cadastur, do Ministério do Turismo.",
      ],
      itens: [
        "Confira se o Cadastur do guia está ativo e dentro da validade.",
        "Peça o modelo e a placa do veículo, quando o passeio for motorizado.",
        "Combine por escrito o que está incluso: embarque no hotel, paradas, taxas e tempo de passeio.",
        "Pergunte qual é o plano B se o guia ficar doente ou o veículo quebrar na véspera.",
        "Desconfie de preço muito abaixo do comum e de quem não mostra documentos.",
      ],
    },
  ];
  if (ehTrilha) {
    secoes.push({
      titulo: "Trilhas e cachoeiras pedem guia local",
      paragrafos: [
        "Em muitas trilhas e unidades de conservação o acompanhamento de um guia credenciado é exigido ou fortemente recomendado. Confirme as regras do local antes de ir e leve calçado adequado, água e protetor solar.",
      ],
    });
  }
  secoes.push({
    titulo: "O que o Bora Viajar! faz de diferente",
    paragrafos: [
      `A nossa base reúne ${formatarNumero(item.guiasNoDestino)} guias com Cadastur na região de ${nome}. Dentro do Bora Viajar! cada guia recebe 100% do valor combinado para o passeio e você ganha uma agenda confirmada.`,
    ],
    itens: [
      "Selo de Cadastur verificado e validade do certificado conferida.",
      "Preço por temporada (alta, média e baixa) mostrado de forma clara.",
      "Linha do Tempo Anti-Furo: o guia é consultado às 19:00 da véspera e você recebe o Card de Embarque às 20:00.",
      "Se o guia não confirmar até as 06:00, outro guia de confiança assume o mesmo roteiro e o mesmo preço às 06:30.",
    ],
  });
  const perguntas: PerguntaEResposta[] = [
    {
      pergunta: `Como saber se um guia em ${nome} é credenciado?`,
      resposta:
        "Peça o número do Cadastur e consulte no site oficial do Ministério do Turismo. No Bora Viajar! essa conferência já é feita e o selo aparece na página do guia.",
    },
    {
      pergunta: "Posso contratar guias diferentes para dias diferentes?",
      resposta:
        "Pode. É justamente o roteiro multi-guia: cada dia fica com o guia mais indicado para aquele tipo de passeio (buggy, catamarã, passeio cultural), e você paga tudo em um só lugar.",
    },
    {
      pergunta: "E se o guia não aparecer no dia?",
      resposta:
        "No Bora Viajar! existe a substituição automática: até as 06:30 oferecemos o seu passeio, com o mesmo roteiro e preço, para os parceiros de confiança do guia e para os melhores guias da cidade em confiabilidade de agenda. Você aprova o substituto com um toque.",
    },
  ];
  const resumo = polo
    ? `Como escolher um guia credenciado em ${nome} e como o Bora Viajar! garante o seu passeio, com agenda confirmada e plano B.`
    : `Como escolher um guia credenciado no Cadastur em ${nome}, com os cuidados que evitam dor de cabeça no dia do passeio.`;
  return { secoes, perguntas, resumo };
}

function textoDeMare(item: PalavraChave, nome: string): { secoes: SecaoDaPagina[]; perguntas: PerguntaEResposta[]; resumo: string } {
  return {
    resumo: `Piscinas naturais dependem da maré. Entenda a melhor maré para o passeio em ${nome} e como o Bora Viajar! encaixa o passeio no dia certo.`,
    secoes: [
      {
        titulo: "Por que a maré decide o passeio",
        paragrafos: [
          "As piscinas naturais aparecem e ficam mais bonitas na maré baixa. Na maré alta a água cobre os recifes e o passeio perde parte do encanto. Por isso o dia e o horário valem mais do que o nome do passeio.",
          "O horário da maré baixa muda a cada dia e atrasa cerca de 50 minutos de um dia para o outro. Quem escolhe a data sem olhar a tábua pode cair num dia ruim.",
        ],
      },
      {
        titulo: "Como o Bora Viajar! cuida disso",
        paragrafos: [
          "Nos destinos em operação, o motor de roteiro coloca os passeios de piscinas naturais nos dias de maré baixa, de 0,0 m a 0,3 m. Quando o melhor horário cai mais tarde, deixamos a manhã livre para vocês dormirem mais.",
          "Para conferir por conta própria, consulte a tábua de marés oficial da Marinha do Brasil (Diretoria de Hidrografia e Navegação) para o porto mais próximo de " + nome + ".",
        ],
      },
      {
        titulo: "Dicas para o dia das piscinas naturais",
        paragrafos: [],
        itens: [
          "Leve sapatilha aquática para proteger os pés dos corais e das pedras.",
          "Use protetor solar e camisa com proteção UV.",
          "Leve capinha impermeável para o celular.",
          "Respeite o guia: ele conhece os pontos seguros e os horários de subida da maré.",
          "Não pise nem retire corais e animais marinhos.",
        ],
      },
    ],
    perguntas: [
      {
        pergunta: `Qual a melhor maré para as piscinas naturais em ${nome}?`,
        resposta:
          "A maré baixa. No Bora Viajar! usamos como referência dias com maré de até 0,3 m. Confirme sempre o horário no dia, porque ele varia de acordo com a lua e o local.",
      },
      {
        pergunta: "Dá para fazer o passeio na maré cheia?",
        resposta:
          "Em geral a visita fica prejudicada, porque os recifes ficam cobertos. Converse com o guia: ele pode sugerir outro passeio para o dia e deixar as piscinas para a maré baixa.",
      },
      {
        pergunta: `Qual é a melhor época do ano para ir a ${nome}?`,
        resposta: `Os meses em que mais gente procura passeios por lá são ${item.mesesPico}. Os mais tranquilos são ${item.mesesBaixa}. A tábua de marés muda todo dia, então o ideal é escolher a data já com a maré em mente.`,
      },
    ],
  };
}

function textoDeChecklist(nome: string): { secoes: SecaoDaPagina[]; perguntas: PerguntaEResposta[]; resumo: string } {
  return {
    resumo: `Checklist do que levar para as trilhas e passeios em ${nome}, e como receber a lista pronta 15 dias antes da viagem.`,
    secoes: [
      {
        titulo: `O que levar para ${nome}`,
        paragrafos: ["Uma mala bem pensada evita comprar às pressas no destino. Esta é uma base para passeios de trilha e cachoeira:"],
        itens: [
          "Tênis ou bota de trilha com boa aderência (nada de sandália em trilha).",
          "Roupas leves e de secagem rápida, mais uma troca seca na mochila.",
          "Capa de chuva leve: o tempo de serra e de cachoeira muda rápido.",
          "Protetor solar, repelente e boné ou chapéu.",
          "Garrafa de água reutilizável e lanche de trilha.",
          "Capinha impermeável para o celular e um power bank.",
          "Documento com foto e algum dinheiro em espécie (nem todo lugar tem sinal para cartão).",
        ],
      },
      {
        titulo: "Checklist de bagagem 15 dias antes (Vídeo D-15)",
        paragrafos: [
          "Quem fecha o roteiro pelo Bora Viajar! recebe no WhatsApp, 15 dias antes do check-in, um vídeo com o checklist oficial do destino e links de compra para o Mercado Livre e a Amazon. Dá tempo de comprar com calma e de receber em casa.",
        ],
      },
    ],
    perguntas: [
      {
        pergunta: `Preciso de guia para fazer trilhas em ${nome}?`,
        resposta:
          "Em muitas trilhas o guia credenciado é exigido ou recomendado, por segurança e por regra da área protegida. Confirme com o local da trilha e prefira guias com Cadastur ativo.",
      },
      {
        pergunta: "Que calçado devo usar?",
        resposta:
          "Tênis ou bota de trilha com solado aderente. Em passeios com água, sapatilha aquática ajuda a proteger os pés. Evite chinelo e sandália soltinha.",
      },
    ],
  };
}

function textoDeTransfer(nome: string, polo: Polo | null): { secoes: SecaoDaPagina[]; perguntas: PerguntaEResposta[]; resumo: string } {
  return {
    resumo: `Como ir do aeroporto ao hotel em ${nome}: opções de transfer, o que combinar antes e como encaixar o transfer no seu pacote de passeios.`,
    secoes: [
      {
        titulo: `Opções para chegar do aeroporto ao hotel em ${nome}`,
        paragrafos: ["Cada opção tem um ponto forte. A melhor depende do horário do voo, do tamanho do grupo e da bagagem."],
        itens: [
          "Transfer privativo: o motorista espera você no desembarque, bom para quem chega à noite ou com bagagem pesada.",
          "Transfer compartilhado: costuma sair mais barato, mas pode parar em outros hotéis antes do seu.",
          "Táxi ou aplicativo: prático, mas o preço e a disponibilidade variam com a hora e a demanda.",
        ],
      },
      {
        titulo: "O que combinar antes de contratar",
        paragrafos: [],
        itens: [
          "Preço fechado, informando quantas pessoas e malas vão.",
          "Dados do voo para o motorista acompanhar atrasos.",
          "Nome do hotel e endereço completos.",
          "Como será o encontro (placa com o seu nome, ponto fixo) e um telefone de contato.",
        ],
      },
      {
        titulo: "Transfer dentro do pacote de passeios",
        paragrafos: [
          polo
            ? `Em ${polo.titulo} o transfer pode entrar no roteiro como um dia do pacote, com um guia parceiro de van. Assim o embarque, o horário e o pagamento ficam no mesmo voucher.`
            : "Nos destinos em operação, o transfer pode entrar como um dia do pacote com um guia parceiro de van, no mesmo voucher dos passeios.",
        ],
      },
    ],
    perguntas: [
      {
        pergunta: `Quanto custa o transfer do aeroporto até o hotel em ${nome}?`,
        resposta:
          "O valor depende da distância até o hotel, do tipo de veículo, do horário e de quantas pessoas viajam. Não publicamos um número fixo aqui para não passar informação errada: peça sempre o preço fechado antes de contratar.",
      },
      {
        pergunta: "Vale a pena contratar o transfer antes da viagem?",
        resposta:
          "Para quem chega à noite, em família ou com bagagem pesada, costuma valer: você sai do aeroporto sem negociar e com horário garantido.",
      },
    ],
  };
}

function textoDeRoteiro(item: PalavraChave, nome: string, polo: Polo | null): { secoes: SecaoDaPagina[]; perguntas: PerguntaEResposta[]; resumo: string } {
  const romantico = item.palavra.includes("romântico");
  const experiencias = polo ? polo.experiencias.map((experiencia) => experiencia.rotulo) : [];
  return {
    resumo: romantico
      ? `Ideia de roteiro romântico de 5 dias para casal em ${nome}, com manhãs sem despertador e dias leves depois dos dias de aventura.`
      : `Modelo de roteiro de 5 dias para casal em ${nome}, alternando dias de aventura e dias leves para o descanso de vocês.`,
    secoes: [
      {
        titulo: `Modelo de 5 dias em ${nome}`,
        paragrafos: [
          "Este é um modelo de ritmo, não uma lista fechada de passeios. O objetivo é alternar emoção e descanso para a viagem render do primeiro ao último dia.",
        ],
        itens: [
          "Dia 1: chegada com calma e um passeio leve, de preferência no fim da tarde.",
          "Dia 2: passeio principal de aventura (o mais cansativo da viagem).",
          "Dia 3: dia mais leve, com passeio náutico, cultural ou de bem-estar.",
          "Dia 4: segundo passeio de destaque, com manhã livre se a maré ou o clima pedirem.",
          romantico
            ? "Dia 5: pôr do sol a dois e uma despedida tranquila, longe da lotação."
            : "Dia 5: passeio tranquilo, compras e despedida sem pressa antes do voo.",
        ],
      },
      {
        titulo: "A regra da Gangorra Fisiológica",
        paragrafos: [
          "No Bora Viajar! nunca agendamos dois passeios de desgaste alto em dias seguidos quando o pacote tem um passeio náutico ou cultural para equilibrar. Depois de um dia de buggy sob o sol, o dia seguinte é mais leve.",
          ...(experiencias.length > 0 && polo
            ? [`Em ${polo.titulo}, as experiências que combinamos são: ${experiencias.join(", ")}.`]
            : []),
        ],
      },
    ],
    perguntas: [
      {
        pergunta: `Quantos dias eu preciso para conhecer ${nome}?`,
        resposta:
          "Nossos roteiros multi-guia são pensados para 4 a 5 dias, um ritmo que cabe a maioria dos casais e permite alternar dias intensos e leves. Se tiver menos dias, priorize os dois passeios principais.",
      },
      {
        pergunta: "Posso montar um roteiro com guias diferentes em cada dia?",
        resposta:
          "Sim. No Bora Viajar! você informa as datas e as experiências desejadas, e o sistema monta o roteiro dia a dia com o guia mais indicado para cada passeio.",
      },
      {
        pergunta: "Qual o melhor mês para viajar?",
        resposta: `Os meses de mais procura em ${nome} são ${item.mesesPico}. Os mais tranquilos são ${item.mesesBaixa}. Na alta temporada os preços e a lotação tendem a subir; na baixa, os passeios costumam ficar mais tranquilos.`,
      },
    ],
  };
}

function textoDeDescoberta(item: PalavraChave, nome: string, polo: Polo | null): { secoes: SecaoDaPagina[]; perguntas: PerguntaEResposta[]; resumo: string } {
  const destaques = polo ? polo.destaques : [];
  return {
    resumo: `Como escolher o que fazer em ${nome}: passeios por perfil de viagem, nível de esforço e época do ano.`,
    secoes: [
      {
        titulo: `Como escolher os melhores passeios em ${nome}`,
        paragrafos: [
          "O melhor passeio é o que combina com o seu grupo e com a época da viagem. Estas perguntas ajudam a decidir:",
        ],
        itens: [
          "Quem vai? Casal, família com crianças e grupo de amigos pedem ritmos diferentes.",
          "Quanto esforço físico vocês querem? Buggy e quadriciclo cansam mais; catamarã e passeios culturais são mais leves.",
          "O passeio depende da maré ou do clima? Piscinas naturais, por exemplo, dependem da maré baixa.",
          "Prefere passeio privativo (só o seu grupo) ou compartilhado (mais barato por pessoa)?",
        ],
      },
      ...(polo
        ? [
            {
              titulo: `Destaques de ${polo.titulo}`,
              paragrafos: [polo.descricao],
              itens: destaques,
            },
          ]
        : []),
      {
        titulo: "Melhor época para ir",
        paragrafos: [
          `Os meses em que mais gente procura passeios em ${nome} são ${item.mesesPico}. Os mais tranquilos são ${item.mesesBaixa}.`,
        ],
      },
    ],
    perguntas: [
      {
        pergunta: `O que não pode faltar em ${nome}?`,
        resposta:
          "Depende do seu perfil, mas vale combinar um passeio de destaque, um dia mais leve e um pôr do sol tranquilo. Um guia local ajuda a escolher conforme a época e as condições do dia.",
      },
      {
        pergunta: "Vale mais a pena ir por conta própria ou com guia?",
        resposta:
          "Por conta própria dá liberdade, mas em passeios que dependem de maré, de veículo próprio para trilhas ou de conhecimento local, o guia poupa tempo e evita surpresas. Escolha sempre guias com Cadastur ativo.",
      },
    ],
  };
}

function textoDePreco(item: PalavraChave, nome: string, polo: Polo | null): { secoes: SecaoDaPagina[]; perguntas: PerguntaEResposta[]; resumo: string } {
  const tema = temaDoPreco(item.palavra);
  const descricaoDoTema: Record<TemaDePreco, string> = {
    viagem: `O orçamento de uma viagem a ${nome} soma hospedagem, passagem, alimentação e passeios. Aqui falamos da parte dos passeios, que é a que o Bora Viajar! organiza.`,
    canions: `Passeios de cânions e balão dependem muito do tempo: em dias de neblina ou vento a vista pode ficar comprometida. Deixe folga no roteiro para remarcar o passeio se for preciso.`,
    buggy: `O passeio de buggy costuma ser privativo, em geral para até 4 pessoas por veículo, e é um dia de esforço alto, com muito sol. No Bora Viajar! o dia seguinte ao buggy é sempre mais leve.`,
    quadriciclo: `O passeio de quadriciclo é de esforço alto, sob sol, e costuma ter regras de segurança como idade mínima e uso de equipamento. Pergunte o que está incluso antes de fechar.`,
    nautico: `Passeios de barco e lancha são dias de esforço menor e podem ser compartilhados (preço por pessoa) ou privativos. Confira o que está incluso: bebidas, paradas, taxas e seguro.`,
    "quatro-por-quatro": `Passeios 4x4 percorrem estradas de terra e mirantes, com embarque no hotel ou em ponto de encontro. Veja o tempo de passeio e as paradas inclusas.`,
  };
  return {
    resumo: `Por que o preço muda e como comparar o valor de passeios em ${nome}, sem cair em pegadinhas.`,
    secoes: [
      {
        titulo: tema === "viagem" ? `Quanto custa viajar para ${nome}: a parte dos passeios` : `Quanto custa: ${item.palavra.replace(/\s(preço|valor)$/, "")}`,
        paragrafos: [
          descricaoDoTema[tema],
          "Não publicamos valores fixos nesta página para não passar um número desatualizado. O preço correto é o do guia, para a sua data.",
        ],
      },
      {
        titulo: "Por que o preço muda",
        paragrafos: [],
        itens: [
          `Temporada: os meses de mais procura (${item.mesesPico}) costumam ter preço de alta temporada; nos mais tranquilos (${item.mesesBaixa}) o valor tende a ser menor.`,
          "Privativo ou compartilhado: privativo cobra por veículo ou grupo; compartilhado cobra por pessoa.",
          "O que está incluso: embarque no hotel, taxas de entrada, paradas, fotos e seguro.",
          "Dia da semana, feriados e dependência de maré ou clima.",
        ],
      },
      {
        titulo: "Como o Bora Viajar! mostra o preço",
        paragrafos: [
          "Cada guia define o valor líquido do próprio passeio para a alta, a média e a baixa temporada, e o guia recebe 100% desse valor. O preço final que você vê já traz uma taxa de tecnologia, que cobre a agenda confirmada, o plano B automático às 06:30 e o roteiro inteligente. Você vê o total antes de pagar, sem surpresa.",
          polo
            ? `Em ${polo.titulo}, informe as datas no planejador para ver o preço exato de cada dia.`
            : "Nos destinos em operação, basta informar as datas no planejador para ver o preço exato de cada dia.",
        ],
      },
    ],
    perguntas: [
      {
        pergunta: tema === "viagem" ? `Quanto custa viajar para ${nome}?` : `Quanto custa ${item.palavra.replace(/\s(preço|valor)$/, "")}?`,
        resposta:
          "O valor depende da temporada, do tipo de passeio (privativo ou compartilhado) e do que está incluso. Para ver o preço exato da sua data, monte o roteiro no Bora Viajar! nos destinos em operação, ou peça sempre o valor fechado por escrito.",
      },
      {
        pergunta: "O que perguntar antes de fechar um passeio?",
        resposta:
          "Pergunte o que está incluso, o horário de saída e de retorno, se há busca no hotel, quanto é o sinal e a política de cancelamento, e qual o plano B se o guia não puder ir.",
      },
    ],
  };
}

import {
  ANCORA_JP_IMAGENS,
  ANCORA_JP_TERMOS,
  ehPaginaAncoraJoaoPessoa,
  todosTermosSecundariosJp,
} from "@/lib/ancora-joao-pessoa";

function enriquecerAncoraJoaoPessoa(pagina: PaginaDeSeo): PaginaDeSeo {
  const maisDoDestino = ANCORA_JP_TERMOS.slugsIrmasPrioritarias
    .map((slug) => buscarPalavraPorSlug(slug))
    .filter((p): p is PalavraChave => p !== null);

  const tituloArgon =
    "Guia credenciado em João Pessoa: passeios na maré certa e preço direto";
  const descricaoArgon =
    "Roteiros em João Pessoa, Conde, Cabedelo e Lucena com guias Cadastur. Maré sincronizada, preço direto e plano B às 06h30.";

  return {
    ...pagina,
    titulo: tituloArgon,
    tituloDaAba: `${tituloArgon} | Bora Viajar!`,
    descricao: descricaoArgon,
    resumo: descricaoArgon,
    secoes: [],
    perguntas: [],
    maisDoDestino,
    ancoraJp: {
      imagens: ANCORA_JP_IMAGENS.imagens,
      clusters: ANCORA_JP_TERMOS.clusters.map((c) => ({ id: c.id, rotulo: c.rotulo, termos: c.termos })),
      termosParaMetadados: todosTermosSecundariosJp(),
    },
  };
}

/** Monta todo o conteúdo da página a partir da palavra-chave. */
export function montarPaginaDeSeo(item: PalavraChave): PaginaDeSeo {
  const nome = nomeDoDestino(item.destino);
  const polo = poloDoDestino(item.destino);
  const titulo = tituloDaPalavra(item.palavra);

  const texto = (() => {
    switch (item.familia) {
      case "guia":
        return textoDeGuia(item, nome, polo);
      case "mare":
        return textoDeMare(item, nome);
      case "checklist":
        return textoDeChecklist(nome);
      case "transfer":
        return textoDeTransfer(nome, polo);
      case "roteiro":
        return textoDeRoteiro(item, nome, polo);
      case "descoberta":
        return textoDeDescoberta(item, nome, polo);
      case "preco":
        return textoDePreco(item, nome, polo);
    }
  })();

  const maisDoDestino = PALAVRAS_CHAVE.filter((outra) => outra.destino === item.destino && outra.id !== item.id);
  const maisDaMesmaBusca = PALAVRAS_CHAVE.filter(
    (outra) => outra.familia === item.familia && outra.corredor === item.corredor && outra.destino !== item.destino,
  ).slice(0, 6);

  const base: PaginaDeSeo = {
    palavra: item,
    titulo,
    tituloDaAba: `${titulo} | Bora Viajar!`,
    descricao: texto.resumo,
    resumo: texto.resumo,
    fatos: montarFatos(item, polo),
    secoes: texto.secoes,
    perguntas: texto.perguntas,
    chamada: montarChamada(item, polo),
    maisDoDestino,
    maisDaMesmaBusca,
  };

  if (ehPaginaAncoraJoaoPessoa(item.slug)) {
    return enriquecerAncoraJoaoPessoa(base);
  }

  return base;
}
