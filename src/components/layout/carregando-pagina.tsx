import type { CSSProperties } from "react";

/** Tela de espera alinhada ao visual da home (Suspense das rotas). */
export function CarregandoPagina({ texto }: { texto: string }) {
  return (
    <main className="flex min-h-[50vh] flex-1 flex-col items-center justify-center bg-fundo px-4">
      <p
        className="entra text-lg font-semibold text-marinho"
        style={{ "--atraso": "0ms" } as CSSProperties}
      >
        {texto}
      </p>
    </main>
  );
}