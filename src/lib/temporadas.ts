/*
  TEMPORADAS (ALTA, MÉDIA E BAIXA) POR DESTINO
  O guia cadastra 3 valores líquidos (SPEC.md, Tabela 2). O sistema escolhe
  sozinho qual deles vale, olhando a data do passeio e o destino.

  Calendário de referência (baseado no cronograma do SPEC.md, Seção 3.4):
  - Nordeste (PB): o mês mais ocioso é maio (chuvas) -> Baixa em abril, maio e junho.
  - Serra Gaúcha e Minas Gerais: os meses mais ociosos são fevereiro e março.
*/

export type Temporada = "alta" | "media" | "baixa";

export const NOMES_DAS_TEMPORADAS: Record<Temporada, string> = {
  alta: "Alta temporada",
  media: "Média temporada",
  baixa: "Baixa temporada",
};

export const ORDEM_DAS_TEMPORADAS: Temporada[] = ["alta", "media", "baixa"];

/** Meses de cada temporada (1 = janeiro ... 12 = dezembro), por sigla do estado. */
const MESES_POR_ESTADO: Record<string, Record<Temporada, number[]>> = {
  PB: {
    alta: [12, 1, 2, 7],
    media: [3, 8, 9, 10, 11],
    baixa: [4, 5, 6],
  },
  RS: {
    alta: [12, 1, 7],
    media: [4, 5, 6, 8, 9, 10],
    baixa: [2, 3, 11],
  },
  MG: {
    alta: [12, 1, 7],
    media: [4, 5, 6, 8, 9, 10],
    baixa: [2, 3, 11],
  },
};

/** Descobre a temporada de uma data para um estado (padrão: média). */
export function descobrirTemporada(data: Date, uf: string): Temporada {
  const mes = data.getMonth() + 1;
  const meses = MESES_POR_ESTADO[uf];
  if (!meses) return "media";
  for (const temporada of ORDEM_DAS_TEMPORADAS) {
    if (meses[temporada].includes(mes)) return temporada;
  }
  return "media";
}

/** Texto curto dos meses de uma temporada (ex.: "dez, jan, fev e jul"). */
export function descreverMesesDaTemporada(uf: string, temporada: Temporada): string {
  const meses = MESES_POR_ESTADO[uf]?.[temporada] ?? [];
  const nomes = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const ordenados = [...meses].sort((a, b) => a - b).map((mes) => nomes[mes - 1]);
  if (ordenados.length <= 1) return ordenados.join("");
  return `${ordenados.slice(0, -1).join(", ")} e ${ordenados[ordenados.length - 1]}`;
}
