"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type DetailedHTMLProps, type HTMLAttributes } from "react";
import { worldById, type Scene } from "@/data/immersive/worlds";
import { askAbout, initialTalk, say, type Chip, type Talk } from "@/lib/immersive/conversation";
import { go } from "@/components/tuc/ui";
import "./experience.css";
import { Explore } from "./explore";
import { gazeAt, type Gaze } from "./gaze";
import { AUTO_OPEN_MS, Grove } from "./grove";

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const useRoute = () =>
  useSyncExternalStore<string | null>(subscribe, () => window.location.hash.replace(/^#\/?/, ""), () => null);

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How long Tuc "thinks" before answering. */
const THINK_MS = 700;

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- how React types custom elements
  namespace JSX {
    interface IntrinsicElements {
      "tuc-rig": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & { size?: string; base?: string; shadow?: string };
    }
  }
}

/** How long each animation of the puppet takes, in ms (its own timings). */
const DURATION = {
  bow: 2300, chirp: 1600, hop: 2100, look: 2800, dance: 2500, shake: 1300,
  hover: 2950, wing: 2600, turn: 2500, sidestep: 2900, scratch: 2400, balance: 2600,
};
type Action = keyof typeof DURATION;

/** What he does when the conversation changes. While thinking he pecks until the answer comes. */
const REACTION: Record<Talk["mood"], Action> = { greet: "bow", ask: "chirp", reveal: "hop", think: "look" };

/** Each pat gets the next trick. */
const TRICKS: Action[] = ["dance", "shake", "hover", "wing", "turn", "sidestep", "scratch", "balance"];

/** Pause after a reaction before he goes back to fidgeting on his own. */
const REST_MS = 1500;
/** With the pointer still for this long, his eyes wander again. */
const WANDER_MS = 3000;
/** Without a pointer move for this long, he dozes off. */
const DOZE_MS = 25_000;
/** Length of the flight between the two worlds. */
const FLIGHT_MS = 1200;

/** The mascot: flies when the world changes, reacts to the conversation, answers a poke. */
function TucActor({ env, mood, beat }: { env: "talk" | "explore"; mood: Talk["mood"]; beat: string }) {
  const [mode, setMode] = useState<"perched" | "takeoff" | "flying" | "landing">("perched");
  const [action, setAction] = useState<{ name: Action; n: number } | null>(null);
  const [asleep, setAsleep] = useState(false);
  const [attentive, setAttentive] = useState(false);
  const pats = useRef(0);
  const acting = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastEnv = useRef(env);
  const rig = useRef<HTMLElement>(null);
  const [gaze, setGaze] = useState<Gaze>({ facingRight: true, x: 0, y: 0 });
  const body = useRef<HTMLButtonElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const steps = ([["takeoff", 0], ["flying", 180], ["landing", 720], ["perched", 1180]] as const).map(([next, at]) =>
      setTimeout(() => setMode(next), at),
    );
    return () => steps.forEach(clearTimeout);
  }, [env]);

  const play = useCallback((name: Action) => {
    clearTimeout(acting.current);
    setAction((a) => ({ name, n: (a?.n ?? 0) + 1 }));
    acting.current = setTimeout(() => {
      acting.current = undefined;
      setAction(null);
    }, DURATION[name] + REST_MS);
  }, []);
  /** Small reactions never cut a bigger one short. */
  const playIfFree = useCallback((name: Action) => {
    if (!acting.current) play(name);
  }, [play]);

  // A new message, mood or moment of the visit gets a reaction, after landing if he has to fly there.
  useEffect(() => {
    const flying = lastEnv.current !== env;
    lastEnv.current = env;
    const timer = setTimeout(() => play(env === "talk" ? REACTION[mood] : "chirp"), flying ? FLIGHT_MS : 0);
    return () => clearTimeout(timer);
  }, [env, mood, beat, play]);

  // He watches the mouse, a tap, or whatever got keyboard focus.
  useEffect(() => {
    let frame = 0;
    let doze: ReturnType<typeof setTimeout>;
    let wander: ReturnType<typeof setTimeout>;
    let sleeping = false;
    const wake = () => {
      clearTimeout(doze);
      // Waking up, he ruffles his feathers.
      if (sleeping) play("shake");
      sleeping = false;
      setAsleep(false);
      doze = setTimeout(() => {
        sleeping = true;
        setAsleep(true);
      }, DOZE_MS);
    };
    // Typing to him makes him curious.
    const typing = (e: KeyboardEvent) => {
      wake();
      if (e.target instanceof HTMLInputElement) playIfFree("look");
    };
    wake();
    const lookAt = (px: number, py: number) => {
      wake();
      clearTimeout(wander);
      setAttentive(true);
      wander = setTimeout(() => setAttentive(false), WANDER_MS);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = body.current?.getBoundingClientRect();
        if (box) setGaze((g) => gazeAt(px - (box.left + box.width / 2), py - (box.top + box.height * 0.35), g.facingRight));
      });
    };
    const pointer = (e: PointerEvent) => lookAt(e.clientX, e.clientY);
    const focus = (e: FocusEvent) => {
      if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) return;
      const r = e.target.getBoundingClientRect();
      lookAt(r.left + r.width / 2, r.top);
    };
    window.addEventListener("pointermove", pointer);
    window.addEventListener("pointerdown", pointer);
    window.addEventListener("focusin", focus);
    window.addEventListener("keydown", typing);
    return () => {
      clearTimeout(doze);
      clearTimeout(wander);
      window.removeEventListener("keydown", typing);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("pointerdown", pointer);
      window.removeEventListener("focusin", focus);
    };
  }, [play, playIfFree]);

  const talking = env === "talk";

  // "auto" is the puppet's own idle life: it picks one of its animations every few seconds.
  const behavior = mood === "think" && talking ? "peck" : (action?.name ?? (asleep ? "doze" : "auto"));

  // Attributes go through the DOM: React would try to assign the element's read-only properties.
  useEffect(() => {
    const el = rig.current!;
    el.setAttribute("loop", behavior === "doze" ? "6" : "0");
    el.setAttribute("behavior", behavior); // setting it again replays it
  }, [behavior, action?.n]);
  useEffect(() => {
    const el = rig.current!;
    el.setAttribute("mode", mode);
    el.setAttribute("gaze", talking ? `${gaze.x},${gaze.y}` : "0,0");
    el.toggleAttribute("follow", talking && attentive);
  }, [mode, gaze, talking, attentive]);

  return (
    <div className="im-actor" data-env={env} data-testid="tuc">
      <Script src="/viajometro/tuc-rig.js" />
      <button
        ref={body}
        type="button"
        data-facing={talking && gaze.facingRight ? "right" : "left"}
        aria-label="Fazer carinho no Tuc"
        onClick={() => play(TRICKS[pats.current++ % TRICKS.length])}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") playIfFree("chirp");
        }}
        className="block cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-[#ffb347]"
      >
        {/* Mirrored to face left: towards the content while exploring, or towards a pointer on that side. */}
        <span className="im-flip block" style={{ transform: talking && gaze.facingRight ? undefined : "scaleX(-1)" }}>
          <tuc-rig ref={rig} size="320" base="/viajometro/puppet" shadow="false" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}

export function Experience() {
  const route = useRoute();
  const [talk, setTalk] = useState<Talk>(initialTalk);
  const [pending, setPending] = useState<string | null>(null);
  const [autoOpen, setAutoOpen] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [sceneId, setSceneId] = useState("chegada");
  /** The conversation as it is now, for the delayed answer: the traveller may keep acting meanwhile. */
  const latest = useRef(talk);
  useEffect(() => {
    latest.current = talk;
  }, [talk]);
  /** Last scene seen per destination, so the visit resumes where it stopped. */
  const positions = useRef<Record<string, string>>({});

  const [view, arg, target] = (route ?? "").split("/");
  const exploring = view === "explorar" && !!worldById(arg ?? "");
  const env = exploring ? "explore" : "talk";
  // The last visited world stays mounted behind the conversation.
  if (exploring && arg !== place) setPlace(arg);

  const open = (id: string, scene?: string) => {
    setAutoOpen(null);
    go(`explorar/${id}/${scene ?? positions.current[id] ?? "chegada"}`);
  };

  useEffect(() => {
    if (!autoOpen) return;
    const timer = setTimeout(() => {
      setAutoOpen(null);
      go(`explorar/${autoOpen}/chegada`);
    }, AUTO_OPEN_MS);
    return () => clearTimeout(timer);
  }, [autoOpen]);

  const send = (text: string) => {
    if (pending || !text.trim()) return;
    setAutoOpen(null);
    setPending(text);
    setTimeout(() => {
      const before = latest.current;
      const next = say(before, text);
      setTalk(next);
      setPending(null);
      // The very first discovery opens the place by itself, unless the traveller prefers to stay.
      // Only while still in the conversation: never pull someone who already went exploring.
      const talking = !window.location.hash.startsWith("#explorar");
      if (talking && !before.seen.length && next.mood === "reveal" && next.current && !reducedMotion()) setAutoOpen(next.current);
    }, THINK_MS);
  };

  /** Leaving a visit: keep the history entry on the current scene, so "back" returns to it. */
  const talkNow = () => {
    // The native method: Next patches history.replaceState and would restore this URL over the new hash.
    History.prototype.replaceState.call(
      window.history,
      window.history.state,
      "",
      `#explorar/${place}/${positions.current[place!] ?? "chegada"}`,
    );
    go("conversa");
  };

  const choose = (chip: Chip) => (chip.open ? open(chip.open.id, chip.open.scene) : send(chip.say ?? chip.label));

  if (route === null) return <main className="im-root" />;

  return (
    <main className="im-root">
      <h1 className="sr-only">Descubra o Brasil com o Tuc</h1>
      {place && (
        <Explore
          key={place}
          id={place}
          active={env === "explore"}
          prefs={talk.prefs}
          start={exploring ? target : undefined}
          onScene={(scene) => {
            positions.current[place] = scene;
            setSceneId(scene);
          }}
          onAsk={(scene: Scene | null) => {
            setTalk((t) => askAbout(t, place, scene));
            talkNow();
          }}
          onLeave={talkNow}
          onAnother={() => {
            talkNow();
            send("Quero ver outro lugar");
          }}
        />
      )}
      <Grove
        active={env === "talk"}
        talk={talk}
        pending={pending}
        autoOpen={autoOpen}
        onStay={() => setAutoOpen(null)}
        onSend={send}
        onChip={choose}
        onOpen={open}
        resume={place}
      />
      <TucActor env={env} mood={pending ? "think" : talk.mood} beat={env === "talk" ? "x".repeat(talk.messages.length) : sceneId} />
    </main>
  );
}
