import { CloudSun } from "lucide-react";

import { obterIndiceClimaAguaJoaoPessoa } from "@/lib/engenharia-tarifaria-jp";

type Propriedades = {
  mesCalendario: number;
  className?: string;
};

/** Selo Seguro Climático + índice histórico (SPEC §3.7.4 / Regra C5). */
export function SeloClimaAguaJp({ mesCalendario, className }: Propriedades) {
  const clima = obterIndiceClimaAguaJoaoPessoa(mesCalendario);
  return (
    <p
      className={`flex gap-2 rounded-xl bg-fundo px-3 py-2 text-xs leading-relaxed text-marinho ring-1 ring-borda ${className ?? ""}`}
    >
      <CloudSun className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
      <span>
        <strong className="text-marinho">Selo Seguro Climático Bora Viajar!</strong> incluído — índice histórico de sol e
        água cristalina em {clima.monthName}:{" "}
        <strong>{clima.clearWaterProbabilityPct.toLocaleString("pt-BR")}%</strong>. {clima.weatherAlertCopy}
      </span>
    </p>
  );
}