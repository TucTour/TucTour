import { Building2, TrendingDown } from "lucide-react";

import { precosDeDorDoPasseio } from "@/lib/compositor-passeios";
import type { DegrauTarifario } from "@/lib/engenharia-tarifaria-jp";
import { formatarMoeda } from "@/lib/precos";
import { cn } from "@/lib/utils";

type Propriedades = {
  passeioId: string;
  viaLinkDaBio: boolean;
  degrau: DegrauTarifario;
  ehDoAnfitriao: boolean;
  compacto?: boolean;
  className?: string;
};

/*
  Referências riscadas sempre acima do preço que o turista paga no degrau ativo (seed + motor).
*/
export function PrecoDorPasseio({
  passeioId,
  viaLinkDaBio,
  degrau,
  ehDoAnfitriao,
  compacto,
  className,
}: Propriedades) {
  const dor = precosDeDorDoPasseio(passeioId, { viaLinkDaBio, degrau, ehDoAnfitriao });
  if (!dor) return null;

  const economia = Math.max(0, dor.agenciaUnitario - dor.pagoUnitario);

  if (compacto) {
    return (
      <div className={cn("text-xs leading-snug", className)}>
        <p className="text-marinho-suave">
          {dor.agenciaUnitario > dor.pagoUnitario && (
            <>
              <span className="line-through decoration-coral/60">{formatarMoeda(dor.agenciaUnitario)}</span>
              <span className="sr-only"> preço médio em agência</span>
            </>
          )}
          {dor.riscarAvulso && (
            <>
              <span className="mx-1 text-marinho/40">·</span>
              <span className="line-through">{formatarMoeda(dor.avulsoUnitario)}</span>
              <span className="sr-only"> somando avulso</span>
            </>
          )}
          {dor.riscarCombo && (
            <>
              <span className="mx-1 text-marinho/40">·</span>
              <span className="line-through">{formatarMoeda(dor.comboUnitario)}</span>
              <span className="sr-only"> combo parcial</span>
            </>
          )}
        </p>
        <p className="mt-0.5 font-extrabold text-marinho">{formatarMoeda(dor.pagoUnitario)}</p>
      </div>
    );
  }

  return (
    <div aria-label="Comparativo de preços" className={cn("rounded-xl bg-fundo/80 p-3 ring-1 ring-borda", className)}>
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-marinho-suave">
        <Building2 className="size-3.5" aria-hidden />
        Economia de {formatarMoeda(economia)} frente à agência
      </p>
      <ul className="mt-2 space-y-0.5 text-sm">
        {dor.agenciaUnitario > dor.pagoUnitario && (
          <li className="flex items-center justify-between gap-2 text-marinho-suave">
            <span>Média agências</span>
            <span className="line-through decoration-coral/50">{formatarMoeda(dor.agenciaUnitario)}</span>
          </li>
        )}
        {dor.riscarAvulso && (
          <li className="flex items-center justify-between gap-2 text-marinho-suave">
            <span>Se fosse avulso</span>
            <span className="line-through">{formatarMoeda(dor.avulsoUnitario)}</span>
          </li>
        )}
        {dor.riscarCombo && (
          <li className="flex items-center justify-between gap-2 text-marinho-suave">
            <span>Combo parcial</span>
            <span className="line-through">{formatarMoeda(dor.comboUnitario)}</span>
          </li>
        )}
        <li className="flex items-center justify-between gap-2 font-extrabold text-marinho">
          <span className="flex items-center gap-1">
            <TrendingDown className="size-4 text-menta-escuro" aria-hidden />
            Você paga agora
          </span>
          <span>{formatarMoeda(dor.pagoUnitario)}</span>
        </li>
      </ul>
    </div>
  );
}