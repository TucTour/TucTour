import Link from "next/link";
import { PageCover, coverTitle } from "@/components/hybrid/cover";
import { buttonClass } from "@/components/hybrid/button-style";

export default function PaginaNaoEncontrada() {
  return (
    <main className="flex-1 text-center">
      <PageCover>
        <h1 className={`mx-auto ${coverTitle}`}>Não encontramos esta página</h1>
        <p className="mt-3">O endereço pode ter mudado ou estar digitado errado.</p>
      </PageCover>
      <p className="py-12">
        <Link href="/viajometro" className={buttonClass("hot")}>Ir para o Viajômetro</Link>
      </p>
    </main>
  );
}
