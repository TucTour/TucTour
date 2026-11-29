import { Tag } from "lucide-react";

import { compararCanais, formatarMoeda } from "@/lib/precos";
import { cn } from "@/lib/utils";

/*
  LINHA DISCRETA DE VANTAGEM DO LINK DA BIO (SPEC.md, Seção 3.1, item 3)

  Só aparece quando o turista entrou pelo Link da Bio de um guia. Mostra quanto o MESMO roteiro
  sairia no portal público e quanto ele economiza por comprar pelo link do guia.
  No portal, esta linha não existe: o turista nunca vê o preço do link de outro guia.
  Os dois valores vêm de `compararCanais`, que chama as mesmas regras de cada dia (precos.ts).
*/

type DiaDaConta = {
  divisao: { valorLiquidoGuia: number };
  ehDoAnfitriao: boolean;
};

export function LinhaDeVantagemDaBio({
  dias,
  nomeDoAnfitriao,
  viaLinkDaBio,
  className,
}: {
  dias: DiaDaConta[];
  /** Nome do dono do Link da Bio. Sem nome (portal), a linha não aparece. */
  nomeDoAnfitriao: string | null;
  /** Verdadeiro só quando a URL traz canal=bio (entrou pelo Link da Bio do guia). */
  viaLinkDaBio: boolean;
  className?: string;
}) {
  if (!viaLinkDaBio || !nomeDoAnfitriao) return null;

  const comparacao = compararCanais(
    dias.map((dia) => ({ valorLiquido: dia.divisao.valorLiquidoGuia, ehDoAnfitriao: dia.ehDoAnfitriao })),
  );
  if (comparacao.vantagemDoLinkDaBio <= 0) return null;

  return (
    <p
      className={cn("flex gap-2 text-xs leading-relaxed text-marinho-suave", className)}
      data-testid="vantagem-da-bio"
    >
      <Tag className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
      <span>
        Pelo link de {nomeDoAnfitriao} você economiza{" "}
        <strong className="text-marinho">{formatarMoeda(comparacao.vantagemDoLinkDaBio)}</strong>: este mesmo
        roteiro, comprado no portal, sairia por{" "}
        <strong className="text-marinho">{formatarMoeda(comparacao.portal.totalPagoTurista)}</strong>.
      </span>
    </p>
  );
}
