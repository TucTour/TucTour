"use client";

import { useEffect, useRef, useState } from "react";

// A number ticker modelled on Magic UI's, rewritten without `motion`:
// the final value is always what the server renders and what a screen reader hears.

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

/** A number that counts up when it scrolls into view and glides to its new value when it changes. */
export function CountUp({ value, format, duration = 900 }: { value: number; format: (n: number) => string; duration?: number }) {
  const [shown, setShown] = useState(value);
  const box = useRef<HTMLSpanElement>(null);
  const last = useRef(value); // what is on screen right now
  const seen = useRef(false); // the first reveal already happened

  useEffect(() => {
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
  }, [value, duration]);

  return (
    <span ref={box} className="tabular-nums">
      <span aria-hidden>{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
