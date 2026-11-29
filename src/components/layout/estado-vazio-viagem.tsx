import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { Cabecalho } from "@/components/cabecalho";
import { Rodape } from "@/components/rodape";
import { Button } from "@/components/ui/button";

/*
  Estado vazio padronizado (roteiro, fechamento, reserva) — mesma voz e animação da home.
*/

type Propriedades = {
  emoji: string;
  titulo: string;
  descricao: ReactNode;
  rotuloBotao?: string;
  destinoBotao?: string;
  comRodape?: boolean;
};

export function EstadoVazioViagem({
  emoji,
  titulo,
  descricao,
  rotuloBotao = "Montar meu roteiro",
  destinoBotao = "/#planejar",
  comRodape = true,
}: Propriedades) {
  return (
    <>
      <Cabecalho />
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <p className="entra text-5xl" aria-hidden style={{ "--atraso": "0ms" } as CSSProperties}>
          {emoji}
        </p>
        <h1
          className="entra mt-4 font-titulo text-3xl font-semibold text-marinho sm:text-4xl"
          style={{ "--atraso": "100ms" } as CSSProperties}
        >
          {titulo}
        </h1>
        <p
          className="entra mt-3 text-lg leading-relaxed text-marinho-suave"
          style={{ "--atraso": "180ms" } as CSSProperties}
        >
          {descricao}
        </p>
        <div className="entra mt-8" style={{ "--atraso": "260ms" } as CSSProperties}>
          <Button asChild variant="conversao" size="grande" className="aperta-no-clique">
            <Link href={destinoBotao}>{rotuloBotao}</Link>
          </Button>
        </div>
      </main>
      {comRodape && <Rodape />}
    </>
  );
}