import { describe, expect, it } from "vitest";
import { byId } from "@/lib/tuc/catalog";
import { routeUrl } from "../trip";

const bonito = byId("bonito")!;

describe("routeUrl", () => {
  it("carries the origin and the destination", () => {
    expect(decodeURIComponent(routeUrl(bonito, "sao", "aviao"))).toContain("Voos de São Paulo para Bonito");
    expect(decodeURIComponent(routeUrl(bonito, "rio", "onibus"))).toContain("de Rio de Janeiro para Bonito");
    expect(routeUrl(bonito, "sao", "carro")).toContain(`destination=${bonito.lat},${bonito.lng}`);
  });
});
