import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WORLDS, worldById } from "@/data/immersive/worlds";
import { askAbout, cost, initialTalk, say, type Talk } from "@/lib/immersive/conversation";

const talk = (...lines: string[]) => lines.reduce<Talk>((t, line) => say(t, line), initialTalk());
const last = (t: Talk) => t.messages[t.messages.length - 1];
const reveal = (t: Talk) => [...t.messages].reverse().find((m) => m.block?.kind === "reveal")?.block;

describe("scripted journey", () => {
  it("narrows nature down to water and reveals Bonito", () => {
    expect(last(talk("Quero fazer um passeio na natureza")).text).toMatch(/cachoeiras, trilhas ou águas cristalinas/);
    const t = talk("Quero fazer um passeio na natureza", "Águas cristalinas!");
    expect(t.current).toBe("bonito");
    expect(reveal(t)).toMatchObject({ id: "bonito" });
  });

  it("offers cheaper places for 'too expensive' without losing what was said", () => {
    const t = talk("natureza", "águas cristalinas", "Parece caro. Tem alguma alternativa?");
    const block = last(t).block;
    expect(block?.kind).toBe("choices");
    if (block?.kind !== "choices") return;
    for (const item of block.items) expect(cost(item.id, t.prefs)).toBeLessThan(cost("bonito", t.prefs));
    expect(t.interests).toEqual(["agua"]);
    expect(t.current).toBe("bonito");
    expect(t.messages.filter((m) => m.from === "you")).toHaveLength(3);
  });

  it("keeps the budget and month across turns", () => {
    const t = talk("tenho 5 mil", "viajo em setembro", "cachoeiras", "quanto custa?");
    expect(t.prefs).toMatchObject({ budget: 5000, month: 8 });
  });

  it("does not turn a question about food into a new preference", () => {
    const t = talk("frio e aconchego", "Onde comer?");
    expect(t.current).toBe("gramado");
    expect(t.interests).toEqual(["frio"]);
    expect(last(t).block).toMatchObject({ kind: "photos", scenes: ["mesa"] });
  });

  it("never claims live availability", () => {
    expect(last(talk("praia", "tem vaga no hotel?")).text).toMatch(/não tenho vaga/);
  });

  it("continues from the scene the traveller asked about", () => {
    const scene = worldById("foz")!.scenes[0];
    const t = askAbout(talk("praia"), "foz", scene);
    expect(t.current).toBe("foz");
    expect(t.chips[0].open).toEqual({ id: "foz", scene: scene.id });
  });
});

describe("review regressions", () => {
  it("does not read the adjective 'bonito' as the destination", () => {
    const t = talk("quero um lugar bonito com praia");
    expect(t.current).toBe("florianopolis");
    expect(t.interests).toEqual(["praia"]);
    for (const line of ["Bonito", "quero ir para Bonito"]) expect(talk("praia", line).current).toBe("bonito");
  });

  it("recognises every destination by name", () => {
    for (const [line, id] of [["e Gramado?", "gramado"], ["e Foz?", "foz"], ["e Florianópolis?", "florianopolis"], ["e a Chapada?", "veadeiros"]])
      expect(talk("águas cristalinas", line).current, line).toBe(id);
  });

  it("simulates a shorter stay in the place being discussed", () => {
    for (const world of WORLDS) {
      const scene = world.scenes[0];
      const t = say(askAbout(initialTalk(), world.id, scene), "3 dias");
      expect(t.current, world.id).toBe(world.id);
      expect(last(t).text).toMatch(/3 dias/);
    }
  });
});

describe("content", () => {
  it("points every scene at a media file that exists", () => {
    const files = WORLDS.flatMap((w) => [w.arrival.media, w.story.media, ...w.scenes.map((s) => s.media)]).flatMap((m) =>
      m.video ? [m.src, m.video] : [m.src],
    );
    for (const file of files) expect(existsSync(`public${file}`), file).toBe(true);
  });
});
