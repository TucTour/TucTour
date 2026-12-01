/*
  Leitura segura do localStorage: o texto salvo pode estar corrompido, ser de uma versão antiga
  ou ter sido editado à mão. Cada leitor passa um validador; valor inválido vira null (descartado).
  As chaves levam versão (`:v1`); mudou o formato, suba a versão e o valor antigo é ignorado.
*/

export function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

export function lerJson<T>(texto: string, valida: (valor: unknown) => valor is T): T | null {
  if (!texto) return null;
  try {
    const lido: unknown = JSON.parse(texto);
    return valida(lido) ? lido : null;
  } catch {
    return null;
  }
}

const textoOuAusente = (v: unknown) => v === undefined || typeof v === "string";

export function ehCofre(v: unknown): v is import("@/lib/cofre-nano").Cofre {
  return (
    ehObjeto(v) &&
    ["nomeCriador", "cupom", "slugDaVitrine", "criadoEmIso", "hojeIso"].every((k) => typeof v[k] === "string") &&
    ["seguidores", "vendasIndicadas", "maiorPacoteProprioEmDias"].every((k) => typeof v[k] === "number") &&
    Array.isArray(v.lancamentos)
  );
}

export function ehEdicoesDoGuia(v: unknown): v is import("@/lib/edicoes-do-guia").EdicoesDoGuia {
  return (
    ehObjeto(v) &&
    ["nomeFantasia", "apresentacao", "veiculo", "fotoPerfil"].every((k) => textoOuAusente(v[k])) &&
    ["passeios", "midias", "vagasVendidasNaAreia"].every((k) => v[k] === undefined || ehObjeto(v[k])) &&
    ["midiasExtras", "passeiosCriados", "diasBloqueados", "fotosCapa"].every(
      (k) => v[k] === undefined || Array.isArray(v[k]),
    ) &&
    (v.aceitaNanoViajantes === undefined || typeof v.aceitaNanoViajantes === "boolean")
  );
}

export function ehReserva(v: unknown): v is import("@/lib/fechamento").Reserva {
  return (
    ehObjeto(v) &&
    ["codigoVoucher", "criadaEmIso", "poloId", "nomeTurista"].every((k) => typeof v[k] === "string") &&
    ["pessoas", "valorLiquidoTotalGuias", "valorTaxaTotalPaga"].every((k) => typeof v[k] === "number") &&
    (v.anfitriaoId === null || typeof v.anfitriaoId === "string") &&
    Array.isArray(v.itens)
  );
}
