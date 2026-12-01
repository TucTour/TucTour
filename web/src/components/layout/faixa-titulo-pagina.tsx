import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
  Faixa de título das páginas internas (mesmo ritmo da home: rótulo em menta,
  título em Fraunces, entrada suave). Alinha com tasteskill / Doctoralia solar.
*/

const LARGURAS = {
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
} as const;

type Propriedades = {
  rotulo: string;
  titulo: ReactNode;
  descricao?: ReactNode;
  /** Fundo da faixa: menta-claro (padrão do portal), branco ou marinho. */
  tom?: "menta" | "branco" | "marinho";
  idTitulo?: string;
  /** Conteúdo acima do rótulo (voltar, trilha). */
  acima?: ReactNode;
  /** Chips, metadados ou avisos logo abaixo do título. */
  abaixo?: ReactNode;
  largura?: keyof typeof LARGURAS;
  className?: string;
};

export function FaixaTituloPagina({
  rotulo,
  titulo,
  descricao,
  tom = "menta",
  idTitulo,
  acima,
  abaixo,
  largura = "6xl",
  className,
}: Propriedades) {
  const fundo =
    tom === "menta" ? "bg-menta-claro" : tom === "marinho" ? "bg-marinho text-white" : "bg-white";
  const rotuloCor =
    tom === "marinho" ? "text-menta" : "text-menta-escuro";
  const tituloCor = tom === "marinho" ? "text-white" : "text-marinho";
  const descricaoCor = tom === "marinho" ? "text-white/85" : "text-marinho-suave";

  return (
    <section className={cn(fundo, className)}>
      <div className={cn("mx-auto px-4 py-10 sm:px-6 sm:py-14", LARGURAS[largura])}>
        {acima && <div className="entra mb-4" style={{ "--atraso": "0ms" } as CSSProperties}>{acima}</div>}
        <p
          className={cn("entra text-sm font-bold uppercase tracking-wider", rotuloCor)}
          style={{ "--atraso": "80ms" } as CSSProperties}
        >
          {rotulo}
        </p>
        <h1
          id={idTitulo}
          className={cn(
            "entra mt-2 font-titulo text-4xl font-semibold leading-tight tracking-tight sm:text-5xl",
            tituloCor,
          )}
          style={{ "--atraso": "160ms" } as CSSProperties}
        >
          {titulo}
        </h1>
        {descricao && (
          <p
            className={cn("entra mt-4 max-w-2xl text-lg leading-relaxed", descricaoCor)}
            style={{ "--atraso": "240ms" } as CSSProperties}
          >
            {descricao}
          </p>
        )}
        {abaixo && (
          <div className="entra mt-6" style={{ "--atraso": "320ms" } as CSSProperties}>
            {abaixo}
          </div>
        )}
      </div>
    </section>
  );
}