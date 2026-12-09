"use client";

import * as m from "motion/react-m";
import type { ComponentProps, ReactNode } from "react";
import { deslize } from "@/lib/motion/tokens";

/**
 * Content that comes in from the side you are heading to: 1 from the right, -1 from the left. Give it a new `key`
 * for each page. At 0 (first paint) it just appears, so nothing is hidden while the page loads.
 */
export function SlideIn({ direction, children, ...rest }: { direction: number; children: ReactNode } & Pick<ComponentProps<"div">, "className" | "aria-live">) {
  return (
    <m.div initial={direction ? { opacity: 0, x: 48 * direction } : false} animate={{ opacity: 1, x: 0 }} transition={deslize} {...rest}>
      {children}
    </m.div>
  );
}
