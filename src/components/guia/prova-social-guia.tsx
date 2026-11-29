import { MapPinCheck, ShieldCheck, Users } from "lucide-react";

import type { Guia } from "@/lib/guias-demo";

function formatarNumeroPt(valor: number): string {
  return valor.toLocaleString("pt-BR");
}

type ProvaSocialGuiaProps = {
  guia: Guia;
  /** Exibe passeios acumulados e índice — prévia de layout futuro. */
  mostrarMetricasFuturas?: boolean;
};

export function ProvaSocialGuia({
  guia,
  mostrarMetricasFuturas = true,
}: ProvaSocialGuiaProps) {
  const dados = guia.provaSocialDemonstracao;
  if (!dados?.pessoasPlanejaramNoMes) {
    return null;
  }

  const nome = guia.nomeFantasia;
  const pessoas = dados.pessoasPlanejaramNoMes;
  const passeios = dados.passeiosConcluidosPlataforma;
  const indice = dados.indiceConfiabilidadePublico;

  const idTitulo = "prova-social-guia-titulo";

  const sujeito = pessoas === 1 ? "pessoa" : "pessoas";
  const verbo = pessoas === 1 ? "planejou" : "planejaram";

  return (
    <div
      className="mt-2 mx-auto w-full max-w-md sm:mx-0"
      aria-labelledby={idTitulo}
    >
      <div className="rounded-2xl border border-white/25 bg-white/12 px-2.5 py-2 shadow-sm backdrop-blur-md">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-white ring-1 ring-white/20"
            aria-hidden
          >
            <Users className="h-3.5 w-3.5 text-menta" strokeWidth={2.25} />
          </span>
          <div className="min-w-0 text-center sm:text-left">
            <p
              id={idTitulo}
              className="text-[13px] font-semibold leading-tight text-white drop-shadow-sm sm:text-sm"
            >
              <span className="font-bold tabular-nums tracking-tight">
                {formatarNumeroPt(pessoas)}
              </span>{" "}
              {sujeito} {verbo} passeio com{" "}
              <span className="whitespace-nowrap">{nome}</span> neste mês
            </p>
          </div>
        </div>

        {mostrarMetricasFuturas && (passeios != null || indice != null) && (
          <ul
            className="mt-1.5 flex flex-col items-center gap-1 border-t border-white/15 pt-1.5 sm:flex-row sm:flex-wrap sm:items-start sm:gap-x-3 sm:gap-y-0.5"
            aria-label="Histórico na plataforma"
          >
            {passeios != null && passeios > 0 && (
              <li className="flex max-w-full items-center gap-1.5 text-left text-[11px] leading-tight text-white/90">
                <MapPinCheck
                  className="h-3 w-3 shrink-0 text-menta"
                  strokeWidth={2.25}
                  aria-hidden
                />
                <span>
                  <span className="font-bold tabular-nums text-white">
                    {formatarNumeroPt(passeios)}
                  </span>{" "}
                  passeios já realizados via Bora Viajar!
                </span>
              </li>
            )}
            {indice != null && indice > 0 && (
              <li className="flex max-w-full items-center gap-1.5 text-left text-[11px] leading-tight text-white/90">
                <ShieldCheck
                  className="h-3 w-3 shrink-0 text-menta"
                  strokeWidth={2.25}
                  aria-hidden
                />
                <span>
                  Índice de confiabilidade{" "}
                  <span className="font-bold tabular-nums text-white">{indice}/100</span>
                </span>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}