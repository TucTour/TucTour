import { Lock } from "lucide-react";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

/*
  CABEÇALHO DO LINK DA BIO (MODO BLINDADO)
  Regra 1 do SPEC.md (Seção 3.1): é PROIBIDO exibir barra de busca ou links para
  outros guias. Por isso este cabeçalho NÃO tem menu de destinos e a logo não leva
  para a página inicial do portal.
*/
export function CabecalhoGuia({ nomeDoGuia }: { nomeDoGuia: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-borda bg-white/95 backdrop-blur">
      <p className="bg-dourado/25 px-4 py-1 text-center text-[11px] font-semibold text-marinho">
        Página de demonstração: guias, números e valores são fictícios
      </p>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo prioridade />
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-xs font-semibold text-marinho-suave sm:inline-flex">
            <Lock className="size-3.5 text-menta-escuro" aria-hidden />
            Atendimento exclusivo de {nomeDoGuia}
          </span>
          <Button asChild variant="conversao" size="pequeno">
            <a href="#planejar">Montar meu roteiro</a>
          </Button>
        </div>
      </div>
    </header>
  );
}
