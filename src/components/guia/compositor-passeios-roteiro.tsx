"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus, Sparkles } from "lucide-react";

import { PainelDuploCorteJp } from "@/components/fechamento/painel-duplo-corte-jp";
import { Button } from "@/components/ui/button";
import { PrecoDorPasseio } from "@/components/guia/preco-dor-passeio";
import { useCompositorPasseiosOpcional } from "@/components/guia/contexto-compositor-passeios";
import {
  LIMITE_PASSEIOS_ROTEIRO,
  resumoEconomiaCompositor,
  simularTotalDoRoteiro,
  filtrarIdsPasseiosDoPolo,
} from "@/lib/compositor-passeios";
import { cidadeUsaSeedTarifarioJp, classificarDegrauTarifario } from "@/lib/engenharia-tarifaria-jp";
import { listarPasseiosDoPolo } from "@/lib/guias-demo";
import { descreverEsforco } from "@/lib/motor-roteiro";
import type { EntradaDoRoteiro } from "@/lib/motor-roteiro";
import { formatarMoeda } from "@/lib/precos";
import { montarEnderecoDoRoteiroComPatch } from "@/lib/parametros-roteiro";
import { cn } from "@/lib/utils";

type ModoCompositor = "pagina-guia" | "resultado";
type LayoutCompositor = "completo" | "barra-vendas";

type Propriedades = {
  modo: ModoCompositor;
  layout?: LayoutCompositor;
  poloId: string;
  nomeDoGuia?: string;
  guiaHandle?: string;
  guiaId?: string;
  /** Seleção controlada (tela de resultado) ou contexto na página do guia. */
  passeioIds?: string[];
  aoMudarPasseios?: (ids: string[]) => void;
  entradaRoteiro?: EntradaDoRoteiro | null;
  textoDosParametros?: string;
};

/*
  O turista marca passeio a passeio, vê a escada avulso → combo → VIP
  e sente na hora quanto deixaria de pagar em relação à agência.
*/
export function CompositorPasseiosRoteiro({
  modo,
  layout = "completo",
  poloId,
  nomeDoGuia,
  guiaHandle,
  guiaId,
  passeioIds: passeioIdsControlados,
  aoMudarPasseios,
  entradaRoteiro,
  textoDosParametros,
}: Propriedades) {
  const router = useRouter();
  const contexto = useCompositorPasseiosOpcional();
  const [atualizando, setAtualizando] = useState(false);

  const ids = passeioIdsControlados ?? contexto?.passeioIds ?? entradaRoteiro?.passeioIdsPreferidos ?? [];

  const catalogo = useMemo(() => listarPasseiosDoPolo(poloId), [poloId]);
  const idsValidos = useMemo(() => filtrarIdsPasseiosDoPolo(poloId, ids), [poloId, ids]);
  const viaLinkDaBio = Boolean(guiaHandle ?? entradaRoteiro?.anfitriao);
  const usaJp = cidadeUsaSeedTarifarioJp(null, poloId);

  const totalMotor = useMemo(() => {
    if (!entradaRoteiro || idsValidos.length === 0) return undefined;
    return simularTotalDoRoteiro(
      { ...entradaRoteiro, passeioIdsPreferidos: idsValidos },
      idsValidos,
    ) ?? undefined;
  }, [entradaRoteiro, idsValidos]);

  const degrauAtivo = classificarDegrauTarifario(Math.max(1, idsValidos.length));

  const { exibicao, rotuloDegrau } = resumoEconomiaCompositor({
    poloId,
    quantidadePasseios: idsValidos.length,
    viaLinkDaBio,
    passeioIds: idsValidos,
    totalMotor,
    entrada: entradaRoteiro ?? null,
  });

  function alternar(id: string) {
    if (passeioIdsControlados && aoMudarPasseios) {
      const proximo = idsValidos.includes(id)
        ? idsValidos.filter((item) => item !== id)
        : idsValidos.length >= LIMITE_PASSEIOS_ROTEIRO
          ? idsValidos
          : [...idsValidos, id];
      aoMudarPasseios(filtrarIdsPasseiosDoPolo(poloId, proximo));
      return;
    }
    contexto?.alternarPasseio(id);
  }

  function aplicarNoRoteiro() {
    if (!entradaRoteiro || !textoDosParametros || idsValidos.length === 0) return;
    setAtualizando(true);
    const destino = montarEnderecoDoRoteiroComPatch(textoDosParametros, {
      passeioIds: idsValidos,
    });
    router.push(destino);
    setAtualizando(false);
  }

  const titulo =
    modo === "pagina-guia"
      ? `Escolha os dias de passeio${nomeDoGuia ? ` com ${nomeDoGuia}` : ""}`
      : "Ajuste seu pacote sobre o cronograma";

  const barraVendas = modo === "resultado" && layout === "barra-vendas";

  const listaPasseiosCompacta = (
    <ul className={cn("grid gap-2", barraVendas ? "grid-cols-1" : "gap-3 sm:grid-cols-2")}>
      {catalogo.map((passeio) => {
        const selecionado = idsValidos.includes(passeio.id);
        const bloqueado = !selecionado && idsValidos.length >= LIMITE_PASSEIOS_ROTEIRO;

        if (barraVendas) {
          return (
            <li key={passeio.id}>
              <button
                type="button"
                disabled={bloqueado}
                onClick={() => alternar(passeio.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm transition-colors",
                  selecionado
                    ? "border-menta bg-menta-claro/80 ring-1 ring-menta"
                    : "border-borda bg-white hover:border-menta/50",
                  bloqueado && "cursor-not-allowed opacity-50",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    selecionado ? "bg-marinho text-white" : "bg-fundo text-marinho-suave",
                  )}
                  aria-hidden
                >
                  {selecionado ? <Check className="size-4" /> : <Plus className="size-4" />}
                </span>
                <span className="min-w-0 flex-1 font-semibold text-marinho">
                  {passeio.titulo.split(" - ")[0]}
                </span>
              </button>
            </li>
          );
        }

        const esforco = descreverEsforco(passeio.nivelEsforco);

        return (
          <li key={passeio.id}>
            <button
              type="button"
              disabled={bloqueado}
              onClick={() => alternar(passeio.id)}
              className={cn(
                "cartao-solar-interativo flex h-full w-full flex-col overflow-hidden text-left transition-transform",
                selecionado && "ring-2 ring-menta",
                bloqueado && "cursor-not-allowed opacity-55",
                modo === "pagina-guia" && "bg-white text-marinho",
              )}
            >
              <div className="relative aspect-[16/9] w-full bg-marinho/5">
                <Image
                  src={passeio.fotos[0]}
                  alt=""
                  fill
                  sizes="320px"
                  className="object-cover"
                />
                <span
                  className={cn(
                    "absolute right-3 top-3 flex size-8 items-center justify-center rounded-full shadow",
                    selecionado ? "bg-menta text-marinho" : "bg-white/95 text-marinho-suave",
                  )}
                  aria-hidden
                >
                  {selecionado ? <Check className="size-5" /> : <Plus className="size-5" />}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-extrabold text-marinho">{passeio.titulo.split(" - ")[0]}</h3>
                <p
                  className={cn(
                    "mt-1 inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-bold",
                    esforco.cor === "alto" && "bg-coral-claro text-coral-escuro",
                    esforco.cor === "medio" && "bg-fundo text-marinho ring-1 ring-borda",
                    esforco.cor === "leve" && "bg-menta-claro text-menta-escuro",
                  )}
                >
                  {esforco.rotulo}
                </p>
                {usaJp && (
                  <PrecoDorPasseio
                    passeioId={passeio.id}
                    viaLinkDaBio={viaLinkDaBio}
                    degrau={degrauAtivo}
                    ehDoAnfitriao={Boolean(guiaId && passeio.guiaId === guiaId)}
                    compacto
                    className="mt-3"
                  />
                )}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );

  const colunaEconomia = (
    <>
      {!barraVendas && <h3 className="text-lg font-extrabold text-marinho">Sua escada de economia</h3>}
      {idsValidos.length === 0 ? (
        <p className="mt-3 text-sm text-marinho-suave">
          {barraVendas
            ? "Marque mais passeios para ver o total cair (até 5 dias)."
            : "Toque nos passeios ao lado para ver o total cair. Com 4 dias no mesmo pacote em João Pessoa, o Passaporte VIP isenta os adicionais de quinta e fim de semana."}
        </p>
      ) : (
        <>
          {usaJp && exibicao && (
            <PainelDuploCorteJp
              quantidadeDias={idsValidos.length}
              viaLinkDaBio={viaLinkDaBio}
              totalMotor={totalMotor ?? exibicao.totalExibido}
              passeioIds={idsValidos}
              className={barraVendas ? "mt-0" : "mt-3"}
            />
          )}
          {!usaJp && totalMotor != null && (
            <p className="mt-3 text-3xl font-extrabold text-marinho">{formatarMoeda(totalMotor)}</p>
          )}
          {!barraVendas && exibicao && exibicao.economiaSobreAgencias > 0 && (
            <p className="mt-3 rounded-xl bg-menta-claro px-3 py-2 text-xs font-semibold leading-relaxed text-marinho">
              Você deixa de pagar{" "}
              <strong>{formatarMoeda(exibicao.economiaSobreAgencias)}</strong> em relação à soma de referência das
              agências ({formatarMoeda(exibicao.tarifaAgenciasReferencia)}).
            </p>
          )}
        </>
      )}

      {modo === "pagina-guia" && (
        <p className="mt-4 text-xs text-marinho-suave">
          Depois das datas no formulário acima, montamos o cronograma com maré e descanso — com estes passeios já
          pré-selecionados.
        </p>
      )}

      {modo === "resultado" && idsValidos.length > 0 && textoDosParametros && (
        <Button
          type="button"
          variant="conversao"
          size={barraVendas ? "padrao" : "grande"}
          className="mt-4 w-full"
          disabled={atualizando}
          onClick={aplicarNoRoteiro}
        >
          {atualizando ? <Loader2 className="animate-spin" /> : null}
          Recalcular cronograma
        </Button>
      )}
    </>
  );

  return (
    <section
      id="compositor-passeios"
      aria-labelledby="titulo-compositor-passeios"
      className={cn(
        "scroll-mt-24",
        modo === "pagina-guia"
          ? "border-t border-white/10 bg-marinho pt-10 text-white"
          : barraVendas
            ? ""
            : "mt-8",
      )}
    >
      <div
        className={cn(
          modo === "pagina-guia" ? "mx-auto max-w-6xl px-4 sm:px-6" : "",
          barraVendas && "cartao-solar rounded-2xl p-4 ring-1 ring-borda",
        )}
      >
        <header className={cn(modo === "resultado" && !barraVendas && "rounded-2xl bg-dourado/15 p-4 ring-1 ring-dourado/35")}>
          <p
            className={cn(
              "flex items-center gap-2 text-sm font-bold uppercase tracking-wide",
              modo === "pagina-guia" ? "text-menta" : "text-marinho",
            )}
          >
            <Sparkles className="size-4" aria-hidden />
            Componha o pacote
          </p>
          <h2
            id="titulo-compositor-passeios"
            className={cn(
              "mt-1 font-titulo font-semibold text-marinho",
              barraVendas ? "text-lg" : "text-2xl sm:text-3xl",
              modo === "pagina-guia" && "text-white",
            )}
          >
            {titulo}
          </h2>
          {!barraVendas && (
            <p
              className={cn(
                "mt-2 max-w-2xl text-sm leading-relaxed",
                modo === "pagina-guia" ? "text-white/85" : "text-marinho-suave",
              )}
            >
              Marque até {LIMITE_PASSEIOS_ROTEIRO} passeios. Quanto mais dias você fecha no mesmo roteiro, mais o preço cai:
              avulso → combo → Passaporte VIP. A gente mostra o que você{" "}
              <strong className="font-extrabold">deixaria de pagar</strong> se comprasse solto ou na agência.
            </p>
          )}
          {barraVendas && (
            <p className="mt-1 text-xs leading-relaxed text-marinho-suave">
              Inclua ou tire dias — o total e o Passaporte VIP atualizam na hora.
            </p>
          )}
          {idsValidos.length > 0 && (
            <p className={cn("mt-2 text-sm font-semibold", modo === "pagina-guia" ? "text-menta" : "text-menta-escuro")}>
              Degrau ativo: {rotuloDegrau} · {idsValidos.length}{" "}
              {idsValidos.length === 1 ? "dia escolhido" : "dias escolhidos"}
            </p>
          )}
        </header>

        {barraVendas ? (
          <div className="mt-4 space-y-4">
            {colunaEconomia}
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-marinho-suave">
                Passeios do pacote ({idsValidos.length}/{LIMITE_PASSEIOS_ROTEIRO})
              </p>
              <div className="mt-2">{listaPasseiosCompacta}</div>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.85fr]">
            {listaPasseiosCompacta}
            <aside
              className={cn(
                "rounded-2xl p-4 sm:p-5",
                modo === "pagina-guia" ? "bg-white text-marinho shadow-lg" : "bg-white ring-1 ring-borda",
              )}
            >
              {colunaEconomia}
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}