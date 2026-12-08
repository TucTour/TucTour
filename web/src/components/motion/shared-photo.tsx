import { ViewTransition, type ReactNode } from "react";

/**
 * A destination photo that travels between screens: the same `id` on both sides makes the browser
 * morph one into the other. Where there is no View Transitions support, the page just changes.
 */
export function SharedPhoto({ id, children }: { id: string; children: ReactNode }) {
  return (
    <ViewTransition name={`foto-${id}`} share="foto" default="none">
      {children}
    </ViewTransition>
  );
}
