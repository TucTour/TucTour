"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

type VarianteTrilho = "hero" | "claro";

type Propriedades = {
  children: ReactNode;
  ariaLabel: string;
  className?: string;
  classNameTrilho?: string;
  variante?: VarianteTrilho;
};

/*
  Carrossel horizontal: rolagem no dedo no mobile; setas nas bordas no desktop;
  barra de rolagem discreta só em telas pequenas.
*/
export function TrilhoHorizontalModerno({
  children,
  ariaLabel,
  className,
  classNameTrilho,
  variante = "claro",
}: Propriedades) {
  const trilhoRef = useRef<HTMLDivElement>(null);
  const [podeEsquerda, definirPodeEsquerda] = useState(false);
  const [podeDireita, definirPodeDireita] = useState(true);

  const atualizarSetas = useCallback(() => {
    const trilho = trilhoRef.current;
    if (!trilho) return;
    definirPodeEsquerda(trilho.scrollLeft > 6);
    definirPodeDireita(trilho.scrollLeft + trilho.clientWidth < trilho.scrollWidth - 6);
  }, []);

  useEffect(() => {
    const trilho = trilhoRef.current;
    if (!trilho) return;
    atualizarSetas();
    trilho.addEventListener("scroll", atualizarSetas, { passive: true });
    const observador = new ResizeObserver(atualizarSetas);
    observador.observe(trilho);
    return () => {
      trilho.removeEventListener("scroll", atualizarSetas);
      observador.disconnect();
    };
  }, [atualizarSetas, children]);

  function rolar(direcao: -1 | 1) {
    const trilho = trilhoRef.current;
    if (!trilho) return;
    const passo = Math.min(trilho.clientWidth * 0.82, 360);
    trilho.scrollBy({ left: direcao * passo, behavior: "smooth" });
  }

  const estiloBotao =
    variante === "hero"
      ? "border border-white/10 bg-white/10 text-white shadow-none backdrop-blur-xl hover:bg-white/20 focus-visible:ring-white/80"
      : "border border-borda bg-white text-marinho shadow-md hover:bg-menta-claro focus-visible:ring-menta";

  const corFade =
    variante === "hero" ? "from-black/35 via-black/10" : "from-fundo";

  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r to-transparent sm:w-12",
          variante === "hero" ? "from-black/40" : corFade,
          !podeEsquerda && "opacity-0",
        )}
        aria-hidden
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l to-transparent sm:w-12",
          variante === "hero" ? "from-black/40" : corFade,
          !podeDireita && "opacity-0",
        )}
        aria-hidden
      />

      <button
        type="button"
        onClick={() => rolar(-1)}
        aria-label="Ver itens anteriores"
        className={cn(
          "aperta-no-clique absolute left-0 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:flex",
          estiloBotao,
          variante === "hero" ? "focus-visible:ring-offset-marinho" : "focus-visible:ring-offset-fundo",
          !podeEsquerda && "pointer-events-none opacity-0",
        )}
      >
        <ChevronLeft className="size-5" aria-hidden />
      </button>

      <button
        type="button"
        onClick={() => rolar(1)}
        aria-label="Ver próximos itens"
        className={cn(
          "aperta-no-clique absolute right-0 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:flex",
          estiloBotao,
          variante === "hero" ? "focus-visible:ring-offset-marinho" : "focus-visible:ring-offset-fundo",
          !podeDireita && "pointer-events-none opacity-0",
        )}
      >
        <ChevronRight className="size-5" aria-hidden />
      </button>

      <div
        ref={trilhoRef}
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        className={cn(
          "trilho-moderno flex scroll-smooth snap-x snap-mandatory overflow-x-auto overscroll-x-contain touch-pan-x",
          variante === "claro" && "trilho-gesto",
          classNameTrilho,
        )}
      >
        {children}
      </div>
    </div>
  );
}