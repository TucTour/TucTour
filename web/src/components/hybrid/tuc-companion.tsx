"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTrip } from "./state";
import { focusRing } from "./ui";
import { TucAnimatedRig, type TucIdleBehavior, type TucRigMode } from "./tuc-rig";
import { MessageCircle } from "lucide-react";

// The corner scene is drawn in a 440 x 150 box, anchored bottom right. Phones show only its right part.
const W = 440;
const H = 150;
const NARROW = 250;
const FEET = 9; // the toes sink a little into what Tuc stands on
const PERCH_MS = [7000, 12000] as const;
const IDLE: TucIdleBehavior[] = ["look_at_user", "scratch_beak", "chirp", "wing_warmup", "proud_tail", "calm"];

interface Spot { x: number; y: number }

/** Where Tuc's feet go: the top of the branch and the top of the "Perguntar ao Tuc" button. */
const spots = (wide: boolean): [Spot, Spot] => (wide ? [{ x: 330, y: 83 }, { x: 96, y: H - 8 - 44 }] : [{ x: 330 - (W - NARROW), y: 83 }, { x: 32, y: H - 8 - 48 }]);

const LEAF = "M0 0C22-30 72-32 112 0C72 30 22 28 0 0Z";
const LEAVES: [number, number, number, number, string][] = [
  [238, 87, -150, 0.5, "#2f8f5f"],
  [248, 91, 150, 0.45, "#1f6b4a"],
  [234, 82, -110, 0.5, "#3a9a63"],
  [392, 100, 35, 0.45, "#1f7a55"],
  [268, 84, -120, 0.4, "#2f8f5f"],
];

/** The branch Tuc lives on: it comes in from the right edge of the screen. */
function Branch() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute right-0 bottom-0" style={{ width: W, height: H }} aria-hidden="true">
      <defs>
        <linearGradient id="tuc-bark" x1="0" y1="80" x2="0" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9a6a3f" />
          <stop offset="0.5" stopColor="#6b4223" />
          <stop offset="1" stopColor="#301b0c" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#54321a" strokeLinecap="round">
        <path d="M300 90C294 100 290 108 282 116" strokeWidth="5" />
        <path d="M264 86C254 80 248 78 238 74" strokeWidth="4" />
      </g>
      <path d="M440 84C400 83 340 82 300 83.5C268 85 246 84.5 232 87Q224 88.5 230 92.5C262 99 330 104 440 108Z" fill="url(#tuc-bark)" />
      <path d="M440 85C400 84 340 83 300 84.5C268 86 246 85.5 234 88" fill="none" stroke="#d3a06a" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <g fill="none" stroke="#2a170a" strokeWidth="1.4" strokeLinecap="round" opacity="0.5">
        <path d="M410 92C380 94 360 91 340 92" />
        <path d="M300 94C280 94 266 92 252 91" />
      </g>
      {LEAVES.map(([x, y, angle, scale, fill], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
          <g className="tuc-folha" style={{ animationDelay: `${i * -1.1}s` }}>
            <path d={LEAF} fill={fill} />
            <path d="M4 0C40-3 70-3 104 0" fill="none" stroke="#a6dc9a" strokeWidth="1.6" opacity="0.55" />
          </g>
        </g>
      ))}
      {[[256, 78, 0.55], [226, 93, 0.4]].map(([x, y, scale], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
          {[0, 72, 144, 216, 288].map((angle) => <ellipse key={angle} cx="0" cy="-9" rx="6.5" ry="9" fill="#ffb347" transform={`rotate(${angle})`} />)}
          <circle r="4.5" fill="#b84209" />
        </g>
      ))}
    </svg>
  );
}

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

const between = ([a, b]: readonly [number, number]) => a + Math.random() * (b - a);
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Tuc lives on a branch at the corner of the screen. He perches (idle behaviours), takes off, flies an arc
 * to the "Perguntar ao Tuc" button, lands on it, and goes back. The loop only runs while he is on screen.
 */
export function TucCompanion() {
  const { tucOpen, setTucOpen } = useTrip();
  const wide = useMedia("(min-width: 640px)", true);
  const still = useMedia(reducedQuery, true);
  const size = wide ? 84 : 72;
  const [mode, setMode] = useState<TucRigMode>("perched");
  const [idle, setIdle] = useState<TucIdleBehavior>("calm");
  const [replay, setReplay] = useState(0);
  const [progress, setProgress] = useState(0);
  const [facingRight, setFacingRight] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [lift, setLift] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  const start = spots(wide)[0];
  const place = (x: number, y: number) => {
    if (body.current) body.current.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size + FEET).toFixed(1)}px)`;
  };

  // Fixed bars at the bottom of a screen (compare, continue) push the scene up instead of hiding under it.
  useEffect(() => {
    const measure = () => setLift(document.querySelector<HTMLElement>("[data-bottom-bar]")?.offsetHeight ?? 0);
    measure();
    const t = setInterval(measure, 400);
    return () => clearInterval(t);
  }, []);

  // The game loop: perched -> takeoff -> flying -> landing -> perched, on the other spot.
  useEffect(() => {
    if (tucOpen || still) return;
    const where = spots(wide);
    let at = 0;
    let phase: "perched" | "takeoff" | "flying" | "landing" = "perched";
    let until = performance.now() + 4500;
    let nextIdle = performance.now() + 2200;
    let t0 = 0;
    let raf = 0;
    place(where[0].x, where[0].y);

    const tick = (now: number) => {
      const from = where[at];
      const to = where[1 - at];
      if (phase === "perched") {
        if (now > nextIdle) {
          setIdle(IDLE[Math.floor(Math.random() * IDLE.length)]);
          setReplay((k) => k + 1);
          nextIdle = now + 3000 + Math.random() * 2500;
        }
        if (now > until) {
          phase = "takeoff";
          until = now + 260;
          setFacingRight(to.x >= from.x);
          setMode("takeoff");
        }
      } else if (phase === "takeoff") {
        if (now > until) {
          phase = "flying";
          t0 = now;
          setMode("flying");
        }
      } else if (phase === "flying") {
        const p = Math.min((now - t0) / 1500, 1);
        const e = smooth(p);
        const cx = (from.x + to.x) / 2;
        const cy = Math.min(from.y, to.y) - 96;
        const u = 1 - e;
        place(u * u * from.x + 2 * u * e * cx + e * e * to.x, u * u * from.y + 2 * u * e * cy + e * e * to.y);
        setProgress(p);
        if (p >= 1) {
          at = 1 - at;
          phase = "landing";
          until = now + 480;
          setMode("landing");
        }
      } else if (now > until) {
        phase = "perched";
        until = now + between(PERCH_MS);
        nextIdle = now + 1200;
        setMode("perched");
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // `place` only reads refs and the size; it is stable enough for one run per geometry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tucOpen, still, wide, size]);

  if (tucOpen) return null;
  const open = () => setTucOpen(true);
  const [branch, button] = spots(wide);
  return (
    <div className="pointer-events-none fixed right-0 z-30 transition-[bottom] duration-300" style={{ width: wide ? W : NARROW, height: H, bottom: lift }}>
      <Branch />
      <button
        type="button"
        onClick={open}
        aria-label="Perguntar ao Tuc"
        className={`pointer-events-auto absolute bottom-2 left-2 flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-mata font-semibold text-white shadow-lg transition-colors hover:bg-folha active:scale-95 max-sm:h-12 max-sm:w-12 sm:w-44 ${focusRing}`}
        style={{ top: button.y }}
      >
        <MessageCircle className="size-5" aria-hidden />
        <span className="max-sm:hidden">Perguntar ao Tuc</span>
      </button>
      <div
        ref={body}
        onClick={open}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        aria-hidden="true"
        className="pointer-events-auto absolute top-0 left-0 cursor-pointer will-change-transform"
        style={{ width: size, height: size, transform: `translate(${start.x - size / 2}px, ${branch.y - size + FEET}px)` }}
      >
        <div style={{ transform: facingRight ? undefined : "scaleX(-1)" }}>
          <TucAnimatedRig mode={mode} idleBehavior={idle} lookOffset={{ x: 0, y: 0 }} flightProgress={progress} isHovered={hovered} sizePx={size} replayKey={replay} />
        </div>
      </div>
    </div>
  );
}
