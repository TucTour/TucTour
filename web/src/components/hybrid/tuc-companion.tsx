"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { byId } from "@/lib/tuc/catalog";
import { onTucReaction, type Reaction } from "@/lib/tuc/reactions";
import { useTrip } from "./state";
import { focusRing } from "./ui";
import { TucAnimatedRig, type TucCharacterVariant, type TucIdleBehavior, type TucRigMode } from "./tuc-rig";
import { chapterFor, destinationOf, type Chapter, type Company } from "./tuc-story";

const FEET = 9; // the toes sink a little into what he stands on (at full size)
const TOP_SAFE = 150; // below the sticky header and the journey stepper, whole bird included
const IDLE: TucIdleBehavior[] = ["look_at_user", "scratch_beak", "chirp", "wing_warmup", "proud_tail", "calm"];
/** Things on the page Tuc can land on. It is all he has: where none has free air above it, he stays out of sight. */
const PERCHES = "main h1, main h2, main h3, main p, main article, main button, main select, main form, main table, main a, main img, footer p, footer a";
/** Anything a bird must not cover: text, controls and content images. */
const CONTENT = "a, button, input, select, textarea, label, summary, video, svg, [role='button']";

interface P { x: number; y: number }
type Phase = "perched" | "takeoff" | "flying" | "landing";
interface Surface { x: number; y: number; left: number; right: number }
type Target = { el: HTMLElement; fx: number; text: boolean };

interface Member { variant: TucCharacterVariant; scale: number; off: number; delay: number; weave: number }
/** Who flies with Tuc: the Tuca on a couple trip, the Tuca and two chicks on a family trip. */
const CREW: Record<Company, Member[]> = {
  solo: [],
  casal: [{ variant: "tuca", scale: 1, off: 66, delay: 380, weave: 26 }],
  familia: [
    { variant: "tuca", scale: 1, off: 66, delay: 380, weave: 26 },
    { variant: "chick", scale: 0.62, off: 128, delay: 560, weave: 16 },
    { variant: "chick", scale: 0.62, off: 168, delay: 740, weave: 12 },
  ],
};

interface Bird {
  phase: Phase;
  until: number;
  t0: number;
  dur: number;
  from: P;
  pos: P;
  target: Target | null; // null: nowhere to stand, so he is not on screen
  pending: { at: number; target: Target } | null;
  facingRight: boolean;
  progress: { current: number };
  el: HTMLDivElement | null;
  inner: HTMLDivElement | null;
}

/** Pages of the story already told in this visit; survives the panel closing and the scenery changing. */
const told = new Set<string>();
let refocus = false;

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
const newBird = (progress: { current: number }): Bird => ({ phase: "perched", until: 0, t0: 0, dur: 1400, from: { x: 0, y: 0 }, pos: { x: 0, y: 0 }, target: null, pending: null, facingRight: false, progress, el: null, inner: null });

const hasOwnText = (el: Element) => [...el.childNodes].some((n) => n.nodeType === 3 && !!n.textContent?.trim());

/** True when something a bird must not stand on or cover is at this point. */
function blocked(x: number, y: number): boolean {
  const hit = document.elementFromPoint(x, y);
  if (!hit || hit.closest("[data-tuc-skip]")) return false;
  if (hit.closest(CONTENT) || hasOwnText(hit)) return true;
  // A content image is in the way; a full-screen background photo is not.
  const img = hit.closest("img");
  if (img) {
    const r = img.getBoundingClientRect();
    return r.width * r.height < innerWidth * innerHeight * 0.4;
  }
  return false;
}

/** True when a box of this size, at this place, would sit on text, controls or a content image. */
function covers(left: number, top: number, width: number, height: number): boolean {
  for (const fx of [0.02, 0.25, 0.5, 0.75, 0.98]) for (const fy of [0.05, 0.5, 0.95]) if (blocked(left + width * fx, top + height * fy)) return true;
  return false;
}

/**
 * Where the group's feet go for a target, or null when it is not a place to land: out of view, hidden,
 * covered by something else, not wide enough for everyone, or with text or controls where the birds would stand.
 */
function surfaceOf(t: Target | null, span: number, size: number): Surface | null {
  if (!t) return null;
  const el = t.el;
  if (!el.isConnected || el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false) return null;
  let r = el.getBoundingClientRect();
  if (t.text) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = range.getBoundingClientRect();
    if (text.width > 0) r = text; // a title is only as wide as its words
  }
  if (r.width < span + 70 || r.top < TOP_SAFE || r.top > innerHeight - 70) return null;
  const left = Math.max(r.left, 24) + 12;
  const right = Math.min(r.right, innerWidth - 24) - 12;
  const x = left + (right - left - span) * t.fx;
  if (x < left || x + span > right) return null;
  const y = r.top;
  // The feet must rest on this element (not under a header or an overlay) and the body must have free air above.
  for (const px of span ? [x, x + span] : [x]) {
    const feet = document.elementFromPoint(px, y + 3);
    if (!feet || !(el.contains(feet) || feet.closest("[data-tuc-skip]"))) return null;
  }
  // Free air where the bodies are: at the feet's side edges just above the toes, and mid-body in the middle.
  for (const [px, dy] of [[x - 10, 14], [x + span + 10, 14], [x + span / 2, 14], [x + span / 2, size * 0.55]]) if (blocked(px, y - dy)) return null;
  return { x, y, left, right };
}

function pickTarget(current: Target | null, span: number, size: number): Target | null {
  const els = [...document.querySelectorAll<HTMLElement>(PERCHES)].filter((el) => !el.closest("[data-tuc-skip]") && current?.el !== el);
  for (let i = els.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [els[i], els[j]] = [els[j], els[i]]; }
  const options: Target[] = [];
  for (const el of els) { // shuffled; stops at the fifth good spot
    const r = el.getBoundingClientRect();
    if (r.top < TOP_SAFE || r.top > innerHeight - 70) continue;
    const text = /^(H[123]|P)$/.test(el.tagName);
    for (let k = 0; k < 3; k++) {
      const t: Target = { el, fx: rand(0, 1), text };
      if (surfaceOf(t, span, size)) { options.push(t); break; }
    }
    if (options.length >= 5) break;
  }
  return options.length ? options[Math.floor(Math.random() * options.length)] : null;
}

function Stage({ company, chapter, city }: { company: Company; chapter: Chapter | null; city: string | null }) {
  const { setTucOpen, askScene } = useTrip();
  const wide = useMedia("(min-width: 640px)", true);
  const size = wide ? 60 : 40; // a companion on the page, not its subject
  const k = size / 84;
  const crew = useMemo(() => CREW[company].map((m) => ({ ...m, off: m.off * k })), [company, k]);
  const span = crew.length ? crew[crew.length - 1].off : 0;
  const count = 1 + crew.length;
  const [modes, setModes] = useState<TucRigMode[]>(() => Array(count).fill("perched"));
  const [idles, setIdles] = useState<TucIdleBehavior[]>(() => Array(count).fill("calm"));
  const [replay, setReplay] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [progress] = useState(() => Array.from({ length: 4 }, () => ({ current: 0 })));
  const birds = useRef<Bird[]>(progress.map(newBird));
  const bubbleEl = useRef<HTMLDivElement>(null);
  const queued = useRef<{ line: string; at: number } | null>(null);
  const reaction = useRef<Reaction | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const wantFocus = useRef(false);

  // A new page of the story queues one short line, once per visit.
  useEffect(() => {
    if (chapter && !told.has(chapter.key)) {
      told.add(chapter.key);
      // On a narrow screen the greeting would sit on top of the home filters and months, the first things used there.
      if (chapter.key.startsWith("home:") && matchMedia("(max-width: 1023px)").matches) return;
      queued.current = { line: chapter.line, at: performance.now() + 900 };
    }
  }, [chapter]);

  // What the traveller just did is answered at once, ahead of the page's story.
  useEffect(() => onTucReaction((next) => { reaction.current = next; }), []);

  // Coming back from the conversation, focus returns to Tuc instead of vanishing with him.
  useEffect(() => {
    wantFocus.current = refocus;
    refocus = false;
  }, []);

  // The game loop: perched -> takeoff -> flying -> landing -> perched, on places that can really hold them.
  useEffect(() => {
    const all = birds.current.slice(0, count);
    const tuc = all[0];
    const set = (i: number, m: TucRigMode) => setModes((cur) => (cur[i] === m ? cur : cur.map((x, k) => (k === i ? m : x))));
    const now0 = performance.now();
    for (const b of all) { b.phase = "perched"; b.target = null; b.pending = null; }
    let nextDepart = now0 + 4500;
    let nextIdle = now0 + 2200;
    let nextSearch = 0;
    let nextHeart = 0;
    let bubbleUntil = 0;
    let answering = false; // the line on show answers something the traveller just did
    let heartId = 0;
    let raf = 0;
    const sizeOf = (i: number) => (i === 0 ? size : Math.round(size * crew[i - 1].scale));

    const tick = (now: number) => {
      let lead = surfaceOf(tuc.target, span, size);
      // Not on screen, or standing on something that scrolled away: appear on a free spot, without a flight.
      if (!lead && tuc.phase === "perched" && !tuc.pending && !tuc.target && now >= nextSearch) {
        nextSearch = now + 300;
        const target = pickTarget(tuc.target, span, size);
        for (const b of all) { b.target = target; b.phase = "perched"; b.pending = null; }
        lead = surfaceOf(target, span, size);
        if (lead) nextDepart = now + rand(5000, 9000);
      }
      all.forEach((b, i) => {
        const m = i ? crew[i - 1] : null;
        const sf = i === 0 ? lead : surfaceOf(b.target, span, size);
        const dest: P | null = sf ? { x: sf.x + (m ? m.off : 0), y: sf.y } : null;
        if (b.pending && now >= b.pending.at && b.phase === "perched") {
          b.target = b.pending.target;
          b.pending = null;
          b.phase = "takeoff";
          b.until = now + 260;
          const next = surfaceOf(b.target, span, size);
          if (next) b.facingRight = next.x + (m ? m.off : 0) >= b.pos.x;
          set(i, "takeoff");
        } else if (b.phase === "perched") {
          if (dest) b.pos = dest;
        } else if (b.phase === "takeoff") {
          if (now >= b.until) {
            b.phase = "flying";
            b.t0 = now;
            b.from = { ...b.pos };
            const to = dest ?? b.pos;
            b.dur = Math.min(Math.max(Math.hypot(to.x - b.from.x, to.y - b.from.y) * 2, 900), 1800);
            set(i, "flying");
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
            y: u * u * b.from.y + 2 * u * e * cy + e * e * to.y + (m ? Math.sin(p * Math.PI * 4 + i) * m.weave * Math.sin(p * Math.PI) : 0),
          };
          b.progress.current = p;
          b.facingRight = to.x >= b.from.x;
          if (p >= 1) {
            b.phase = "landing";
            b.until = now + 480;
            set(i, "landing");
          }
        } else if (now >= b.until) {
          b.phase = "perched";
          set(i, "perched");
          if (i === 0) { nextDepart = now + (crew.length ? rand(5000, 8000) : rand(7000, 12000)); nextIdle = now + 1200; }
        }
        // Perched together, the group faces each other: Tuc towards the others, the others towards Tuc.
        if (b.phase === "perched" && crew.length) b.facingRight = !m;
        if (b.el) {
          const s = sizeOf(i);
          // Perched with nothing under his feet he would hang fixed on the screen: hide instead.
          b.el.style.visibility = b.phase !== "perched" || dest ? "visible" : "hidden";
          b.el.style.transform = `translate(${(b.pos.x - s / 2).toFixed(1)}px, ${(b.pos.y - s + FEET * (s / 84)).toFixed(1)}px)`;
        }
        if (b.inner) b.inner.style.transform = b.facingRight ? "" : "scaleX(-1)";
      });

      // The button only becomes focusable once Tuc is on screen (he starts hidden until placed).
      if (wantFocus.current && button.current && tuc.el?.style.visibility === "visible") { wantFocus.current = false; button.current.focus(); }

      if (tuc.phase === "perched") {
        if (now > nextIdle) {
          const pick = (): TucIdleBehavior => IDLE[Math.floor(Math.random() * IDLE.length)];
          setIdles(all.map(pick));
          setReplay((k) => k + 1);
          nextIdle = now + rand(3000, 5500);
        }
        // Leave when the time is up, or when what he stands on stopped being a place to stand.
        if (tuc.target && (now > nextDepart || !lead) && !tuc.pending && !document.querySelector('[role="dialog"]')) {
          const target = pickTarget(tuc.target, span, size);
          if (target) all.forEach((b, i) => { b.pending = { at: now + (i ? crew[i - 1].delay : 0), target }; });
          else if (!lead) for (const b of all) b.target = null;
          nextDepart = now + (target ? 20000 : 3000);
        }
      }

      const mate = all[1];
      if (mate && lead && tuc.phase === "perched" && mate.phase === "perched" && now > nextHeart) {
        nextHeart = now + 2300;
        setHearts((cur) => [...cur.slice(-2), { id: ++heartId, x: (tuc.pos.x + mate.pos.x) / 2, y: tuc.pos.y - size + 8 }]);
      }

      // A reaction does not wait for Tuc to land: it is said, with a gesture, as soon as it happens.
      if (reaction.current) {
        const { line, gesture } = reaction.current;
        reaction.current = null;
        queued.current = null;
        setBubble(`Tuc: ${line}`);
        answering = true;
        bubbleUntil = now + 6000;
        setIdles(all.map(() => gesture));
        setReplay((k) => k + 1);
        nextIdle = now + 3000;
      }

      // One short line per page, when Tuc is settled; it fades by itself.
      if (queued.current && now >= queued.current.at && lead && tuc.phase === "perched") {
        setBubble(queued.current.line);
        answering = false;
        bubbleUntil = now + 7000;
        queued.current = null;
      }
      if (bubbleUntil && now > bubbleUntil) { bubbleUntil = 0; setBubble(null); }
      if (bubbleEl.current) {
        const { offsetWidth: w, offsetHeight: h } = bubbleEl.current;
        const x = Math.min(Math.max(tuc.pos.x, 150), innerWidth - 150);
        const mid = tuc.pos.y - size / 2 - h / 2;
        // Above his head, under his feet, or beside the group: the first place that covers nothing. With none, it
        // stays faded rather than hidden, so screen readers still hear it.
        const spots: [number, number][] = [
          [x - w / 2, tuc.pos.y - size - 6 - h],
          [x - w / 2, tuc.pos.y + 8],
          [tuc.pos.x + span + size / 2 + 6, mid],
          [tuc.pos.x - size / 2 - 6 - w, mid],
        ];
        const spot = spots.find(([left, top]) => top >= TOP_SAFE - 30 && top + h <= innerHeight && left >= 8 && left + w <= innerWidth - 8 && !covers(left, top, w, h));
        const beside = spot && (tuc.phase !== "perched" || lead);
        // An answer has to be seen: with no free air by the bird it goes to the foot of the screen.
        const [left, top] = beside ? spot : answering ? [(innerWidth - w) / 2, innerHeight - h - 88] : spots[0];
        bubbleEl.current.style.opacity = beside || answering ? "1" : "0";
        bubbleEl.current.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [company, count, span, crew, wide, size]);

  const open = () => {
    refocus = true;
    if (city) askScene(city, null);
    setTucOpen(true);
  };
  const bird = (i: number, variant: TucCharacterVariant, s: number) => (
    <div
      key={`${variant}${i}`}
      ref={(el) => { birds.current[i].el = el; }}
      aria-hidden={i ? true : undefined}
      className="pointer-events-none absolute top-0 left-0 will-change-transform"
      style={{ width: s, height: s, visibility: "hidden" }}
    >
      <div ref={(el) => { birds.current[i].inner = el; }}>
        <TucAnimatedRig mode={modes[i] ?? "perched"} idleBehavior={idles[i] ?? "calm"} progressRef={progress[i]} sizePx={s} replayKey={replay} variant={variant} />
      </div>
      {i === 0 && (
        <button ref={button} type="button" onClick={open} aria-label="Conversar com o Tuc" title="Conversar com o Tuc" className={`pointer-events-auto absolute top-[22%] left-[26%] h-[62%] w-[48%] cursor-pointer rounded-full ${focusRing}`} />
      )}
    </div>
  );

  return (
    <div data-tuc-skip className="pointer-events-none fixed inset-0 z-30 print:hidden">
      {crew.map((m, k) => bird(k + 1, m.variant, Math.round(size * m.scale))).reverse()}
      {bird(0, "tuc", size)}
      {hearts.map((h) => (
        <Heart key={h.id} aria-hidden fill="currentColor" className="tuc-coracao absolute size-4 text-urucum" style={{ left: h.x, top: h.y }} onAnimationEnd={() => setHearts((cur) => cur.filter((x) => x.id !== h.id))} />
      ))}
      <div ref={bubbleEl} role="status" className="absolute top-0 left-0 w-max max-w-[min(13rem,calc(100vw-2rem))]">
        {bubble && <p className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-mata shadow-lg ring-1 ring-mata/10">{bubble}</p>}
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
  const picking = path === "/viajometro" || path.startsWith("/viajometro/destinos");
  // The group follows the traveller's company: on the home form and the destination list it is the chosen profile; on a city, only where the city fits it best.
  const company: Company = (picking || (d && d.fit[prefs.profile] === 3)) && (prefs.profile === "casal" || prefs.profile === "familia") ? prefs.profile : "solo";
  const step = id ? (steps[id] ?? 0) : 0;
  const chapter = useMemo(() => chapterFor(path, step, company), [path, step, company]);
  if (tucOpen) return null;
  return <Stage key={company} company={company} chapter={chapter} city={d?.id ?? null} />;
}
