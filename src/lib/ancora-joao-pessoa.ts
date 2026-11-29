import dadosImagens from "@/data/ancora-joao-pessoa-imagens.json";
import dadosTermos from "@/data/ancora-joao-pessoa-termos.json";

export const SLUG_ANCORA_JOAO_PESSOA = dadosTermos.slugAncora;

export type ImagemAncoraJp = (typeof dadosImagens.imagens)[number];
export type ClusterTermosJp = (typeof dadosTermos.clusters)[number];

export function ehPaginaAncoraJoaoPessoa(slug: string): boolean {
  return slug === SLUG_ANCORA_JOAO_PESSOA;
}

export const ANCORA_JP_TERMOS = dadosTermos;
export const ANCORA_JP_IMAGENS = dadosImagens;

export function todosTermosSecundariosJp(): string[] {
  return dadosTermos.clusters.flatMap((c) => c.termos);
}