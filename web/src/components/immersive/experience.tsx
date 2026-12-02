"use client";

import Script from "next/script";
import { useEffect, useRef, useState, useSyncExternalStore, type DetailedHTMLProps, type HTMLAttributes } from "react";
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
      "tuc-rig": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & { size?: string; base?: string };
    }
  }
}

const BEHAVIOR: Record<Talk["mood"], string> = {
  greet: "bow",
  ask: "calm",
  reveal: "hop",
  think: "peck",
};

/** Each pat gets the next trick. */
const TRICKS = ["dance", "shake", "hover", "wing"];

/** Without a pointer move for this long, he dozes off. */
const DOZE_MS = 25_000;

/** The mascot: flies when the world changes, reacts to the conversation, answers a poke. */
function TucActor({ env, mood, beat }: { env: "talk" | "explore"; mood: Talk["mood"]; beat: string }) {
  const [mode, setMode] = useState<"perched" | "takeoff" | "flying" | "landing">("perched");
  const [pats, setPats] = useState(0);
  const [patted, setPatted] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const rig = useRef<HTMLElement>(null);
  const [gaze, setGaze] = useState<Gaze>({ facingRight: true, x: 0, y: 0, lean: 0 });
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

  // He watches the mouse, a tap, or whatever got keyboard focus.
  useEffect(() => {
    let frame = 0;
    let doze: ReturnType<typeof setTimeout>;
    const wake = () => {
      clearTimeout(doze);
      setAsleep(false);
      doze = setTimeout(() => setAsleep(true), DOZE_MS);
    };
    wake();
    const lookAt = (px: number, py: number) => {
      wake();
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
    window.addEventListener("keydown", wake);
    return () => {
      clearTimeout(doze);
      window.removeEventListener("keydown", wake);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("pointerdown", pointer);
      window.removeEventListener("focusin", focus);
    };
  }, []);

  const talking = env === "talk";

  const behavior = patted
    ? TRICKS[(pats - 1) % TRICKS.length]
    : !talking
      ? "chirp"
      : asleep && mood !== "think"
        ? "doze"
        : BEHAVIOR[mood];

  // Attributes go through the DOM: React would try to assign the element's read-only properties.
  useEffect(() => {
    const el = rig.current!;
    el.setAttribute("loop", behavior === "doze" ? "6" : "0");
    el.setAttribute("behavior", behavior); // setting it again replays it
  }, [behavior, beat, pats]);
  useEffect(() => {
    const el = rig.current!;
    el.setAttribute("mode", mode);
    el.setAttribute("gaze", talking ? `${gaze.x},${gaze.y}` : "0,0");
    el.toggleAttribute("follow", talking);
  }, [mode, gaze, talking]);

  return (
    <div className="im-actor" data-env={env} data-testid="tuc">
      <Script src="/viajometro/tuc-rig.js" />
      <button
        ref={body}
        type="button"
        data-facing={talking && gaze.facingRight ? "right" : "left"}
        aria-label="Fazer carinho no Tuc"
        onClick={() => {
          setPats((n) => n + 1);
          setPatted(true);
          setTimeout(() => setPatted(false), 3000);
        }}
        className="im-lean block cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-[#ffb347]"
        style={{ transform: talking ? `rotate(${gaze.lean}deg)` : undefined }}
      >
        {/* Mirrored to face left: towards the content while exploring, or towards a pointer on that side. */}
        <span className="im-flip block" style={{ transform: talking && gaze.facingRight ? undefined : "scaleX(-1)" }}>
          <tuc-rig ref={rig} size="320" base="/viajometro/puppet" aria-hidden="true" />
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
