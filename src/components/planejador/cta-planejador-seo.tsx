import Link from "next/link";
import { CalendarDays, Compass } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  SLUG_CIDADE_POR_POLO,
  buscarPoloMvpPorIdLegadoHome,
  buscarPoloMvpPorSlugCidade,
} from "@/lib/planejador-polos";
import { CAMINHO_PLANEJADOR_INTELIGENTE } from "@/lib/site";
import { resolveViajometroLinkForSeoDestination } from "@/lib/viajometro/seo-viajometro";

/*
  Banner nas páginas de SEO: leva o visitante direto ao Viajômetro do destino (ou home) e mantém atalho para o planejador.
*/
export function CtaPlanejadorSeo({ nomeDestino, assunto }: { nomeDestino: string; assunto: string }) {
  const chaveLegada = nomeDestino
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  const polo =
    buscarPoloMvpPorIdLegadoHome(chaveLegada) ??
    buscarPoloMvpPorSlugCidade(`${chaveLegada}-pb`) ??
    buscarPoloMvpPorSlugCidade(`${chaveLegada}-al`);

  const cidade = polo ? SLUG_CIDADE_POR_POLO[polo.id] : undefined;

  const parametros = new URLSearchParams();
  if (cidade) parametros.set("cidade", cidade);
  if (polo) parametros.set("polo", polo.id);
  if (assunto) parametros.set("vibe", assunto.slice(0, 48));

  const plannerHref = parametros.size
    ? `${CAMINHO_PLANEJADOR_INTELIGENTE}?${parametros}`
    : CAMINHO_PLANEJADOR_INTELIGENTE;

  const viajometro = resolveViajometroLinkForSeoDestination(nomeDestino);

  return (
    <aside className="cartao-solar-interativo flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-bold text-menta-escuro">
          <CalendarDays className="size-4" aria-hidden />
          TucTour | Viajômetro · Clima, Marés &amp; Orçamento
        </p>
        <h2 className="mt-1 font-titulo text-xl font-semibold text-marinho">
          {viajometro.isExactDestination
            ? `Quando ir para ${nomeDestino}? Veja o calendário dia a dia`
            : "Compare datas, clima e orçamento no Viajômetro"}
        </h2>
        <p className="mt-2 text-sm text-marinho-suave">
          Confira a nota de cada data, altura da maré em metros, eventos locais e simule quanto custa viajar saindo do
          seu aeroporto.
        </p>
        <p className="mt-2.5 text-xs font-semibold text-marinho-suave">
          <Link
            href={plannerHref}
            className="inline-flex items-center gap-1.5 text-menta-escuro hover:underline"
          >
            <Compass className="size-3.5" aria-hidden />
            Ou montar roteiro dia a dia com guia Cadastur no Planejador →
          </Link>
        </p>
      </div>
      <Button asChild variant="acao" size="grande" className="shrink-0">
        <Link href={viajometro.href}>
          {viajometro.isExactDestination ? `Abrir Viajômetro de ${nomeDestino}` : "Explorar Viajômetro"}
        </Link>
      </Button>
    </aside>
  );
}