import { CheckCircle2, Handshake, Landmark, UserRound } from "lucide-react";

import {
  calcularRepasses,
  repassesBatemComOTotal,
  type ExecutorSubstituto,
  type Reserva,
} from "@/lib/fechamento";
import { formatarMoeda } from "@/lib/precos";
import { cn } from "@/lib/utils";

/*
  QUADRO DO SPLIT (SPEC.md, Seção 3.1)
  Mostra de forma transparente para onde vai cada real do pagamento:
  - 100% do valor líquido para o guia que executa o passeio;
  - 8% de comissão passiva para o Guia Anfitrião nos dias de parceiros;
  - 14% (parceiros), 12% (dia do próprio anfitrião) ou 22% (portal) para a plataforma.
*/

type Propriedades = {
  reserva: Reserva;
  /** Dias que mudaram de guia depois da Substituição das 06:30. */
  substituicoes?: Record<number, ExecutorSubstituto | undefined>;
};

function formatarPercentual(parte: number, total: number): string {
  if (total <= 0) return "0%";
  return `${((parte / total) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}

export function QuadroDoSplit({ reserva, substituicoes = {} }: Propriedades) {
  const repasses = calcularRepasses(reserva, substituicoes);
  const confere = repassesBatemComOTotal(reserva, repasses);
  const viaLinkDaBio = reserva.origemVenda === "LINK_BIO_PRIVADO_GUIA";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-menta-claro p-4 text-sm leading-relaxed text-marinho ring-1 ring-menta/30">
        <p className="font-extrabold">Como o seu pagamento é dividido (split automático)</p>
        <ul className="mt-2 space-y-1.5">
          <li className="flex gap-2">
            <UserRound className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
            <span>
              <strong>100% do valor líquido</strong> de cada passeio vai para o guia que executa o dia. Nenhuma
              comissão é descontada dele.
            </span>
          </li>
          {viaLinkDaBio ? (
            <>
              <li className="flex gap-2">
                <Handshake className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                <span>
                  Nos dias de <strong>parceiros</strong> de {reserva.anfitriaoNome}: a taxa de 22% se divide em{" "}
                  <strong>8% de comissão de indicação para {reserva.anfitriaoNome}</strong> e{" "}
                  <strong>14% para a plataforma</strong>.
                </span>
              </li>
              <li className="flex gap-2">
                <Landmark className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                <span>
                  Nos dias em que o próprio {reserva.anfitriaoNome} executa, a taxa cai para{" "}
                  <strong>12%</strong>, toda para a plataforma.
                </span>
              </li>
            </>
          ) : (
            <li className="flex gap-2">
              <Landmark className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
              <span>
                A taxa de <strong>22%</strong> (tecnologia, seguro de substituição às 06:30 e roteiro inteligente)
                fica com a plataforma.
              </span>
            </li>
          )}
        </ul>
      </div>

      {/* Dia a dia */}
      <div className="overflow-x-auto rounded-2xl ring-1 ring-borda">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Divisão do pagamento dia a dia</caption>
          <thead className="bg-fundo text-xs uppercase tracking-wide text-marinho-suave">
            <tr>
              <th scope="col" className="px-4 py-3 font-bold">Dia</th>
              <th scope="col" className="px-4 py-3 font-bold">Guia executor</th>
              <th scope="col" className="px-4 py-3 text-right font-bold">Líquido (100%)</th>
              {viaLinkDaBio && <th scope="col" className="px-4 py-3 text-right font-bold">Anfitrião (8%)</th>}
              <th scope="col" className="px-4 py-3 text-right font-bold">Plataforma</th>
              <th scope="col" className="px-4 py-3 text-right font-bold">Total do dia</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borda bg-white">
            {reserva.itens.map((item) => {
              const executorSubstituto = substituicoes[item.numero];
              return (
                <tr key={item.numero}>
                  <td className="px-4 py-3 align-top">
                    <span className="font-bold text-marinho">Dia {item.numero}</span>
                    <span className="block text-xs text-marinho-suave">{item.passeioTitulo.split(" - ")[0]}</span>
                  </td>
                  <td className="px-4 py-3 align-top text-marinho">
                    {executorSubstituto ? executorSubstituto.nomeFantasia : item.guiaExecutorNome}
                    {executorSubstituto && (
                      <span className="block text-xs font-semibold text-coral">substituto às 06:30</span>
                    )}
                    {!executorSubstituto && item.ehDoAnfitriao && (
                      <span className="block text-xs text-marinho-suave">anfitrião (taxa 12%)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right align-top font-semibold text-marinho">
                    {formatarMoeda(item.valorLiquidoGuia)}
                  </td>
                  {viaLinkDaBio && (
                    <td className="px-4 py-3 text-right align-top text-marinho">
                      {item.comissao8pctAnfitriao > 0 ? formatarMoeda(item.comissao8pctAnfitriao) : "—"}
                    </td>
                  )}
                  <td className="px-4 py-3 text-right align-top text-marinho">{formatarMoeda(item.taxaPlataforma)}</td>
                  <td className="px-4 py-3 text-right align-top font-extrabold text-marinho">
                    {formatarMoeda(item.totalPagoTurista)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-menta-claro text-marinho">
            <tr>
              <th scope="row" colSpan={2} className="px-4 py-3 font-extrabold">Total</th>
              <td className="px-4 py-3 text-right font-extrabold">{formatarMoeda(reserva.valorLiquidoTotalGuias)}</td>
              {viaLinkDaBio && (
                <td className="px-4 py-3 text-right font-extrabold">{formatarMoeda(reserva.valorComissaoAnfitriao)}</td>
              )}
              <td className="px-4 py-3 text-right font-extrabold">{formatarMoeda(reserva.valorTaxaPlataforma)}</td>
              <td className="px-4 py-3 text-right text-base font-extrabold">
                {formatarMoeda(reserva.valorTotalPagoTurista)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Quem recebe */}
      <div>
        <h3 className="text-lg font-extrabold text-marinho">Quanto cai na conta de cada um</h3>
        <ul className="mt-3 space-y-3">
          {repasses.map((linha) => (
            <li key={linha.destinatarioId} className="rounded-2xl bg-white p-4 ring-1 ring-borda">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-extrabold text-marinho">{linha.nome}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-marinho-suave">{linha.explicacao}</p>
                </div>
                <p className="shrink-0 text-lg font-extrabold text-marinho">{formatarMoeda(linha.total)}</p>
              </div>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-fundo"
                role="img"
                aria-label={`${formatarPercentual(linha.total, reserva.valorTotalPagoTurista)} do total`}
              >
                <div
                  className={cn("h-full rounded-full", linha.papel === "plataforma" ? "bg-marinho" : "bg-menta")}
                  style={{ width: formatarPercentual(linha.total, reserva.valorTotalPagoTurista) }}
                />
              </div>
              <p className="mt-1 text-right text-xs text-marinho-suave">
                {formatarPercentual(linha.total, reserva.valorTotalPagoTurista)} do total pago
              </p>
            </li>
          ))}
        </ul>
        <p
          className={cn(
            "mt-3 flex items-center gap-2 rounded-xl p-3 text-sm font-semibold",
            confere ? "bg-menta-claro text-marinho" : "bg-coral-claro text-marinho",
          )}
        >
          <CheckCircle2 className={cn("size-5 shrink-0", confere ? "text-menta-escuro" : "text-coral")} aria-hidden />
          {confere
            ? `Conferência: a soma dos repasses é exatamente ${formatarMoeda(reserva.valorTotalPagoTurista)}, o que o turista paga. Nenhum centavo sobra ou falta.`
            : "Atenção: a soma dos repasses não bate com o total pago. Avise a equipe antes de cobrar."}
        </p>
      </div>
    </div>
  );
}
