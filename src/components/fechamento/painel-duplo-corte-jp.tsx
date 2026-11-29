"use client";

import { Sparkles } from "lucide-react";

import { formatarMoeda } from "@/lib/precos";
import { montarExibicaoDuploCorteJp, sugerirQuartoDiaPassaporteJp } from "@/lib/engenharia-tarifaria-jp";
import { cn } from "@/lib/utils";

type Propriedades = {
  quantidadeDias: number;
  viaLinkDaBio: boolean;
  totalMotor: number;
  /** IDs dos passeios no roteiro (ordem dos dias) — escada avulso/combo/VIP do catálogo. */
  passeioIds?: string[];
  className?: string;
};

/*
  Duplo corte do Passaporte VIP (SPEC §3.7.3) — valores do seed joao-pessoa-pb.
*/
export function PainelDuploCorteJp({ quantidadeDias, viaLinkDaBio, totalMotor, passeioIds, className }: Propriedades) {
  const exibicao = montarExibicaoDuploCorteJp({
    quantidadePasseios: quantidadeDias,
    viaLinkDaBio,
    totalMotorAtivo: totalMotor,
    passeioIdsRoteiro: passeioIds,
  });
  const sugestaoQuarto = quantidadeDias === 3 ? sugerirQuartoDiaPassaporteJp(passeioIds ?? []) : null;

  return (
    <section
      aria-labelledby="titulo-duplo-corte-jp"
      className={cn("rounded-2xl bg-dourado/15 p-4 ring-1 ring-dourado/40", className)}
    >
      <h3 id="titulo-duplo-corte-jp" className="flex items-center gap-2 text-sm font-extrabold text-marinho">
        <Sparkles className="size-4 text-dourado" aria-hidden />
        Passaporte VIP — economia real
      </h3>

      <ul className="mt-3 space-y-1 text-sm text-marinho-suave">
        {exibicao.tarifaAvulsaRiscada !== null && (
          <li>
            <span className="line-through">{formatarMoeda(exibicao.tarifaAvulsaRiscada)}</span>
            <span className="sr-only"> valor avulso riscado</span>
            <span className="ml-2 text-xs">
              ({exibicao.quantidadePasseios} passeio{exibicao.quantidadePasseios === 1 ? "" : "s"} avulsos)
            </span>
          </li>
        )}
        {exibicao.tarifaComboRiscada !== null && (
          <li>
            <span className="line-through">{formatarMoeda(exibicao.tarifaComboRiscada)}</span>
            <span className="sr-only"> combo parcial riscado</span>
            <span className="ml-2 text-xs">(combo {exibicao.quantidadePasseios} dias)</span>
          </li>
        )}
        <li className="text-lg font-extrabold text-marinho">{formatarMoeda(exibicao.totalExibido)}</li>
      </ul>

      {exibicao.quantidadePasseios >= 4 && (
        <p className="mt-2 text-xs leading-relaxed text-marinho">
          Você economiza{" "}
          <strong>{formatarMoeda(exibicao.economiaSobreAvulso)}</strong> em relação ao avulso e{" "}
          <strong>{formatarMoeda(exibicao.economiaSobreAgencias)}</strong> em relação à média de agências (
          {formatarMoeda(exibicao.tarifaAgenciasReferencia)}).
        </p>
      )}

      {exibicao.mostrarGatilhoQuartoPasseio && (
        <p
          className="mt-3 animate-pulse rounded-xl bg-white px-3 py-2 text-xs font-semibold leading-relaxed text-marinho ring-1 ring-menta/40"
          role="status"
        >
          Adicione o 4º passeio
          {sugestaoQuarto ? ` (${sugestaoQuarto.tour.shortTitle}, avulso ${formatarMoeda(exibicao.catamaraAvulsoReferencia)})` : ` (avulso ${formatarMoeda(exibicao.catamaraAvulsoReferencia)})`}{" "}
          para ativar
          o Passaporte VIP e pague apenas{" "}
          <strong>
            {formatarMoeda(
              viaLinkDaBio ? exibicao.margemBioQuartoPasseio : exibicao.margemPortalQuartoPasseio,
            )}
          </strong>{" "}
          {viaLinkDaBio ? "pelo Link da Bio do Guia" : "no Portal"} pelo 4º dia completo do casal!
        </p>
      )}
    </section>
  );
}