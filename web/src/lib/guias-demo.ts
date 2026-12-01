/*
  CADASTRO DE DEMONSTRAÇÃO (DADOS FICTÍCIOS)

  Ainda não conectamos o Supabase. Enquanto isso, estes guias e passeios FICTÍCIOS
  imitam as colunas das tabelas `guias_cadastur` e `passeios_guia` (SPEC.md, Seção 2),
  para que as telas funcionem de ponta a ponta. Nomes, números de Cadastur, valores
  e placas são inventados apenas para demonstração.
  Quando o banco estiver pronto, estas funções passam a ler do Supabase.
*/

import { enriquecerPasseiosJoaoPessoaComSeed } from "@/lib/passeios-joao-pessoa-catalogo";
import type { Temporada } from "@/lib/temporadas";

export type MidiaDaGaleria = {
  tipo: "foto" | "video";
  url: string;
  legenda: string;
  /** Imagem de capa (usada nos vídeos). */
  capa?: string;
  /** Identificador usado pelo Modo Edição Fácil (ex.: "o0" = foto original nº 0, "xabc" = foto adicionada). */
  chave?: string;
  /** Verdadeiro quando a foto foi adicionada pelo próprio guia (e pode ser removida por ele). */
  extra?: boolean;
};

export type Passeio = {
  id: string;
  guiaId: string;
  poloId: string;
  titulo: string;
  resumo: string;
  /** Experiências do questionário que este passeio atende. */
  experienciaIds: string[];
  modalidade: "privativo" | "compartilhado";
  /** Privativo: pessoas por veículo. Compartilhado: vagas máximas por dia. */
  capacidade: number;
  horarioSaida: string;
  horarioRetorno: string;
  tipoEmbarque: "hotel" | "ponto-fixo";
  paradas: string[];
  nivelEsforco: number; // 0 a 100
  dependeMareBaixa: boolean;
  ehPorDoSol: boolean;
  valoresLiquidos: Record<Temporada, number>;
  fotos: string[];
  regrasDaVespera: string;
};

export type Guia = {
  id: string;
  handle: string;
  nomeFantasia: string;
  nomeProfissional: string;
  tipoCadastro: string;
  tier: "1 - Diamante" | "2 - Ouro" | "3 - Prata" | "4 - Bronze";
  poloId: string;
  uf: string;
  municipioBase: string;
  municipiosAtuacao: string[];
  macroTipoTurismo: string;
  guiaMotorista: boolean;
  veiculo?: string;
  idiomas: string[];
  numeroCadastur: string;
  /** Formato DD/MM/AAAA. */
  validadeCertificado: string;
  perfilReivindicado: boolean;
  apresentacao: string;
  galeria: MidiaDaGaleria[];
  /** Parceiros de confiança complementares (Opção 3A). */
  parceirosDeConfiancaIds: string[];
  /**
   * Números só para a demonstração (não são reservas reais).
   * Em produção virão do Supabase; casal na plataforma conta como 2 pessoas.
   */
  provaSocialDemonstracao?: {
    pessoasPlanejaramNoMes: number;
    /** Futuro: passeios já concluídos com pagamento na plataforma (acumulado). */
    passeiosConcluidosPlataforma?: number;
    /** Futuro: face pública derivada do score de confiabilidade (0–100). */
    indiceConfiabilidadePublico?: number;
  };
};

const ANO_DE_VALIDADE = "31/12/2027";

export const GUIAS: Guia[] = [
  /* ---------------- João Pessoa / PB ---------------- */
  {
    id: "zeno",
    handle: "zeno",
    nomeFantasia: "Zeno",
    nomeProfissional: "Zeno (nome completo em demonstração)",
    tipoCadastro: "PF - Guia Autônomo",
    tier: "1 - Diamante",
    poloId: "joao-pessoa",
    uf: "PB",
    municipioBase: "João Pessoa",
    municipiosAtuacao: ["João Pessoa", "Conde", "Cabedelo", "Lucena"],
    macroTipoTurismo: "Buggy, 4x4 & Receptivo Motorizado",
    guiaMotorista: true,
    veiculo: "Buggy amarelo (placa em demonstração)",
    idiomas: ["Português", "Inglês"],
    numeroCadastur: "DEMO-PB-0001",
    validadeCertificado: ANO_DE_VALIDADE,
    perfilReivindicado: true,
    apresentacao:
      "Nasci e cresci no litoral sul da Paraíba. Levo casais e famílias para conhecer as falésias, as praias escondidas e os mirantes que só quem mora aqui conhece, sempre com calma, água gelada e boas histórias.",
    galeria: [
      {
        tipo: "video",
        url: "/videos/buggy-dunas.mp4",
        capa: "/imagens/jp-dunas-buggy.jpg",
        legenda: "Buggy nas dunas: sinta a emoção do passeio",
      },
      {
        tipo: "foto",
        url: "/imagens/veiculo-buggy-zeno.jpg",
        legenda: "O buggy do Zeno: limpo, revisado e com capacete à disposição",
      },
      {
        tipo: "foto",
        url: "/imagens/jp-coqueirinho.jpg",
        legenda: "Praia de Coqueirinho, uma das paradas do Litoral Sul",
      },
      {
        tipo: "foto",
        url: "/imagens/jp-dunas-buggy.jpg",
        legenda: "Dunas do Extremo Norte ao fim da tarde",
      },
    ],
    provaSocialDemonstracao: {
      pessoasPlanejaramNoMes: 96,
      passeiosConcluidosPlataforma: 312,
      indiceConfiabilidadePublico: 94,
    },
    parceirosDeConfiancaIds: ["capitaoivo", "carlahistoria"],
  },
  {
    id: "capitaoivo",
    handle: "capitaoivo",
    nomeFantasia: "Capitão Ivo",
    nomeProfissional: "Ivo (nome completo em demonstração)",
    tipoCadastro: "PJ - MEI/Agência",
    tier: "2 - Ouro",
    poloId: "joao-pessoa",
    uf: "PB",
    municipioBase: "Cabedelo",
    municipiosAtuacao: ["Cabedelo", "João Pessoa"],
    macroTipoTurismo: "Sol, Praia & Turismo Náutico",
    guiaMotorista: false,
    idiomas: ["Português", "Espanhol"],
    numeroCadastur: "DEMO-PB-0002",
    validadeCertificado: "30/06/2027",
    perfilReivindicado: true,
    apresentacao:
      "Capitão de catamarã e jangada há mais de 15 anos. Conheço cada banco de areia do estuário e cada horário de maré baixa para você nadar nas piscinas naturais.",
    galeria: [
      {
        tipo: "foto",
        url: "/imagens/jp-jacare-por-do-sol.jpg",
        legenda: "Pôr do sol de catamarã no Rio Paraíba",
      },
      {
        tipo: "foto",
        url: "/imagens/polo-joao-pessoa.jpg",
        legenda: "Piscinas naturais na maré baixa",
      },
    ],
    parceirosDeConfiancaIds: [],
  },
  {
    id: "carlahistoria",
    handle: "carlahistoria",
    nomeFantasia: "Carla História",
    nomeProfissional: "Carla (nome completo em demonstração)",
    tipoCadastro: "PF - Guia Autônomo",
    tier: "2 - Ouro",
    poloId: "joao-pessoa",
    uf: "PB",
    municipioBase: "João Pessoa",
    municipiosAtuacao: ["João Pessoa"],
    macroTipoTurismo: "Cultural, Histórico & City Tour",
    guiaMotorista: true,
    veiculo: "Van executiva prata (em demonstração)",
    idiomas: ["Português", "Inglês", "Francês"],
    numeroCadastur: "DEMO-PB-0003",
    validadeCertificado: ANO_DE_VALIDADE,
    perfilReivindicado: true,
    apresentacao:
      "Historiadora e guia. Conto a história da terceira cidade mais antiga do Brasil com curiosidades, sabores e muito ar-condicionado.",
    galeria: [
      {
        tipo: "foto",
        url: "/imagens/jp-city-tour.jpg",
        legenda: "Centro Histórico de João Pessoa",
      },
    ],
    parceirosDeConfiancaIds: [],
  },

  /* ---------------- Serra Gaúcha / RS ---------------- */
  {
    id: "helenagramado",
    handle: "helenagramado",
    nomeFantasia: "Helena",
    nomeProfissional: "Helena (nome completo em demonstração)",
    tipoCadastro: "PF - Guia Autônomo",
    tier: "1 - Diamante",
    poloId: "serra-gaucha",
    uf: "RS",
    municipioBase: "Gramado",
    municipiosAtuacao: ["Gramado", "Canela", "Bento Gonçalves"],
    macroTipoTurismo: "Cultural, Histórico & City Tour",
    guiaMotorista: true,
    veiculo: "SUV executiva branca (em demonstração)",
    idiomas: ["Português", "Inglês", "Alemão"],
    numeroCadastur: "DEMO-RS-0001",
    validadeCertificado: ANO_DE_VALIDADE,
    perfilReivindicado: true,
    apresentacao:
      "Descendente de imigrantes alemães e italianos, mostro a Serra Gaúcha com a calma de quem é de casa: hortênsias, vinhos, lareira e muita história.",
    galeria: [
      { tipo: "foto", url: "/imagens/polo-serra-gaucha.jpg", legenda: "Ruas floridas de Gramado" },
      { tipo: "foto", url: "/imagens/rs-vinicolas.jpg", legenda: "Vale dos Vinhedos ao entardecer" },
    ],
    parceirosDeConfiancaIds: ["davicanions", "martaserra"],
  },
  {
    id: "davicanions",
    handle: "davicanions",
    nomeFantasia: "Davi dos Cânions",
    nomeProfissional: "Davi (nome completo em demonstração)",
    tipoCadastro: "PF - Guia Autônomo",
    tier: "2 - Ouro",
    poloId: "serra-gaucha",
    uf: "RS",
    municipioBase: "Cambará do Sul",
    municipiosAtuacao: ["Cambará do Sul", "Praia Grande"],
    macroTipoTurismo: "Ecoturismo, Trilhas & Aventura",
    guiaMotorista: true,
    veiculo: "Caminhonete 4x4 (em demonstração)",
    idiomas: ["Português", "Espanhol"],
    numeroCadastur: "DEMO-RS-0002",
    validadeCertificado: ANO_DE_VALIDADE,
    perfilReivindicado: true,
    apresentacao:
      "Condutor de trilhas nos cânions há 12 anos. Conheço os melhores horários para ver os cânions sem neblina.",
    galeria: [{ tipo: "foto", url: "/imagens/rs-canions.jpg", legenda: "Cânion Itaimbezinho" }],
    parceirosDeConfiancaIds: [],
  },
  {
    id: "martaserra",
    handle: "martaserra",
    nomeFantasia: "Marta da Serra",
    nomeProfissional: "Marta (nome completo em demonstração)",
    tipoCadastro: "PJ - MEI/Agência",
    tier: "2 - Ouro",
    poloId: "serra-gaucha",
    uf: "RS",
    municipioBase: "Bento Gonçalves",
    municipiosAtuacao: ["Bento Gonçalves", "Gramado", "Canela"],
    macroTipoTurismo: "Cultural, Histórico & City Tour",
    guiaMotorista: true,
    veiculo: "Van executiva (em demonstração)",
    idiomas: ["Português", "Italiano"],
    numeroCadastur: "DEMO-RS-0003",
    validadeCertificado: ANO_DE_VALIDADE,
    perfilReivindicado: true,
    apresentacao:
      "Especialista em gastronomia colonial e no trem Maria Fumaça. Você vai voltar para casa com a mala cheia de sabores.",
    galeria: [{ tipo: "foto", url: "/imagens/rs-trem.jpg", legenda: "Maria Fumaça entre os vinhedos" }],
    parceirosDeConfiancaIds: [],
  },

  /* ---------------- Minas Gerais / MG ---------------- */
  {
    id: "tiaotiradentes",
    handle: "tiaotiradentes",
    nomeFantasia: "Tião",
    nomeProfissional: "Tião (nome completo em demonstração)",
    tipoCadastro: "PF - Guia Autônomo",
    tier: "1 - Diamante",
    poloId: "minas-gerais",
    uf: "MG",
    municipioBase: "Tiradentes",
    municipiosAtuacao: ["Tiradentes", "Ouro Preto", "São João del-Rei"],
    macroTipoTurismo: "Cultural, Histórico & City Tour",
    guiaMotorista: true,
    veiculo: "Van executiva branca (em demonstração)",
    idiomas: ["Português", "Inglês"],
    numeroCadastur: "DEMO-MG-0001",
    validadeCertificado: ANO_DE_VALIDADE,
    perfilReivindicado: true,
    apresentacao:
      "Guia das cidades históricas mineiras. Cada igreja, cada ladeira e cada casarão têm uma história que eu adoro contar.",
    galeria: [
      { tipo: "foto", url: "/imagens/mg-ouro-preto.jpg", legenda: "Ladeiras e igrejas de Ouro Preto" },
      { tipo: "foto", url: "/imagens/polo-minas-gerais.jpg", legenda: "Igreja barroca de Tiradentes" },
    ],
    parceirosDeConfiancaIds: ["ritacapitolio", "betocanastra"],
  },
  {
    id: "ritacapitolio",
    handle: "ritacapitolio",
    nomeFantasia: "Rita de Capitólio",
    nomeProfissional: "Rita (nome completo em demonstração)",
    tipoCadastro: "PJ - MEI/Agência",
    tier: "2 - Ouro",
    poloId: "minas-gerais",
    uf: "MG",
    municipioBase: "Capitólio",
    municipiosAtuacao: ["Capitólio", "Serra da Canastra"],
    macroTipoTurismo: "Sol, Praia & Turismo Náutico",
    guiaMotorista: false,
    idiomas: ["Português", "Inglês"],
    numeroCadastur: "DEMO-MG-0002",
    validadeCertificado: ANO_DE_VALIDADE,
    perfilReivindicado: true,
    apresentacao:
      "Barqueira e guia dos cânions de Furnas. Conheço o melhor horário de luz para fotos e as paradas mais tranquilas.",
    galeria: [{ tipo: "foto", url: "/imagens/mg-capitolio.jpg", legenda: "Cânions de Capitólio de lancha" }],
    parceirosDeConfiancaIds: [],
  },
  {
    id: "betocanastra",
    handle: "betocanastra",
    nomeFantasia: "Beto da Canastra",
    nomeProfissional: "Beto (nome completo em demonstração)",
    tipoCadastro: "PF - Guia Autônomo",
    tier: "2 - Ouro",
    poloId: "minas-gerais",
    uf: "MG",
    municipioBase: "São Roque de Minas",
    municipiosAtuacao: ["São Roque de Minas", "Serra da Canastra"],
    macroTipoTurismo: "Ecoturismo, Trilhas & Aventura",
    guiaMotorista: true,
    veiculo: "Jipe 4x4 (em demonstração)",
    idiomas: ["Português"],
    numeroCadastur: "DEMO-MG-0003",
    validadeCertificado: ANO_DE_VALIDADE,
    perfilReivindicado: true,
    apresentacao:
      "Nascido na Canastra, conheço as cachoeiras, as trilhas e as queijarias que fazem o melhor queijo de Minas.",
    galeria: [{ tipo: "foto", url: "/imagens/mg-canastra.jpg", legenda: "Cachoeira da Serra da Canastra" }],
    parceirosDeConfiancaIds: [],
  },
];

export const PASSEIOS: Passeio[] = [
  /* ---------------- João Pessoa / PB ---------------- */
  {
    id: "jp-buggy-sul",
    guiaId: "zeno",
    poloId: "joao-pessoa",
    titulo: "Buggy Privativo Litoral Sul - Coqueirinho, Tambaba e Mirantes",
    resumo: "Falésias, praias escondidas e mirantes com parada para banho e almoço livre.",
    experienciaIds: ["buggy"],
    modalidade: "privativo",
    capacidade: 4,
    horarioSaida: "08:30",
    horarioRetorno: "16:30",
    tipoEmbarque: "hotel",
    paradas: ["Barra do Gramame", "Praia do Amor", "Praia de Coqueirinho", "Tambaba", "Mirante Dedo de Deus"],
    nivelEsforco: 80,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 480, media: 350, baixa: 300 },
    fotos: ["/imagens/jp-coqueirinho.jpg", "/imagens/veiculo-buggy-zeno.jpg"],
    regrasDaVespera: "Leve roupa seca, protetor solar e chinelo. Proibido cooler rígido no buggy.",
  },
  {
    id: "jp-praia-bela",
    guiaId: "zeno",
    poloId: "joao-pessoa",
    titulo: "Praia Bela, Barra de Gramame e Quadriciclo nos Mirantes",
    resumo: "Rio Mucatu, mirantes de quadriciclo e tarde calma em Barra de Gramame.",
    experienciaIds: ["buggy", "aventura"],
    modalidade: "privativo",
    capacidade: 4,
    horarioSaida: "08:00",
    horarioRetorno: "16:00",
    tipoEmbarque: "hotel",
    paradas: ["Praia Bela", "Mirantes de Quadriciclo", "Barra de Gramame"],
    nivelEsforco: 78,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 387, media: 300, baixa: 258 },
    fotos: ["/imagens/jp-coqueirinho.jpg", "/imagens/veiculo-buggy-zeno.jpg"],
    regrasDaVespera: "Leve roupa leve e protetor solar. Óculos escuros para o quadriciclo.",
  },
  {
    id: "jp-buggy-norte",
    guiaId: "zeno",
    poloId: "joao-pessoa",
    titulo: "Buggy Privativo Extremo Norte - Dunas e Praias de Cabedelo",
    resumo: "Dunas brancas, rio e mar em um passeio cheio de adrenalina.",
    experienciaIds: ["buggy"],
    modalidade: "privativo",
    capacidade: 4,
    horarioSaida: "08:00",
    horarioRetorno: "16:00",
    tipoEmbarque: "hotel",
    paradas: ["Praia de Camboinha", "Dunas de Cabedelo", "Barra de Mamanguape"],
    nivelEsforco: 78,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 520, media: 380, baixa: 330 },
    fotos: ["/imagens/jp-dunas-buggy.jpg", "/imagens/veiculo-buggy-zeno.jpg"],
    regrasDaVespera: "Leve óculos de sol e roupa leve. Proibido cooler rígido no buggy.",
  },
  {
    id: "jp-areia-vermelha",
    guiaId: "capitaoivo",
    poloId: "joao-pessoa",
    titulo: "Piscinas Naturais de Areia Vermelha - Saída de Cabedelo",
    resumo: "Banho de águas cristalinas em banco de areia que só aparece na maré baixa.",
    experienciaIds: ["piscinas"],
    modalidade: "compartilhado",
    capacidade: 20,
    horarioSaida: "Dinâmico conforme Maré Baixa (<= 0.3m)",
    horarioRetorno: "Cerca de 3 horas depois da saída",
    tipoEmbarque: "ponto-fixo",
    paradas: ["Banco de areia de Areia Vermelha", "Piscinas naturais"],
    nivelEsforco: 30,
    dependeMareBaixa: true,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 150, media: 120, baixa: 100 },
    fotos: ["/imagens/polo-joao-pessoa.jpg"],
    regrasDaVespera: "Leve roupa de banho, toalha e protetor solar. Máscara de mergulho é opcional.",
  },
  {
    id: "jp-catamara-seixas",
    guiaId: "capitaoivo",
    poloId: "joao-pessoa",
    titulo: "Catamarã Piscinas Naturais do Seixas",
    resumo: "Recifes do ponto mais oriental das Américas na maré baixa.",
    experienciaIds: ["piscinas", "nautico"],
    modalidade: "compartilhado",
    capacidade: 20,
    horarioSaida: "Dinâmico conforme Maré Baixa (<= 0.3m)",
    horarioRetorno: "Cerca de 3 horas depois da saída",
    tipoEmbarque: "hotel",
    paradas: ["Piscinas Naturais do Seixas", "Recifes de coral"],
    nivelEsforco: 28,
    dependeMareBaixa: true,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 129, media: 100, baixa: 86 },
    fotos: ["/imagens/polo-joao-pessoa.jpg"],
    regrasDaVespera: "Leve roupa de banho e protetor solar. Colete incluso.",
  },
  {
    id: "jp-catama-jacare",
    guiaId: "capitaoivo",
    poloId: "joao-pessoa",
    titulo: "Catamarã Pôr do Sol - Rio Paraíba e Praia do Jacaré",
    resumo: "Passeio tranquilo de catamarã com pôr do sol e música ao vivo.",
    experienciaIds: ["nautico", "por-do-sol"],
    modalidade: "compartilhado",
    capacidade: 30,
    horarioSaida: "16:00",
    horarioRetorno: "19:00",
    tipoEmbarque: "ponto-fixo",
    paradas: ["Rio Paraíba", "Ilha de Stuart", "Praia do Jacaré"],
    nivelEsforco: 20,
    dependeMareBaixa: false,
    ehPorDoSol: true,
    valoresLiquidos: { alta: 90, media: 70, baixa: 60 },
    fotos: ["/imagens/jp-jacare-por-do-sol.jpg"],
    regrasDaVespera: "Leve um casaquinho leve para o fim da tarde. Embarque 20 minutos antes.",
  },
  {
    id: "jp-city-tour",
    guiaId: "carlahistoria",
    poloId: "joao-pessoa",
    titulo: "City Tour Histórico - Centro Histórico e Farol do Cabo Branco",
    resumo: "A história da cidade em um passeio de van com ar-condicionado.",
    experienciaIds: ["cultural"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "09:00",
    horarioRetorno: "13:00",
    tipoEmbarque: "hotel",
    paradas: ["Centro Histórico", "Igreja de São Francisco", "Farol do Cabo Branco", "Ponta do Seixas"],
    nivelEsforco: 35,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 380, media: 290, baixa: 250 },
    fotos: ["/imagens/jp-city-tour.jpg"],
    regrasDaVespera: "Use calçado confortável. Ombros cobertos para entrar nas igrejas.",
  },
  {
    id: "jp-gastronomia",
    guiaId: "carlahistoria",
    poloId: "joao-pessoa",
    titulo: "Rota Gastronômica Paraibana - Sabores do Nordeste",
    resumo: "Tapioca, comida regional e doces típicos com quem conhece os melhores lugares.",
    experienciaIds: ["gastronomia"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "11:00",
    horarioRetorno: "15:00",
    tipoEmbarque: "hotel",
    paradas: ["Mercado de Artesanato", "Restaurante de comida regional", "Tapiocaria na orla"],
    nivelEsforco: 25,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 300, media: 240, baixa: 200 },
    fotos: ["/imagens/jp-city-tour.jpg"],
    regrasDaVespera: "Avise sobre alergias ou restrições alimentares.",
  },

  /* ---------------- Serra Gaúcha / RS ---------------- */
  {
    id: "rs-gramado-canela",
    guiaId: "helenagramado",
    poloId: "serra-gaucha",
    titulo: "Gramado e Canela Clássicos - Centro, Lago Negro e Catedral de Pedra",
    resumo: "Os cartões-postais da Serra em um dia tranquilo, com tempo para fotos e cafés.",
    experienciaIds: ["gramado-canela"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "09:00",
    horarioRetorno: "17:00",
    tipoEmbarque: "hotel",
    paradas: ["Centro de Gramado", "Lago Negro", "Catedral de Pedra", "Parque do Caracol"],
    nivelEsforco: 30,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 520, media: 400, baixa: 320 },
    fotos: ["/imagens/polo-serra-gaucha.jpg"],
    regrasDaVespera: "Leve casaco: o tempo na Serra muda rápido.",
  },
  {
    id: "rs-vinicolas",
    guiaId: "helenagramado",
    poloId: "serra-gaucha",
    titulo: "Vale dos Vinhedos - Vinícolas e Degustação",
    resumo: "Visita a vinícolas com degustação e almoço colonial.",
    experienciaIds: ["vinicolas"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "10:00",
    horarioRetorno: "17:00",
    tipoEmbarque: "hotel",
    paradas: ["Vinícola tradicional", "Vinícola boutique", "Almoço colonial"],
    nivelEsforco: 20,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 580, media: 450, baixa: 360 },
    fotos: ["/imagens/rs-vinicolas.jpg"],
    regrasDaVespera: "Documento com foto para a degustação. Não dirija depois da degustação.",
  },
  {
    id: "rs-canions",
    guiaId: "davicanions",
    poloId: "serra-gaucha",
    titulo: "Cânions Itaimbezinho e Fortaleza - Trilha Guiada",
    resumo: "Trilhas pelas bordas dos cânions mais famosos do Sul do Brasil.",
    experienciaIds: ["canions"],
    modalidade: "privativo",
    capacidade: 4,
    horarioSaida: "07:30",
    horarioRetorno: "17:00",
    tipoEmbarque: "hotel",
    paradas: ["Cânion Itaimbezinho", "Cânion Fortaleza", "Mirante da Pedra do Segredo"],
    nivelEsforco: 85,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 650, media: 500, baixa: 420 },
    fotos: ["/imagens/rs-canions.jpg"],
    regrasDaVespera: "Calçado de trilha, casaco corta-vento e água. Leve lanche leve.",
  },
  {
    id: "rs-trem",
    guiaId: "martaserra",
    poloId: "serra-gaucha",
    titulo: "Passeio de Maria Fumaça - Bento Gonçalves e Carlos Barbosa",
    resumo: "Viagem de trem a vapor entre vinhedos, com música e degustação.",
    experienciaIds: ["trem"],
    modalidade: "compartilhado",
    capacidade: 40,
    horarioSaida: "09:30",
    horarioRetorno: "15:00",
    tipoEmbarque: "ponto-fixo",
    paradas: ["Estação de Bento Gonçalves", "Vinhedos", "Carlos Barbosa"],
    nivelEsforco: 15,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 180, media: 150, baixa: 120 },
    fotos: ["/imagens/rs-trem.jpg"],
    regrasDaVespera: "Chegue 30 minutos antes na estação.",
  },
  {
    id: "rs-chocolate",
    guiaId: "martaserra",
    poloId: "serra-gaucha",
    titulo: "Chocolate e Cultura Colonial - Rota de Sabores",
    resumo: "Fábricas artesanais de chocolate, cafés coloniais e história da imigração.",
    experienciaIds: ["chocolate"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "14:00",
    horarioRetorno: "18:00",
    tipoEmbarque: "hotel",
    paradas: ["Fábrica artesanal de chocolate", "Casa de cultura colonial", "Café colonial"],
    nivelEsforco: 15,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 380, media: 300, baixa: 240 },
    fotos: ["/imagens/polo-serra-gaucha.jpg"],
    regrasDaVespera: "Avise sobre alergias alimentares.",
  },
  {
    id: "rs-fondue",
    guiaId: "martaserra",
    poloId: "serra-gaucha",
    titulo: "Fondue e Gastronomia Serrana - Noite na Serra",
    resumo: "Jantar de fondue em restaurante tradicional com transporte de ida e volta.",
    experienciaIds: ["gastronomia"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "18:30",
    horarioRetorno: "22:30",
    tipoEmbarque: "hotel",
    paradas: ["Restaurante tradicional de fondue", "Passeio noturno pelo centro"],
    nivelEsforco: 10,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 340, media: 280, baixa: 230 },
    fotos: ["/imagens/rs-vinicolas.jpg"],
    regrasDaVespera: "Avise sobre restrições alimentares.",
  },

  /* ---------------- Minas Gerais / MG ---------------- */
  {
    id: "mg-ouro-preto",
    guiaId: "tiaotiradentes",
    poloId: "minas-gerais",
    titulo: "Ouro Preto Barroca - Igrejas, Minas e Ladeiras",
    resumo: "O barroco mineiro de perto, com histórias do ciclo do ouro.",
    experienciaIds: ["barroco"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "09:00",
    horarioRetorno: "16:00",
    tipoEmbarque: "hotel",
    paradas: ["Igreja de São Francisco de Assis", "Praça Tiradentes", "Mina do Chico Rei"],
    nivelEsforco: 55,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 450, media: 360, baixa: 300 },
    fotos: ["/imagens/mg-ouro-preto.jpg"],
    regrasDaVespera: "Calçado confortável: as ladeiras são de pedra e muito inclinadas.",
  },
  {
    id: "mg-tiradentes",
    guiaId: "tiaotiradentes",
    poloId: "minas-gerais",
    titulo: "Tiradentes Histórica - Centro, Chafariz e Igreja Matriz",
    resumo: "Passeio tranquilo a pé pelo centro histórico, com café mineiro.",
    experienciaIds: ["cidades-historicas"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "09:30",
    horarioRetorno: "13:30",
    tipoEmbarque: "hotel",
    paradas: ["Igreja Matriz de Santo Antônio", "Chafariz de São José", "Rua Direita"],
    nivelEsforco: 30,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 380, media: 300, baixa: 250 },
    fotos: ["/imagens/polo-minas-gerais.jpg"],
    regrasDaVespera: "Leve roupa leve e casaquinho para o fim do dia.",
  },
  {
    id: "mg-capitolio",
    guiaId: "ritacapitolio",
    poloId: "minas-gerais",
    titulo: "Capitólio - Cânions de Furnas de Lancha",
    resumo: "Lancha entre paredões de pedra, cachoeiras e paradas para banho.",
    experienciaIds: ["cachoeiras"],
    modalidade: "compartilhado",
    capacidade: 12,
    horarioSaida: "10:00",
    horarioRetorno: "14:00",
    tipoEmbarque: "ponto-fixo",
    paradas: ["Cânions de Furnas", "Cachoeira do Cânion", "Parada para banho"],
    nivelEsforco: 40,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 190, media: 150, baixa: 120 },
    fotos: ["/imagens/mg-capitolio.jpg"],
    regrasDaVespera: "Leve roupa de banho, protetor solar e roupa seca.",
  },
  {
    id: "mg-canastra",
    guiaId: "betocanastra",
    poloId: "minas-gerais",
    titulo: "Serra da Canastra - Cachoeira Casca d'Anta e Trilha",
    resumo: "Dia de trilha e cachoeiras no parque nacional, de jipe 4x4.",
    experienciaIds: ["serras"],
    modalidade: "privativo",
    capacidade: 4,
    horarioSaida: "08:00",
    horarioRetorno: "17:00",
    tipoEmbarque: "hotel",
    paradas: ["Cachoeira Casca d'Anta", "Mirante do Chapadão", "Trilha do Cerrado"],
    nivelEsforco: 85,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 600, media: 480, baixa: 400 },
    fotos: ["/imagens/mg-canastra.jpg"],
    regrasDaVespera: "Calçado de trilha, água e protetor solar. Leve lanche leve.",
  },
  {
    id: "mg-trem",
    guiaId: "tiaotiradentes",
    poloId: "minas-gerais",
    titulo: "Maria Fumaça - Tiradentes e São João del-Rei",
    resumo: "Trem a vapor entre duas cidades históricas.",
    experienciaIds: ["trem"],
    modalidade: "compartilhado",
    capacidade: 40,
    horarioSaida: "10:00",
    horarioRetorno: "14:00",
    tipoEmbarque: "ponto-fixo",
    paradas: ["Estação de Tiradentes", "Estação de São João del-Rei"],
    nivelEsforco: 15,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 140, media: 110, baixa: 90 },
    fotos: ["/imagens/polo-minas-gerais.jpg"],
    regrasDaVespera: "Chegue 30 minutos antes na estação.",
  },
  {
    id: "mg-queijos",
    guiaId: "ritacapitolio",
    poloId: "minas-gerais",
    titulo: "Queijos e Comida Mineira - Rota da Canastra",
    resumo: "Visita a queijarias artesanais e almoço de fogão a lenha.",
    experienciaIds: ["gastronomia"],
    modalidade: "privativo",
    capacidade: 6,
    horarioSaida: "10:00",
    horarioRetorno: "15:00",
    tipoEmbarque: "hotel",
    paradas: ["Queijaria artesanal", "Almoço de fogão a lenha"],
    nivelEsforco: 20,
    dependeMareBaixa: false,
    ehPorDoSol: false,
    valoresLiquidos: { alta: 320, media: 260, baixa: 210 },
    fotos: ["/imagens/mg-canastra.jpg"],
    regrasDaVespera: "Avise sobre restrições alimentares.",
  },
];

/* ---------------- Funções de consulta ---------------- */

export function buscarGuiaPorHandle(handle: string): Guia | null {
  const alvo = handle.toLowerCase().replace(/^@/, "");
  return GUIAS.find((guia) => guia.handle === alvo) ?? null;
}

export function buscarGuiaPorId(id: string): Guia | null {
  return GUIAS.find((guia) => guia.id === id) ?? null;
}

export function listarPasseiosDoGuia(guiaId: string): Passeio[] {
  return PASSEIOS.filter((passeio) => passeio.guiaId === guiaId);
}

export function listarPasseiosDoPolo(poloId: string): Passeio[] {
  const lista = PASSEIOS.filter((passeio) => passeio.poloId === poloId);
  if (poloId === "joao-pessoa") return enriquecerPasseiosJoaoPessoaComSeed(lista);
  return lista;
}

export function buscarPasseioPorId(id: string): Passeio | null {
  return PASSEIOS.find((passeio) => passeio.id === id) ?? null;
}

/** Converte "DD/MM/AAAA" em data. */
function converterValidade(texto: string): Date {
  const [dia, mes, ano] = texto.split("/").map(Number);
  return new Date(ano, mes - 1, dia);
}

/**
 * TRAVA LEGAL (Lei 8.623/93): se o certificado Cadastur estiver vencido na data do passeio,
 * a agenda do guia fica pausada automaticamente.
 */
export function certificadoVigenteNaData(guia: Guia, data: Date): boolean {
  const validade = converterValidade(guia.validadeCertificado);
  return data.getTime() <= validade.getTime();
}

/** Nome do selo do guia conforme o tier. */
export function rotuloDoTier(tier: Guia["tier"]): string {
  return tier.replace(/^\d - /, "");
}
