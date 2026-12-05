import { describe, expect, it } from "vitest";
import { byId } from "@/data/tuc/destinations";
import { DEFAULT_PREFS, alternatives, criteria, evaluate, intentFromPreferences, interpret, nextHoliday, rank, tripCost } from "@/lib/tuc/engine";

describe("interpret", () => {
  it("reads budget, profile, days and month from free text", () => {
    const { patch, known } = interpret("Viagem romântica de 5 dias em julho com 4 mil");
    expect(patch).toMatchObject({ budget: 4000, profile: "casal", days: 5, month: 6, vibes: ["romance"] });
    expect(known.sort()).toEqual(["budget", "profile", "vibes", "when"]);
  });

  it("does not read a year as the budget", () => {
    expect(interpret("praia em março de 2027").patch.budget).toBeUndefined();
    expect(interpret("em julho de 2027 com 3500").patch.budget).toBe(3500);
  });

  it("maps the suggested intents", () => {
    expect(interpret("Quero conhecer lugares próximos").patch.nearby).toBe(true);
    expect(interpret("Quero viajar gastando pouco").patch.budget).toBe(1800);
    expect(interpret("Quero descansar durante alguns dias").patch).toMatchObject({ vibes: ["descanso"], days: 5 });
    expect(interpret("Quero conhecer destinos diferentes").patch.novelty).toBe(true);
    expect(interpret("Quero viajar, mas ainda não sei para onde").known).toEqual([]);
  });
});

describe("outing filters without a model", () => {
  it.each([
    ["Quero fazer algo diferente.", {}],
    ["Quero conhecer uma cachoeira.", { categories: ["waterfall"] }],
    ["Quero um passeio barato.", { price: "cheap" }],
    ["Quero sair com minha família.", {}],
    ["Quero conhecer um lugar romântico.", {}],
    [
      "Quero fazer algo ao ar livre.",
      { categories: ["waterfall", "beach", "trail", "park", "square", "viewpoint", "nature_reserve"] },
    ],
    ["Quero conhecer a história de uma cidade.", { categories: ["heritage", "museum"] }],
    ["Quero um passeio para fazer hoje.", { when: "today" }],
  ])("%s", (phrase, filters) => {
    expect(interpret(phrase).filters).toEqual(filters);
  });

  it("keeps what is not a place filter in the preferences", () => {
    expect(interpret("Quero fazer algo diferente.").patch.novelty).toBe(true);
    expect(interpret("Quero sair com minha família.").patch.profile).toBe("familia");
    expect(interpret("Quero conhecer um lugar romântico.").patch.vibes).toEqual(["romance"]);
  });

  it("reads distance, time, free, children and access", () => {
    const said = "Parque de graça no fim de semana, até 40 km, 3 horas, com criança e cadeirante";
    expect(interpret(said).filters).toEqual({
      categories: ["park"],
      when: "weekend",
      radius_km: 40,
      hours: 3,
      price: "free",
      children: true,
      accessible: true,
    });
    expect(interpret("restaurante com preço acessível").filters).toEqual({ categories: ["restaurant"] });
    expect(interpret("a 900 km daqui").filters).toEqual({});
  });

  it("separates the filters the model read from the preferences", () => {
    const intent = intentFromPreferences({ days: 3, when: "today", categories: [], price: null });
    expect([intent.patch, intent.filters]).toEqual([{ days: 3 }, { when: "today" }]);
  });
});

describe("ranking", () => {
  it("puts beaches first for a summer beach trip", () => {
    const top = rank({ ...DEFAULT_PREFS, month: 0, vibes: ["praia"], budget: 5000 })[0];
    expect(top.destination.vibes.praia).toBe(3);
  });

  it("penalises destinations over budget and offers a way out", () => {
    const gramado = byId("gramado")!;
    const tight = { ...DEFAULT_PREFS, budget: 2200, days: 5 };
    expect(tripCost(gramado, tight).total).toBeGreaterThan(tight.budget);
    expect(evaluate(gramado, tight).score).toBeLessThan(evaluate(gramado, { ...tight, budget: 9000 }).score);
    expect(alternatives(gramado, tight).some((t) => t.destinationId)).toBe(true);
  });

  it("suggests a better month out of season", () => {
    const tips = alternatives(byId("veadeiros")!, { ...DEFAULT_PREFS, month: 0, budget: 9000 });
    expect(tips[0].patch).toEqual({ month: 4 });
  });
});

describe("criteria", () => {
  it("always explains the seven criteria, without scoring what was not asked", () => {
    const gramado = byId("gramado")!;
    const open = criteria(gramado, { ...DEFAULT_PREFS, climate: "qualquer", vibes: [] });
    expect(open.map((c) => c.key)).toEqual(["orcamento", "epoca", "clima", "duracao", "distancia", "experiencia", "perfil"]);
    expect(open.filter((c) => c.weight === 0).map((c) => c.key)).toEqual(["clima", "experiencia"]);
  });
});

describe("nextHoliday", () => {
  it("skips holidays closer than two weeks", () => {
    expect(nextHoliday(new Date("2026-12-15T12:00:00Z")).name).toBe("Ano-Novo");
    expect(nextHoliday(new Date("2026-12-02T12:00:00Z")).name).toBe("Natal");
  });
});
