"use client";

import { animate, useMotionValue, type PanInfo } from "motion/react";
import { deslize } from "@/lib/motion/tokens";

const REACH = 64; // how far the photo follows the finger, in pixels
const THRESHOLD = 60;

/**
 * Turning pages with a finger: `x` moves what should follow it, `onSwipe` gets 1 (forward) or -1. Touch and pen
 * only, so selecting text with the mouse never turns the page; buttons and arrow keys remain the other ways.
 */
export function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const x = useMotionValue(0);
  return {
    x,
    pan: {
      onPan: (e: PointerEvent, { offset }: PanInfo) => {
        if (e.pointerType !== "mouse") x.set(Math.max(-REACH, Math.min(REACH, offset.x * 0.4)));
      },
      onPanEnd: (e: PointerEvent, { offset }: PanInfo) => {
        if (e.pointerType === "mouse") return;
        animate(x, 0, deslize);
        if (Math.abs(offset.x) > THRESHOLD && Math.abs(offset.x) > Math.abs(offset.y)) onSwipe(offset.x < 0 ? 1 : -1);
      },
    },
  };
}
