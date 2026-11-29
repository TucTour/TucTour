import Link from "next/link";
import { Sparkles } from "lucide-react";

import { SeloStatusMes } from "@/components/planejador/selo-status-mes";
import { Button } from "@/components/ui/button";

type MesResumo = {
  nome: string;
  status: "gold" | "mid" | "low";
  badge: string;
  verdict: string;
  price: string;
};

type Propriedades = {
  cidade: string;
  ano: number;
  mes: MesResumo;
  poloLegado?: string;
  dataIso?: string;
  /** Índice histórico de sol/água cristalina (Regra C5 — seed JP). */
  indiceAguaCristalinaPct?: number;
  alertaClimaSeed?: string;
};

/** Painel do mês clicado (equivalente ao “consenso” do Oráculo no HTML v6). */
export function PainelConsensoMes({
  cidade,
  ano,
  mes,
  poloLegado,
  dataIso,
  indiceAguaCristalinaPct,
  alertaClimaSeed,
}: Propriedades) {
  const checkin = dataIso ?? "";

  return (
    <div className="cartao-solar mt-4 flex flex-col gap-4 border-l-4 border-l-dourado bg-gradient-to-br from-white to-fundo p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-menta-escuro">
            Recomendação editorial — {mes.nome}/{ano} · {cidade}
          </span>
          <SeloStatusMes status={mes.status} rotulo={mes.badge} />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-marinho">{mes.verdict}</p>
        <p className="mt-1 text-xs text-marinho-suave">Tarifa sazonal: {mes.price}</p>
        {indiceAguaCristalinaPct !== undefined && (
          <p className="mt-2 text-xs leading-relaxed text-marinho">
            Índice histórico de sol e água cristalina:{" "}
            <strong>
              {indiceAguaCristalinaPct.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%
            </strong>
            . Inclui o Selo Seguro Climático Bora Viajar! no checkout.
            {alertaClimaSeed ? ` ${alertaClimaSeed}` : null}
          </p>
        )}
      </div>
      {poloLegado && (
        <Button asChild variant="conversao" size="grande" className="shrink-0">
          <Link
            href={`/roteiro?polo=${encodeURIComponent(poloLegado)}&checkin=${checkin}&mes=${mes.nome}`}
            className="inline-flex items-center gap-2"
          >
            <Sparkles className="size-4" aria-hidden />
            Personalizar roteiro para {mes.nome}
          </Link>
        </Button>
      )}
    </div>
  );
}