/*
  Tipos de turismo para a vitrine da home (linguagem do turista, não macro do Cadastur).
  Alinhado à Onda 1 de 18 polos (SPEC §3.4 e §3.4.1).
  Mapeamento para macrotipos: src/lib/experiencias-turista.ts
*/

import type { ExperienciaTuristaId } from "@/lib/experiencias-turista";

export type TipoTurismoVitrine = {
  id: ExperienciaTuristaId;
  titulo: string;
  descricao: string;
  imagem: string;
  textoImagem: string;
  cidadesReferencia: string[];
  /** Polo que o planejador abre ao tocar em “Montar roteiro nesse estilo”. */
  poloSugeridoId: string;
};

export const TIPOS_TURISMO_VITRINE: TipoTurismoVitrine[] = [
  {
    id: "litoraneo",
    titulo: "Litorâneo e praias",
    descricao:
      "Mar, falésias, piscinas naturais e coqueirais — com tábua de marés quando o passeio depende dela.",
    imagem: "/imagens/jp-coqueirinho.jpg",
    textoImagem: "Praia de Coqueirinho com mar azul e falésias",
    cidadesReferencia: ["João Pessoa", "Porto de Galinhas", "Maceió", "Maragogi", "Natal"],
    poloSugeridoId: "joao-pessoa",
  },
  {
    id: "nautico",
    titulo: "Turismo náutico",
    descricao: "Catamarã, jangada e escuna — vagas controladas e horário ajustado à maré.",
    imagem: "/imagens/jp-jacare-por-do-sol.jpg",
    textoImagem: "Rio e pôr do sol na região de Cabedelo",
    cidadesReferencia: ["Cabedelo", "Búzios", "Maragogi", "Maceió"],
    poloSugeridoId: "maragogi-japaratinga",
  },
  {
    id: "mergulho-snorkel",
    titulo: "Mergulho e snorkeling",
    descricao: "Água cristalina, grutas e recifes — o roteiro respeita vento, maré e nível do grupo.",
    imagem: "/imagens/jp-coqueirinho.jpg",
    textoImagem: "Mar transparente e costa para mergulho",
    cidadesReferencia: ["Arraial do Cabo", "Maragogi", "Fernando de Noronha"],
    poloSugeridoId: "arraial-do-cabo",
  },
  {
    id: "ilhas-costa-verde",
    titulo: "Ilhas, baías e Costa Verde",
    descricao: "Colonial à beira-mar e passeio de barco entre ilhas — Paraty, Angra e Ilha Grande.",
    imagem: "/imagens/jp-jacare-por-do-sol.jpg",
    textoImagem: "Baía com barcos e montanhas",
    cidadesReferencia: ["Paraty", "Angra dos Reis", "Ilha Grande"],
    poloSugeridoId: "paraty-angra",
  },
  {
    id: "ecologico",
    titulo: "Ecoturismo e natureza",
    descricao: "Cânions, lagoas e trilhas leves — guias que explicam terreno, clima e ritmo do dia.",
    imagem: "/imagens/mg-capitolio.jpg",
    textoImagem: "Cânions e lago de Capitólio",
    cidadesReferencia: ["Capitólio", "Jericoacoara", "Serra Gaúcha (cânions)"],
    poloSugeridoId: "capitolio",
  },
  {
    id: "cataratas-parques",
    titulo: "Cataratas e parques",
    descricao: "Quedas d’água, trilhas e parques nacionais — dias intensos com descanso no meio.",
    imagem: "/imagens/mg-canastra.jpg",
    textoImagem: "Natureza e cachoeiras",
    cidadesReferencia: ["Foz do Iguaçu", "Chapada dos Veadeiros"],
    poloSugeridoId: "foz-do-iguacu",
  },
  {
    id: "gastronomico",
    titulo: "Gastronômico",
    descricao: "Fondue, comida colonial e roteiros à mesa — para casais e grupos que viajam pelo paladar.",
    imagem: "/imagens/rs-vinicolas.jpg",
    textoImagem: "Vinícolas e gastronomia na Serra Gaúcha",
    cidadesReferencia: ["Gramado", "Tiradentes", "Salvador"],
    poloSugeridoId: "gramado-canela",
  },
  {
    id: "historico",
    titulo: "Histórico e colonial",
    descricao: "Centros de pedra, igrejas e museus a céu aberto com guias credenciados.",
    imagem: "/imagens/mg-ouro-preto.jpg",
    textoImagem: "Rua de pedras e igrejas em Ouro Preto",
    cidadesReferencia: ["Ouro Preto", "Tiradentes", "Paraty", "Olinda"],
    poloSugeridoId: "rota-do-ouro",
  },
  {
    id: "patrimonio-vivo",
    titulo: "Patrimônio vivo",
    descricao: "Cultura popular, música e centro histórico litorâneo — Salvador, Recife e Olinda.",
    imagem: "/imagens/jp-city-tour.jpg",
    textoImagem: "Centro histórico colorido",
    cidadesReferencia: ["Salvador", "Recife", "Olinda"],
    poloSugeridoId: "salvador-litoral",
  },
  {
    id: "religioso",
    titulo: "Religioso e romarias",
    descricao: "Santuários, procissões e arte sacra — rotas com respeito e horários combinados.",
    imagem: "/imagens/polo-minas-gerais.jpg",
    textoImagem: "Igreja barroca em cidade histórica",
    cidadesReferencia: ["Congonhas", "São João del-Rei", "Aparecida"],
    poloSugeridoId: "rota-do-ouro",
  },
  {
    id: "aventura",
    titulo: "Aventura motorizada",
    descricao: "Buggy, 4x4 e dunas — adrenalina com capota, capacete e roteiro fechado por veículo.",
    imagem: "/imagens/jp-dunas-buggy.jpg",
    textoImagem: "Buggy nas dunas com mar ao fundo",
    cidadesReferencia: ["João Pessoa", "Natal", "Fortaleza", "Jericoacoara"],
    poloSugeridoId: "natal-pipa",
  },
  {
    id: "serra",
    titulo: "Serra e clima frio",
    descricao: "Montanhas, hortênsias e vinhos — contraste perfeito depois de dias de praia.",
    imagem: "/imagens/polo-serra-gaucha.jpg",
    textoImagem: "Gramado com hortênsias e clima de serra",
    cidadesReferencia: ["Gramado", "Canela", "Campos do Jordão"],
    poloSugeridoId: "gramado-canela",
  },
];