"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { encaixe } from "@/lib/motion/tokens";

/** A list item that is laid like a tile the first time it scrolls into view. */
export function TileReveal({ order, className, children }: { order: number; className?: string; children: ReactNode }) {
  return (
    <m.li
      initial={{ opacity: 0, rotateY: -70, scale: 0.92 }}
      whileInView={{ opacity: 1, rotateY: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ ...encaixe, delay: order * 0.06 }}
      className={className}
    >
      {children}
    </m.li>
  );
}
