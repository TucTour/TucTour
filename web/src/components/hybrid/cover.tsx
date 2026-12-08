import type { ReactNode } from "react";

/** The blue azulejo band that opens a screen, closed by the tile frieze. */
export function PageCover({ children, width = "max-w-6xl" }: { children: ReactNode; width?: string }) {
  return (
    <>
      <div className="azulejo-claro bg-anil text-white">
        <div className={`mx-auto px-4 py-6 lg:py-9 ${width}`}>{children}</div>
      </div>
      <div aria-hidden className="azulejo-faixa" />
    </>
  );
}

/** The cover's headline and the line above it. */
export const coverTitle = "font-titulo mt-2 max-w-3xl text-3xl leading-[1.08] font-semibold text-balance sm:text-5xl";
export const kicker = "text-sm font-semibold text-sol";
