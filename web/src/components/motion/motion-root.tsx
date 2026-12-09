"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { encaixe } from "@/lib/motion/tokens";

// Layout and gesture code arrives after the page; until then things simply appear in place.
const features = () => import("./features").then((m) => m.default);

/** Motion for the whole app. `never`: the effects do not follow the system's reduced-motion setting (DESIGN.md). */
export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="never" transition={encaixe}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
