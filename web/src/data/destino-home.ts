import type { BiomaId } from "@/lib/biomas";

/* Conteúdo da tela de destino (porta fiel do design). Foto vazia = placeholder listrado. */

export type PasseioDoDestino = {
  titulo: string;
  meta: string;
  preco: string;
  foto?: string;
  /** Descrição da foto que falta (aparece no placeholder). */
  fotoPendente?: string;
};

export type DestinoDoBioma = {
  destino: string;
  curto: string;
  em: string;
  uf: string;
  regiao: string;
  busca: string;
  epoca: string;
  frase: string;
  foto?: string;
  alt: string;
  /** Página do Viajômetro desse destino, quando ela existe no site. */
  href: string;
  passeios: PasseioDoDestino[];
};

export const DESTINOS: Record<BiomaId, DestinoDoBioma> = {
  neutro: {
    destino: "Brasil de ponta a ponta", curto: "todo o Brasil", em: "pelo Brasil", uf: "BR",
    regiao: "Destinos atendidos", busca: "", epoca: "o ano todo",
    frase: "Guias credenciados, preço claro e a melhor data para cada lugar.",
    foto: "/imagens/hero-praia.jpg", alt: "Praia do litoral nordestino", href: "/guias#destinos",
    passeios: [
      { titulo: "Casca d’Anta e chapadão", meta: "Dia inteiro · Serra da Canastra", preco: "R$ 260", foto: "/imagens/mg-canastra.jpg" },
      { titulo: "Piscinas de Coqueirinho", meta: "Meio dia · Conde, PB", preco: "R$ 140", foto: "/imagens/jp-coqueirinho.jpg" },
      { titulo: "Cânions do Itaimbezinho", meta: "Dia inteiro · Cambará do Sul", preco: "R$ 310", foto: "/imagens/rs-canions.jpg" },
    ],
  },
  amazonia: {
    destino: "Manaus e Anavilhanas", curto: "Manaus", em: "em Manaus", uf: "AM",
    regiao: "Rio Negro · Amazonas", busca: "Manaus, AM", epoca: "jun – nov",
    frase: "Igapós, encontro das águas e noites na floresta com guias ribeirinhos.",
    alt: "foto: arquipélago de Anavilhanas", href: "/guias#destinos",
    passeios: [
      { titulo: "Encontro das Águas de barco", meta: "Meio dia · Saída do porto", preco: "R$ 220", fotoPendente: "encontro das águas" },
      { titulo: "Canoa pelos igapós", meta: "Dia inteiro · Novo Airão", preco: "R$ 340", fotoPendente: "igapó com canoa" },
      { titulo: "Visita a comunidade ribeirinha", meta: "Dia inteiro · Rio Negro", preco: "R$ 290", fotoPendente: "comunidade ribeirinha" },
    ],
  },
  cerrado: {
    destino: "Serra da Canastra", curto: "a Serra da Canastra", em: "na Serra da Canastra", uf: "MG",
    regiao: "Chapadas · Minas Gerais", busca: "Serra da Canastra, MG", epoca: "abr – set",
    frase: "Chapadão aberto, nascente do São Francisco e cachoeiras de água fria.",
    foto: "/imagens/mg-canastra.jpg", alt: "Chapadão da Serra da Canastra",
    href: "/viajometro/ouro-preto-tiradentes-capitolio-mg",
    passeios: [
      { titulo: "Casca d’Anta pela parte alta", meta: "Dia inteiro · 4x4", preco: "R$ 260", foto: "/imagens/mg-canastra.jpg" },
      { titulo: "Cânions de Capitólio", meta: "Dia inteiro · Lancha", preco: "R$ 230", foto: "/imagens/mg-capitolio.jpg" },
      { titulo: "Nascente do São Francisco", meta: "Meio dia · Trilha leve", preco: "R$ 180", fotoPendente: "nascente do rio" },
    ],
  },
  mata: {
    destino: "João Pessoa e Conde", curto: "João Pessoa", em: "em João Pessoa", uf: "PB",
    regiao: "Litoral · Paraíba", busca: "João Pessoa, PB", epoca: "set – mar",
    frase: "Falésias com mata, piscinas naturais e o pôr do sol no rio Paraíba.",
    foto: "/imagens/jp-coqueirinho.jpg", alt: "Praia de Coqueirinho com falésias", href: "/viajometro/joao-pessoa-pb",
    passeios: [
      { titulo: "Pôr do sol no Jacaré", meta: "Fim de tarde · Cabedelo", preco: "R$ 120", foto: "/imagens/jp-jacare-por-do-sol.jpg" },
      { titulo: "Buggy pelas dunas e falésias", meta: "Meio dia · Conde", preco: "R$ 280", foto: "/imagens/jp-dunas-buggy.jpg" },
      { titulo: "Piscinas de Coqueirinho", meta: "Meio dia · Maré baixa", preco: "R$ 140", foto: "/imagens/jp-coqueirinho.jpg" },
    ],
  },
  caatinga: {
    destino: "Cariri e Lajedo de Pai Mateus", curto: "o Cariri", em: "no Cariri", uf: "PB",
    regiao: "Sertão · Paraíba", busca: "Cabaceiras, PB", epoca: "mai – ago",
    frase: "Lajedos, céu limpo e a cultura do sertão contada por quem é de lá.",
    alt: "foto: lajedo ao entardecer", href: "/guias#destinos",
    passeios: [
      { titulo: "Lajedo de Pai Mateus", meta: "Meio dia · Trilha leve", preco: "R$ 150", fotoPendente: "lajedo de pedra" },
      { titulo: "Rota do couro e do bode", meta: "Dia inteiro · Cabaceiras", preco: "R$ 190", fotoPendente: "artesanato em couro" },
      { titulo: "Céu estrelado no sertão", meta: "Noite · Observação", preco: "R$ 110", fotoPendente: "céu noturno" },
    ],
  },
  pantanal: {
    destino: "Transpantaneira", curto: "o Pantanal", em: "no Pantanal", uf: "MT",
    regiao: "Planície alagada · Mato Grosso", busca: "Poconé, MT", epoca: "jul – out",
    frase: "Pontes de madeira, revoadas ao amanhecer e safári fotográfico.",
    alt: "foto: espelho d’água com aguapés", href: "/viajometro/bonito-ms",
    passeios: [
      { titulo: "Safári ao amanhecer", meta: "Meio dia · Veículo aberto", preco: "R$ 320", fotoPendente: "safári fotográfico" },
      { titulo: "Focagem noturna", meta: "Noite · Barco", preco: "R$ 260", fotoPendente: "barco à noite" },
      { titulo: "Cavalgada no alagado", meta: "Meio dia · Fazenda", preco: "R$ 240", fotoPendente: "cavalgada" },
    ],
  },
  pampa: {
    destino: "Campanha Gaúcha", curto: "a Campanha", em: "na Campanha", uf: "RS",
    regiao: "Coxilhas · Rio Grande do Sul", busca: "Santana do Livramento, RS", epoca: "out – abr",
    frase: "Vinícolas de fronteira, estâncias e horizonte sem fim.",
    foto: "/imagens/rs-vinicolas.jpg", alt: "Parreirais em coxilha", href: "/viajometro/gramado-canela-rs",
    passeios: [
      { titulo: "Vinícolas de fronteira", meta: "Dia inteiro · Degustação", preco: "R$ 290", foto: "/imagens/rs-vinicolas.jpg" },
      { titulo: "Um dia na estância", meta: "Dia inteiro · Lida campeira", preco: "R$ 230", fotoPendente: "estância" },
      { titulo: "Pôr do sol nas coxilhas", meta: "Fim de tarde · Mirante", preco: "R$ 90", fotoPendente: "coxilhas ao pôr do sol" },
    ],
  },
};
