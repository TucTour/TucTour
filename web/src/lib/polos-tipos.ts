export type ExperienciaDoPolo = {
  id: string;
  emoji: string;
  rotulo: string;
};

export type Polo = {
  id: string;
  nome: string;
  uf: string;
  titulo: string;
  descricao: string;
  cidades: string[];
  totalDeGuias: number;
  imagem: string;
  textoDaImagem: string;
  fase: string;
  inicioDaOperacao: string;
  textoInicioDaOperacao: string;
  destaques: string[];
  experiencias: ExperienciaDoPolo[];
  destaqueNaCapa?: boolean;
  slugPlanejadorInteligente?: string;
};