import { listarPasseiosDoPolo } from "@/lib/guias-demo";

export const LIMITE_PASSEIOS_ROTEIRO = 5;

const ORDEM_PASSEIOS_JP = [
  "jp-buggy-sul",
  "jp-buggy-norte",
  "jp-praia-bela",
  "jp-areia-vermelha",
  "jp-catamara-seixas",
  "jp-catama-jacare",
  "jp-city-tour",
  "jp-gastronomia",
];

export function ordenarIdsPasseios(ids: string[]): string[] {
  const indice = (id: string) => {
    const pos = ORDEM_PASSEIOS_JP.indexOf(id);
    return pos === -1 ? 999 : pos;
  };
  return [...ids].sort((a, b) => indice(a) - indice(b));
}

/** Mantém a ordem em que o turista marcou (compositor / URL), sem reordenar o catálogo. */
export function filtrarIdsPasseiosDoPolo(poloId: string, ids: string[]): string[] {
  const validos = new Set(listarPasseiosDoPolo(poloId).map((passeio) => passeio.id));
  return ids.filter((id) => validos.has(id)).slice(0, LIMITE_PASSEIOS_ROTEIRO);
}

export function validarPasseiosNoPolo(poloId: string, ids: string[]): string[] {
  return ordenarIdsPasseios(filtrarIdsPasseiosDoPolo(poloId, ids));
}