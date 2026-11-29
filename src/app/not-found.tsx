import type { CSSProperties } from "react";
import Link from "next/link";

import { Cabecalho } from "@/components/cabecalho";
import { Logo } from "@/components/logo";
import { Rodape } from "@/components/rodape";
import { Button } from "@/components/ui/button";
import { CAMINHO_DO_ESPECIALISTA } from "@/lib/site";

/** Página "não encontrada" em português, com o menu do site e caminhos para continuar. */
export default function PaginaNaoEncontrada() {
  return (
    <>
      <Cabecalho />
      <main className="flex flex-1 flex-col items-center justify-center bg-fundo px-4 py-24 text-center">
        <div className="mx-auto max-w-xl">
          <div className="entra" style={{ "--atraso": "0ms" } as CSSProperties}>
            <Logo formato="quadrada" tamanho="grande" decorativa className="mx-auto rounded-2xl shadow-md" />
          </div>
          <h1
            className="entra mt-5 font-titulo text-3xl font-semibold text-marinho sm:text-4xl"
            style={{ "--atraso": "120ms" } as CSSProperties}
          >
            Não encontramos esta página
          </h1>
          <p
            className="entra mt-2 text-lg text-marinho-suave"
            style={{ "--atraso": "200ms" } as CSSProperties}
          >
            O endereço pode ter mudado ou estar digitado errado. Que tal voltar para o início ou ver as dicas por
            destino?
          </p>
          <div
            className="entra mt-6 flex flex-wrap justify-center gap-3"
            style={{ "--atraso": "280ms" } as CSSProperties}
          >
          <Button asChild variant="acao" size="grande">
            <Link href="/">Ir para o início</Link>
          </Button>
          <Button asChild variant="contorno" size="grande">
            <Link href={CAMINHO_DO_ESPECIALISTA}>Ver dicas por destino</Link>
          </Button>
          </div>
        </div>
      </main>
      <Rodape />
    </>
  );
}
