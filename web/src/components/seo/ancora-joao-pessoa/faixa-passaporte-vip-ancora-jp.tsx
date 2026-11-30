import Link from "next/link";
import { Sparkles, TrendingDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  PACOTE_DEMONSTRACAO_4_DIAS,
  listarToursCatalogoTarifarioJp,
  montarExibicaoDuploCorteJp,
  obterPasseiosPacoteDemonstracaoJp,
} from "@/lib/engenharia-tarifaria-jp";
import { formatarMoeda } from "@/lib/precos";
import { CAMINHO_PLANEJADOR_INTELIGENTE } from "@/lib/site";

/** Faixa do Passaporte VIP e duplo corte (SPEC §3.7.3) na âncora de João Pessoa. */
export function FaixaPassaporteVipAncoraJp() {
  const exibicao = montarExibicaoDuploCorteJp({
    quantidadePasseios: 4,
    viaLinkDaBio: false,
    totalMotorPassaporteVip: PACOTE_DEMONSTRACAO_4_DIAS.vipPassportPortalSumBRL,
  });
  const passeiosPacote4d = obterPasseiosPacoteDemonstracaoJp();
  const catalogoCompleto = listarToursCatalogoTarifarioJp();

  return (
    <section aria-labelledby="titulo-passaporte-jp" className="border-t border-borda bg-menta-claro py-12 sm:py-16">
      <div className="area-conteudo">
        <h2 id="titulo-passaporte-jp" className="font-titulo text-xl font-bold text-marinho sm:text-2xl">
          Passaporte VIP — 4 dias com economia real
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-marinho-suave">
          Preços vêm do catálogo oficial de João Pessoa (fonte única do projeto). O turista vê o avulso riscado, o combo
          parcial e o valor destravado no fechamento.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="cartao-solar p-5 sm:p-6">
            <p className="flex items-center gap-2 text-sm font-extrabold text-marinho">
              <Sparkles className="size-4 text-dourado" aria-hidden />
              Duplo corte (casal)
            </p>
            <ul className="mt-3 space-y-1 text-sm text-marinho-suave">
              <li>
                <span className="line-through">{formatarMoeda(exibicao.tarifaAvulsaRiscada ?? 0)}</span>
                <span className="ml-2 text-xs">4 passeios avulsos</span>
              </li>
              <li>
                <span className="line-through">{formatarMoeda(exibicao.tarifaComboRiscada ?? 0)}</span>
                <span className="ml-2 text-xs">combo parcial</span>
              </li>
              <li className="text-2xl font-extrabold text-marinho">{formatarMoeda(exibicao.totalExibido)}</li>
            </ul>
            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-marinho">
              <TrendingDown className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
              Economia de {formatarMoeda(exibicao.economiaSobreAvulso)} sobre o avulso e{" "}
              {formatarMoeda(exibicao.economiaSobreAgencias)} frente à média das agências (
              {formatarMoeda(exibicao.tarifaAgenciasReferencia)}).
            </p>
          </div>

          <ol className="cartao-solar divide-y divide-borda p-0 text-sm">
            {passeiosPacote4d.map((passeio) => (
              <li key={passeio.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="font-semibold text-marinho">{passeio.shortTitle}</span>
                <span className="shrink-0 text-right text-marinho-suave">
                  avulso {formatarMoeda(passeio.pricingCoupleBRL.standaloneAvulsoPrice)} · combo{" "}
                  {formatarMoeda(passeio.pricingCoupleBRL.comboPartialPrice)} · VIP{" "}
                  {formatarMoeda(passeio.pricingCoupleBRL.vipPassportPortal22)}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div id="catalogo-tarifario-jp" className="scroll-mt-28">
        <h3 className="mt-10 text-lg font-extrabold text-marinho">Catálogo oficial — casal (preços do seed)</h3>
        <p className="mt-1 max-w-2xl text-sm text-marinho-suave">
          Cada passeio tem tarifa avulsa, combo parcial e fatia do Passaporte VIP. O motor de roteiro usa estes valores
          para 1–3 dias (avulso/combo) e a partir do 4º dia (VIP).
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl ring-1 ring-borda">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-fundo text-xs font-extrabold uppercase tracking-wide text-marinho-suave">
              <tr>
                <th className="px-4 py-3">Passeio</th>
                <th className="px-4 py-3">Avulso</th>
                <th className="px-4 py-3">Combo</th>
                <th className="px-4 py-3">VIP portal</th>
                <th className="px-4 py-3">Agência ref.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borda bg-white">
              {catalogoCompleto.map((passeio) => (
                <tr key={passeio.id}>
                  <td className="px-4 py-3 font-semibold text-marinho">{passeio.shortTitle}</td>
                  <td className="px-4 py-3 text-marinho-suave">
                    {formatarMoeda(passeio.pricingCoupleBRL.standaloneAvulsoPrice)}
                  </td>
                  <td className="px-4 py-3 text-marinho-suave">
                    {formatarMoeda(passeio.pricingCoupleBRL.comboPartialPrice)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-marinho">
                    {formatarMoeda(passeio.pricingCoupleBRL.vipPassportPortal22)}
                  </td>
                  <td className="px-4 py-3 text-marinho-suave line-through decoration-marinho/30">
                    {formatarMoeda(passeio.pricingCoupleBRL.traditionalAgencyAnchor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>

        <Button asChild variant="conversao" size="grande" className="mt-6 w-full sm:w-auto">
          <Link href={`${CAMINHO_PLANEJADOR_INTELIGENTE}?polo=joao-pessoa-pb&cidade=joao-pessoa-pb`}>
            Montar meu roteiro de 4 dias
          </Link>
        </Button>
      </div>
    </section>
  );
}