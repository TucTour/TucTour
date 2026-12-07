"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// Two effects modelled on Magic UI's Hyper Text and Number Ticker, rewritten without `motion`:
// the final value is always what the server renders and what a screen reader hears.

const QUERY = "(prefers-reduced-motion: reduce)";
const reducedMotion = () => window.matchMedia(QUERY).matches;
const watchMotion = (notify: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", notify);
  return () => m.removeEventListener("change", notify);
};

/** Calls `step(0..1)` every frame for `ms`; returns the cancel function. */
function tween(ms: number, step: (t: number) => void) {
  const start = performance.now();
  let id = 0;
  const tick = (now: number) => {
    const t = Math.min((now - start) / ms, 1);
    step(t);
    if (t < 1) id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const noise = (ch: string) => {
  const set = ch === ch.toUpperCase() ? LOWER.toUpperCase() : LOWER;
  return set[Math.floor(Math.random() * set.length)];
};

/** Text that decodes left to right on load. Keeps its case, fonts and final size (no layout shift). */
export function ScrambleText({ children, duration = 900, delay = 0 }: { children: string; duration?: number; delay?: number }) {
  const [shown, setShown] = useState(children);
  useEffect(() => {
    if (reducedMotion()) return;
    let cancel = () => {};
    const wait = setTimeout(() => {
      cancel = tween(duration, (t) => {
        const settled = t * children.length;
        setShown([...children].map((ch, i) => (i < settled || !/\p{L}/u.test(ch) ? ch : noise(ch))).join(""));
      });
    }, delay);
    return () => {
      clearTimeout(wait);
      cancel();
    };
  }, [children, duration, delay]);
  return (
    <span className="relative inline-block">
      {/* The real text reserves the size and is what assistive tech reads; the overlay is the show. */}
      <span className="opacity-0">{children}</span>
      <span aria-hidden className="absolute inset-0">{shown}</span>
    </span>
  );
}

/** A number that counts up when it scrolls into view and glides to its new value when it changes. */
export function CountUp({ value, format, duration = 900 }: { value: number; format: (n: number) => string; duration?: number }) {
  const still = useSyncExternalStore(watchMotion, reducedMotion, () => false);
  const [shown, setShown] = useState(value);
  const box = useRef<HTMLSpanElement>(null);
  const last = useRef(value); // what is on screen right now
  const seen = useRef(false); // the first reveal already happened

  useEffect(() => {
    if (still) return;
    let cancel = () => {};
    const go = () => {
      const from = seen.current ? last.current : 0;
      seen.current = true;
      cancel = tween(duration, (t) => {
        const v = from + (value - from) * (1 - (1 - t) ** 3);
        last.current = v;
        setShown(v);
      });
    };
    if (seen.current) {
      go();
      return () => cancel();
    }
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      go();
    });
    if (box.current) io.observe(box.current);
    return () => {
      io.disconnect();
      cancel();
    };
  }, [value, duration, still]);

  return (
    <span ref={box} className="tabular-nums">
      <span aria-hidden>{format(still ? value : shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
