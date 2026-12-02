"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { TucAnimatedRig, type TucIdleBehavior, type TucRigMode } from "@/components/viajometro/TucAnimatedRig";
import { worldById, type Scene } from "@/data/immersive/worlds";
import { askAbout, initialTalk, say, type Chip, type Talk } from "@/lib/immersive/conversation";
import { go } from "@/components/tuc/ui";
import "./experience.css";
import { Explore } from "./explore";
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

const BEHAVIOR: Record<Talk["mood"], TucIdleBehavior> = {
  greet: "wing_warmup",
  ask: "look_at_user",
  reveal: "happy_hop",
  think: "scratch_beak",
};

/** The mascot: flies when the world changes, reacts to the conversation, answers a poke. */
function TucActor({ env, mood, beat }: { env: "talk" | "explore"; mood: Talk["mood"]; beat: string }) {
  const [mode, setMode] = useState<TucRigMode>("perched");
  const [poke, setPoke] = useState(0);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const takeoff = setTimeout(() => setMode("flying"), 0);
    const land = setTimeout(() => setMode("landing"), 650);
    const rest = setTimeout(() => setMode("perched"), 1050);
    return () => [takeoff, land, rest].forEach(clearTimeout);
  }, [env]);

  useEffect(() => {
    const follow = (e: PointerEvent) =>
      setLook({ x: Math.round((e.clientX / window.innerWidth - 0.3) * 8), y: Math.round((e.clientY / window.innerHeight - 0.5) * 6) });
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, []);

  const behavior: TucIdleBehavior = poke ? "affection" : env === "explore" ? "chirp" : BEHAVIOR[mood];

  return (
    <div className="im-actor" data-env={env} data-testid="tuc">
      <button
        type="button"
        aria-label="Fazer carinho no Tuc"
        onClick={() => {
          setPoke((n) => n + 1);
          setTimeout(() => setPoke(0), 1600);
        }}
        className={`im-flip block cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-[#ffb347]`}
        style={{ transform: env === "talk" ? "scaleX(-1)" : undefined }}
      >
        <TucAnimatedRig mode={mode} idleBehavior={behavior} lookOffset={look} sizePx={320} expressiveGaze replayKey={beat.length + poke} />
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
