"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { byId } from "@/data/tuc/destinations";
import { useTrip } from "./state";
import { focusRing } from "./ui";
import { useTucMotion } from "./tuc-motion";
import { TucAnimatedRig, type TucIdleBehavior, type TucRigMode } from "./tuc-rig";
import { chapterFor, destinationOf, Scene, sceneFor, type Chapter } from "./tuc-scene";

const W = 440;
const H = 150;
const NARROW = 250;
const FEET = 9; // the toes sink a little into what Tuc stands on
const TOP_SAFE = 130; // below the sticky header and the journey stepper
const IDLE: TucIdleBehavior[] = ["look_at_user", "scratch_beak", "chirp", "wing_warmup", "proud_tail", "calm"];
/** Things on the page Tuc can land on: titles, cards, destination links and large images. */
const PERCHES = "main h1, main h2, main article, main a[href*='/viajometro/destino/'], main img";

interface P { x: number; y: number }
type Phase = "perched" | "takeoff" | "flying" | "landing";
type Target = { home: true } | { home?: false; el: HTMLElement; fx: number; text: boolean };

interface Bird {
  phase: Phase;
  until: number;
  t0: number;
  dur: number;
  from: P;
  pos: P;
  target: Target;
  pending: { at: number; target: Target } | null;
  weave: number;
  facingRight: boolean;
  progress: { current: number };
  el: HTMLDivElement | null;
  inner: HTMLDivElement | null;
}

/** Pages of the story already told in this visit; survives the panel closing and the scenery changing. */
const told = new Set<string>();
let refocus = false;

const reducedQuery = "(prefers-reduced-motion: reduce)";
const useMedia = (query: string, server: boolean) =>
  useSyncExternalStore(
    (notify) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", notify);
      return () => m.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => server,
  );

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const smooth = (t: number) => t * t * (3 - 2 * t);
const newBird = (progress: { current: number }): Bird => ({ phase: "perched", until: 0, t0: 0, dur: 1400, from: { x: 0, y: 0 }, pos: { x: 0, y: 0 }, target: { home: true }, pending: null, weave: 0, facingRight: false, progress, el: null, inner: null });

/** Where the feet go for a target, in viewport pixels. `null` when it is out of view and he should leave. */
function pointOf(t: Target, wide: boolean, lift: number): P | null {
  if (t.home) return { x: innerWidth - (wide ? W : NARROW) + (wide ? 330 : 140), y: innerHeight - lift - H + 83 };
  if (!t.el.isConnected) return null;
  let r = t.el.getBoundingClientRect();
  if (t.text) {
    const range = document.createRange();
    range.selectNodeContents(t.el);
    const text = range.getBoundingClientRect();
    if (text.width > 0) r = text;
  }
  const x = r.left + r.width * t.fx;
  if (r.width < 1 || r.top < TOP_SAFE || r.top > innerHeight - 70 || x < 40 || x > innerWidth - 40) return null;
  return { x, y: r.top };
}

function pickTarget(current: Target, wide: boolean, lift: number): Target {
  const seen = new Set<Element>();
  const options: Target[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(PERCHES)) {
    if (seen.has(el) || el.closest("[data-tuc-skip]") || (!current.home && current.el === el)) continue;
    seen.add(el);
    const r = el.getBoundingClientRect();
    if (r.width < 110 || r.height < 24) continue;
    const text = /^H[12]$/.test(el.tagName);
    const t: Target = { el, fx: rand(0.2, 0.7), text };
    if (pointOf(t, wide, lift)) options.push(t);
  }
  // Mostly pages' own things; now and then he goes back to his scenery.
  if (!options.length || (!current.home && Math.random() < 0.3)) return { home: true };
  return options[Math.floor(Math.random() * options.length)];
}

function Stage({ couple, chapter, scene, city }: { couple: boolean; chapter: Chapter | null; scene: ReturnType<typeof sceneFor>; city: string | null }) {
  const { setTucOpen, askScene } = useTrip();
  const [motion] = useTucMotion();
  const wide = useMedia("(min-width: 640px)", true);
  const still = useMedia(reducedQuery, true) || !motion;
  const size = wide ? 84 : 72;
  const [modes, setModes] = useState<[TucRigMode, TucRigMode]>(["perched", "perched"]);
  const [idles, setIdles] = useState<[TucIdleBehavior, TucIdleBehavior]>(["calm", "calm"]);
  const [replay, setReplay] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [lift, setLift] = useState(0);
  const [progress] = useState(() => [{ current: 0 }, { current: 0 }]);
  const birds = useRef<[Bird, Bird]>([newBird(progress[0]), newBird(progress[1])]);
  const bubbleEl = useRef<HTMLDivElement>(null);
  const liftRef = useRef(0);
  const button = useRef<HTMLButtonElement>(null);
  const wantFocus = useRef(false);
  const queued = useRef<{ line: string; at: number } | null>(null);
  const chapterRef = useRef(chapter);

  // Fixed bars at the bottom of a screen (compare, continue) push the scenery up instead of hiding under it.
  useEffect(() => {
    const measure = () => { liftRef.current = document.querySelector<HTMLElement>("[data-bottom-bar]")?.offsetHeight ?? 0; setLift(liftRef.current); }
    measure();
    const t = setInterval(measure, 400);
    return () => clearInterval(t);
  }, []);

  // A new page of the story queues one short line, once per visit.
  useEffect(() => {
    chapterRef.current = chapter;
    if (chapter && !told.has(chapter.key)) {
      told.add(chapter.key);
      queued.current = { line: chapter.line, at: performance.now() + 900 };
    }
  }, [chapter]);

  // Coming back from the conversation, focus returns to Tuc instead of vanishing with him.
  useEffect(() => {
    wantFocus.current = refocus;
    refocus = false;
  }, []);

  // The game loop: perched -> takeoff -> flying -> landing -> perched, on the page's own things.
  useEffect(() => {
    const [tuc, tuca] = birds.current;
    const set = (i: 0 | 1, m: TucRigMode) => setModes((all) => (all[i] === m ? all : i ? [all[0], m] : [m, all[1]]));
    const now0 = performance.now();
    const partners = couple ? [tuc, tuca] : [tuc];
    for (const b of birds.current) { b.phase = "perched"; b.target = { home: true }; b.pending = null; }
    let nextDepart = now0 + 4500;
    let nextIdle = now0 + 2200;
    let nextHeart = 0;
    let bubbleUntil = 0;
    let heartId = 0;
    let raf = 0;

    // Tuca lands beside Tuc, on the side that has room.
    const sideOf = (p: P) => (p.x + 66 <= innerWidth - 30 ? 66 : -66);
    const destOf = (b: Bird, lead: P | null): P | null => (lead ? { x: lead.x + (b === tuca ? sideOf(lead) : 0), y: lead.y } : null);

    const depart = (b: Bird, target: Target, at: number) => {
      b.pending = { at, target };
    };

    const tick = (now: number) => {
      const lead = pointOf(tuc.target, wide, liftRef.current);
      for (const b of partners) {
        const here = pointOf(b.target, wide, liftRef.current);
        const dest = destOf(b, here);
        if (b.pending && now >= b.pending.at && b.phase === "perched") {
          b.target = b.pending.target;
          b.pending = null;
          b.phase = "takeoff";
          b.until = now + 260;
          const to = destOf(b, pointOf(b.target, wide, liftRef.current));
          if (to) b.facingRight = to.x >= b.pos.x;
          set(b === tuca ? 1 : 0, "takeoff");
        } else if (b.phase === "perched") {
          if (dest) b.pos = dest;
        } else if (b.phase === "takeoff") {
          if (now >= b.until) {
            b.phase = "flying";
            b.t0 = now;
            b.from = { ...b.pos };
            const to = dest ?? b.pos;
            b.dur = Math.min(Math.max(Math.hypot(to.x - b.from.x, to.y - b.from.y) * 2, 900), 1800);
            b.weave = b === tuca ? 26 : 0;
            set(b === tuca ? 1 : 0, "flying");
          }
        } else if (b.phase === "flying") {
          const to = dest ?? b.from;
          const p = Math.min((now - b.t0) / b.dur, 1);
          const e = smooth(p);
          const dist = Math.hypot(to.x - b.from.x, to.y - b.from.y);
          const cx = (b.from.x + to.x) / 2;
          const cy = Math.min(b.from.y, to.y) - Math.min(60 + dist * 0.12, 150);
          const u = 1 - e;
          b.pos = {
            x: u * u * b.from.x + 2 * u * e * cx + e * e * to.x,
            y: u * u * b.from.y + 2 * u * e * cy + e * e * to.y + Math.sin(p * Math.PI * 4) * b.weave * Math.sin(p * Math.PI),
          };
          b.progress.current = p;
          b.facingRight = to.x >= b.from.x;
          if (p >= 1) {
            b.phase = "landing";
            b.until = now + 480;
            set(b === tuca ? 1 : 0, "landing");
          }
        } else if (now >= b.until) {
          b.phase = "perched";
          set(b === tuca ? 1 : 0, "perched");
          if (b === tuc) { nextDepart = now + (couple ? rand(5000, 8000) : rand(7000, 12000)); nextIdle = now + 1200; }
        }
        // The other one in a couple faces its partner while perched.
        if (b.phase === "perched" && couple) b.facingRight = b === tuca ? sideOf(lead ?? b.pos) < 0 : sideOf(lead ?? b.pos) > 0;
        if (b.el) { b.el.style.visibility = "visible"; b.el.style.transform = `translate(${(b.pos.x - size / 2).toFixed(1)}px, ${(b.pos.y - size + FEET).toFixed(1)}px)`; }
        if (b.inner) b.inner.style.transform = b.facingRight ? "" : "scaleX(-1)";
      }

      // The button only becomes focusable once Tuc is on screen (he starts hidden until placed).
      if (wantFocus.current && button.current && tuc.el?.style.visibility === "visible") { wantFocus.current = false; button.current.focus(); }

      if (tuc.phase === "perched" && !still) {
        if (now > nextIdle) {
          const pick = (): TucIdleBehavior => IDLE[Math.floor(Math.random() * IDLE.length)];
          setIdles([pick(), pick()]);
          setReplay((k) => k + 1);
          nextIdle = now + rand(3000, 5500);
        }
        // Leave when the time is up, or when what he stands on scrolled out of view.
        if ((now > nextDepart || !lead) && !tuc.pending && !document.querySelector('[role="dialog"]')) {
          const target = pickTarget(tuc.target, wide, liftRef.current);
          depart(tuc, target, now);
          if (couple) depart(tuca, target, now + 380);
          nextDepart = now + 20000;
        }
      }

      if (couple && !still && tuc.phase === "perched" && tuca.phase === "perched" && now > nextHeart) {
        nextHeart = now + 2300;
        setHearts((all) => [...all.slice(-2), { id: ++heartId, x: (tuc.pos.x + tuca.pos.x) / 2, y: tuc.pos.y - size + 8 }]);
      }

      // One short line per page, when Tuc is settled; it fades by itself.
      if (queued.current && now >= queued.current.at && tuc.phase === "perched") {
        setBubble(queued.current.line);
        bubbleUntil = now + 7000;
        queued.current = null;
      }
      if (bubbleUntil && now > bubbleUntil) { bubbleUntil = 0; setBubble(null); }
      if (bubbleEl.current) {
        const x = Math.min(Math.max(tuc.pos.x, 150), innerWidth - 150);
        bubbleEl.current.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(tuc.pos.y - size - 6, 70).toFixed(1)}px) translate(-50%, -100%)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [couple, still, wide, size]);

  const open = () => {
    refocus = true;
    if (city) askScene(city, null);
    setTucOpen(true);
  };
  const bird = (i: 0 | 1, variant: "tuc" | "tuca") => (
    <div
      key={variant}
      ref={(el) => { birds.current[i].el = el; }}
      aria-hidden={i === 1 ? true : undefined}
      className="pointer-events-none absolute top-0 left-0 will-change-transform"
      style={{ width: size, height: size, visibility: "hidden" }}
    >
      <div ref={(el) => { birds.current[i].inner = el; }}>
        <TucAnimatedRig mode={modes[i]} idleBehavior={idles[i]} lookOffset={{ x: 0, y: 0 }} progressRef={progress[i]} sizePx={size} replayKey={replay} variant={variant} />
      </div>
      {i === 0 && (
        <button ref={button} type="button" onClick={open} aria-label="Conversar com o Tuc" title="Conversar com o Tuc" className={`pointer-events-auto absolute top-[22%] left-[26%] h-[62%] w-[48%] cursor-pointer rounded-full ${focusRing}`} />
      )}
    </div>
  );

  return (
    <div data-tuc-skip className="pointer-events-none fixed inset-0 z-30 print:hidden">
      <div className="absolute right-0 transition-[bottom] duration-300" style={{ width: wide ? W : NARROW, height: H, bottom: lift }}>
        <Scene kind={scene} width={wide ? W : NARROW} height={H} />
      </div>
      {couple && bird(1, "tuca")}
      {bird(0, "tuc")}
      {hearts.map((h) => (
        <Heart key={h.id} aria-hidden fill="currentColor" className="tuc-coracao absolute size-4 text-urucum" style={{ left: h.x, top: h.y }} onAnimationEnd={() => setHearts((all) => all.filter((x) => x.id !== h.id))} />
      ))}
      <div ref={bubbleEl} role="status" className="absolute top-0 left-0 w-max max-w-[min(16rem,calc(100vw-2rem))]">
        {bubble && <p className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-mata shadow-lg ring-1 ring-mata/10">{bubble}</p>}
      </div>
    </div>
  );
}

/** Tuc is not a widget: he lives on the page, lands on what is in it, and tells the story page by page. */
export function TucCompanion() {
  const { tucOpen, steps, prefs } = useTrip();
  const path = usePathname();
  const id = destinationOf(path);
  const d = id ? byId(id) : undefined;
  const couple = !!d && prefs.profile === "casal" && d.fit.casal === 3;
  const step = id ? (steps[id] ?? 0) : 0;
  const chapter = useMemo(() => chapterFor(path, step, couple), [path, step, couple]);
  if (tucOpen) return null;
  return <Stage key={couple ? "casal" : "solo"} couple={couple} chapter={chapter} scene={sceneFor(path)} city={d?.id ?? null} />;
}
