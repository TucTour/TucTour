import { describe, expect, it } from "vitest";

import { ehCofre, ehEdicoesDoGuia, ehObjeto, ehReserva, lerJson } from "./armazenamento";

const cofreOk = {
  nomeCriador: "A", cupom: "X", slugDaVitrine: "a", criadoEmIso: "2026-01-01", hojeIso: "2026-01-01",
  seguidores: 3000, vendasIndicadas: 0, maiorPacoteProprioEmDias: 0, lancamentos: [],
};
const reservaOk = {
  codigoVoucher: "V1", criadaEmIso: "2026-01-01", poloId: "jp", nomeTurista: "B",
  pessoas: 2, valorLiquidoTotalGuias: 100, valorTaxaTotalPaga: 10, anfitriaoId: null, itens: [],
};

describe("lerJson", () => {
  it("discards empty, corrupted and wrong-shaped text", () => {
    expect(lerJson("", ehObjeto)).toBeNull();
    expect(lerJson("{oops", ehObjeto)).toBeNull();
    expect(lerJson("[1]", ehObjeto)).toBeNull();
    expect(lerJson('{"a":1}', ehObjeto)).toEqual({ a: 1 });
  });
});

describe("validators", () => {
  it("cofre", () => {
    expect(ehCofre(cofreOk)).toBe(true);
    expect(ehCofre({ ...cofreOk, seguidores: "3000" })).toBe(false);
    expect(ehCofre({ ...cofreOk, lancamentos: null })).toBe(false);
  });
  it("edicoes do guia", () => {
    expect(ehEdicoesDoGuia({})).toBe(true);
    expect(ehEdicoesDoGuia({ nomeFantasia: "X", diasBloqueados: [] })).toBe(true);
    expect(ehEdicoesDoGuia({ nomeFantasia: 1 })).toBe(false);
    expect(ehEdicoesDoGuia({ passeios: [] })).toBe(false);
    expect(ehEdicoesDoGuia("x")).toBe(false);
  });
  it("reserva", () => {
    expect(ehReserva(reservaOk)).toBe(true);
    expect(ehReserva({ ...reservaOk, pessoas: "2" })).toBe(false);
    expect(ehReserva({ ...reservaOk, itens: undefined })).toBe(false);
  });
});
