import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WORLDS } from "@/data/immersive/worlds";
import { initialTalk, replied, said, unanswered } from "@/lib/immersive/conversation";

describe("talk", () => {
  it("shows the traveller's line at once and appends Tuc's reply to the history", () => {
    const waiting = said(initialTalk(), "praia");
    expect(waiting.mood).toBe("think");
    const context = { prefs: waiting.prefs, interests: ["praia" as const], current: "florianopolis", seen: ["florianopolis"] };
    const talk = replied(waiting, { context, messages: [{ text: "Achei!" }], chips: [], mood: "reveal" });
    expect(talk.messages.map((m) => `${m.from}: ${m.text}`).slice(1)).toEqual(["you: praia", "tuc: Achei!"]);
    expect(talk.current).toBe("florianopolis");
  });

  it("keeps what was said when there is no answer", () => {
    const talk = unanswered(said(initialTalk(), "praia"));
    expect(talk.messages.at(-1)).toMatchObject({ from: "tuc" });
    expect(talk.messages.at(-2)).toEqual({ from: "you", text: "praia" });
  });
});

describe("content", () => {
  it("points every scene at a media file that exists", () => {
    const files = WORLDS.flatMap((w) => [w.arrival.media, w.story.media, ...w.scenes.map((s) => s.media)]).flatMap((m) =>
      m.video ? [m.src, m.video] : [m.src],
    );
    for (const file of files) expect(existsSync(`public${file}`), file).toBe(true);
  });

  it("matches what the API tells about these places", () => {
    const api = JSON.parse(readFileSync("../api/app/data/worlds.json", "utf8"));
    expect(api).toEqual(
      WORLDS.map((w) => ({
        id: w.id,
        arrivalLine: w.arrival.line,
        scenes: w.scenes.map(({ id, title, tuc, price, duration, interests }) => ({ id, title, tuc, price: price ?? null, duration: duration ?? null, interests })),
      })),
    );
  });
});
