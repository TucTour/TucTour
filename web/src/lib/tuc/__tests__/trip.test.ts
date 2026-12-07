import { describe, expect, it } from "vitest";
import { byId, allDestinations } from "@/lib/tuc/catalog";
import { mercadoLivreUrl, productsFor, routeUrl, transportEstimate } from "../trip";

const bonito = byId("bonito")!;

describe("mercadoLivreUrl", () => {
  it("opens the product search without affiliate parameters when no id is set", () => {
    expect(mercadoLivreUrl("Protetor solar FPS 50", { tool: "", word: "" })).toBe("https://lista.mercadolivre.com.br/protetor-solar-fps-50");
  });

  it("adds the affiliate parameters only when both ids are set", () => {
    expect(mercadoLivreUrl("tênis de trilha", { tool: "123", word: "ab" })).toBe("https://lista.mercadolivre.com.br/tenis-de-trilha?matt_tool=123&matt_word=ab");
    expect(mercadoLivreUrl("tênis", { tool: "123", word: "" })).not.toContain("matt_");
  });
});

describe("routeUrl", () => {
  it("carries the origin and the destination", () => {
    expect(decodeURIComponent(routeUrl(bonito, "sao", "aviao"))).toContain("Voos de São Paulo para Bonito");
    expect(decodeURIComponent(routeUrl(bonito, "rio", "onibus"))).toContain("de Rio de Janeiro para Bonito");
    expect(routeUrl(bonito, "sao", "carro")).toContain(`destination=${bonito.lat},${bonito.lng}`);
  });
});

describe("transportEstimate", () => {
  it("splits the car among the people and keeps the others per person", () => {
    expect(transportEstimate(bonito, "sao", "carro", 4)).toBeLessThan(transportEstimate(bonito, "sao", "carro", 1));
    expect(transportEstimate(bonito, "sao", "onibus", 1)).toBe(transportEstimate(bonito, "sao", "onibus", 4));
  });
});

describe("productsFor", () => {
  it("gives every destination and month some products, without repeats", () => {
    for (const d of allDestinations())
      for (let m = 0; m < 12; m++) {
        const terms = productsFor(d, m).map((p) => p.term);
        expect(terms.length).toBeGreaterThan(0);
        expect(new Set(terms).size).toBe(terms.length);
      }
  });

  it("follows the climate", () => {
    expect(productsFor(byId("urubici")!, 6).map((p) => p.term)).toContain("casaco térmico");
  });
});
