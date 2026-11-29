import Link from "next/link";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

/*
  Cabeçalho fixo no topo, limpo e com bastante espaço em branco.
  Os itens "extras" só aparecem em telas largas (lg), para o menu nunca ficar apertado.
*/
export function Cabecalho() {
  const itensDoMenu = [
    { rotulo: "Viajômetro", endereco: "/", extra: false },
    { rotulo: "Destinos", endereco: "/guias#destinos", extra: false },
    { rotulo: "Como funciona", endereco: "/guias#como-funciona", extra: false },
    { rotulo: "Nosso cuidado", endereco: "/guias#cuidado", extra: false },
    { rotulo: "Planejador inteligente", endereco: "/planejador-inteligente", extra: true },
    { rotulo: "Embaixadores", endereco: "/embaixadores", extra: true },
    { rotulo: "Sou guia", endereco: "/guias#guias", extra: false },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-borda bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Bora Viajar! - página inicial" className="shrink-0 whitespace-nowrap">
          <Logo decorativa prioridade />
        </Link>

        <nav aria-label="Menu principal" className="hidden items-center gap-5 md:flex">
          {itensDoMenu.map((item) => (
            <Link
              key={item.endereco}
              href={item.endereco}
              className={`whitespace-nowrap text-sm font-semibold text-marinho transition-colors hover:text-menta-escuro ${
                item.extra ? "hidden lg:inline" : ""
              }`}
            >
              {item.rotulo}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {/* Em telas médias o item "Sou guia" já está no menu; este botão cobre as telas pequenas. */}
          <Button asChild variant="contorno" size="pequeno" className="hidden whitespace-nowrap sm:inline-flex md:hidden">
            <Link href="/guias#guias">Sou guia de turismo</Link>
          </Button>
          <Button asChild variant="acao" size="pequeno" className="whitespace-nowrap">
            <Link href="/">Explorar Viajômetro</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
