"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Pause, Play } from "lucide-react";

import { TrilhoHorizontalModerno } from "@/components/ui/trilho-horizontal-moderno";
import { usePlanejador } from "@/components/planejador-contexto";
import { cn } from "@/lib/utils";
import { useMovimentoReduzido } from "@/lib/movimento";
import { POLOS } from "@/lib/polos";
import { ordenarPolosParaCapa } from "@/lib/ordem-capa-dinamica";

/*
  CAPA DA PÁGINA INICIAL (Onda 1)
  Rotação automática pelas 17 praças, com zoom lento e seletor horizontal rolável.
*/

const TEMPO_DE_CADA_FOTO_EM_MS = 5500;
const DURACAO_DA_TROCA_EM_MS = 1400;

export function Hero() {
  const { planejarViagemPara, escolherDestino } = usePlanejador();
  const reduzido = useMovimentoReduzido();

  const [indice, setIndice] = useState(0);
  const [pausadoPelaPessoa, setPausadoPelaPessoa] = useState(false);
  const [pronto, setPronto] = useState(false);

  const parado = pausadoPelaPessoa || reduzido;
  const [polosNaCapa, definirPolosNaCapa] = useState(() => ordenarPolosParaCapa(POLOS, 1));
  const poloAtual = polosNaCapa[indice] ?? polosNaCapa[0];

  useEffect(() => {
    const quadro = window.requestAnimationFrame(() => setPronto(true));
    return () => window.cancelAnimationFrame(quadro);
  }, []);

  useEffect(() => {
    definirPolosNaCapa(ordenarPolosParaCapa(POLOS, new Date().getMonth() + 1));
  }, []);

  useEffect(() => {
    if (parado) return;
    const relogio = window.setTimeout(() => {
      setIndice((atual) => (atual + 1) % polosNaCapa.length);
    }, TEMPO_DE_CADA_FOTO_EM_MS);
    return () => window.clearTimeout(relogio);
  }, [indice, parado, polosNaCapa.length]);

  function escolherFoto(posicao: number) {
    setIndice(posicao);
  }

  return (
    <section
      aria-label="Apresentação"
      className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col justify-end overflow-hidden bg-marinho"
    >
      <div aria-hidden className="absolute inset-0 -z-20">
        {polosNaCapa.map((polo, posicao) => {
          const ativa = posicao === indice;
          return (
            <div
              key={polo.id}
              className="absolute inset-0"
              style={{
                opacity: ativa ? 1 : 0,
                transition: `opacity ${DURACAO_DA_TROCA_EM_MS}ms ease`,
              }}
            >
              <Image
                src={polo.id === "joao-pessoa" ? "/imagens/hero-praia.jpg" : polo.imagem}
                alt=""
                fill
                priority={posicao === 0}
                sizes="100vw"
                quality={70}
                className="object-cover"
                style={{
                  transform: ativa && pronto && !reduzido ? "scale(1.12)" : "scale(1)",
                  transition: ativa
                    ? `transform ${TEMPO_DE_CADA_FOTO_EM_MS + DURACAO_DA_TROCA_EM_MS * 2}ms linear`
                    : `transform 0ms linear ${DURACAO_DA_TROCA_EM_MS}ms`,
                }}
              />
            </div>
          );
        })}
      </div>

      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-marinho via-marinho/55 to-marinho/25 lg:bg-gradient-to-r lg:from-marinho/90 lg:via-marinho/45 lg:to-marinho/10"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 hidden h-1/3 bg-gradient-to-t from-marinho/80 to-transparent lg:block"
      />

      <div className="mx-auto w-full max-w-6xl px-4 pb-6 pt-16 sm:px-6 lg:pb-10 lg:pt-24">
        <div className="max-w-3xl text-white">
          <span
            className="entra inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur"
            style={{ "--atraso": "0ms" } as React.CSSProperties}
          >
            <BadgeCheck className="size-4 text-menta" aria-hidden />
            {polosNaCapa.length} destinos da Onda 1 · guias Cadastur
          </span>

          <h1
            className="entra mt-4 font-titulo text-[2.6rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
            style={{ "--atraso": "120ms" } as React.CSSProperties}
          >
            Seu roteiro dia a dia, com <span className="text-menta">guias de verdade.</span>
          </h1>

          <p
            className="entra mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg"
            style={{ "--atraso": "260ms" } as React.CSSProperties}
          >
            Escolha o destino e as datas. Montamos os passeios com guias do Cadastur e, se um
            guia faltar, trocamos até as 06h30 sem mudar o roteiro.
          </p>

          <div
            className="entra mt-6 flex flex-col gap-3 sm:flex-row"
            style={{ "--atraso": "400ms" } as React.CSSProperties}
          >
            <button
              type="button"
              onClick={() => planejarViagemPara(poloAtual.id)}
              className="aperta-no-clique inline-flex h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-coral px-7 text-base font-bold text-white shadow-lg shadow-black/20 transition-all hover:bg-coral-escuro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-marinho"
            >
              Planejar viagem para {poloAtual.nome}
              <ArrowRight className="size-5" aria-hidden />
            </button>
            <Link
              href="/#guias"
              className="aperta-no-clique inline-flex h-14 items-center justify-center rounded-2xl border border-white/50 bg-white/10 px-7 text-base font-bold text-white backdrop-blur transition-all hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-marinho"
            >
              Sou guia de turismo
            </Link>
          </div>
        </div>

        <div
          className="entra mt-8 flex items-stretch gap-2 sm:gap-3"
          style={{ "--atraso": "540ms" } as React.CSSProperties}
        >
          <div className="flex min-w-0 flex-1 flex-col rounded-[1.25rem] border border-white/10 bg-white/[0.06] p-1.5 pb-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/10">
            <TrilhoHorizontalModerno
              variante="hero"
              ariaLabel="Escolher destino da Onda 1"
              className="min-w-0 flex-1 lg:px-9"
              classNameTrilho="trilho-hero items-start gap-2 px-0.5 pb-0 pt-0.5"
            >
              {polosNaCapa.map((polo, posicao) => {
                const ativo = posicao === indice;
                const imagemMini =
                  polo.id === "joao-pessoa" ? "/imagens/hero-praia.jpg" : polo.imagem;
                return (
                  <button
                    key={polo.id}
                    type="button"
                    aria-pressed={ativo}
                    title={`${polo.nome} (${polo.uf})`}
                    onClick={() => {
                      escolherFoto(posicao);
                      escolherDestino(polo.id);
                      setPausadoPelaPessoa(true);
                    }}
                    className={cn(
                      "aperta-no-clique group grid h-[5.85rem] w-[4.25rem] shrink-0 snap-start grid-rows-[2.5rem_2.35rem] items-center justify-items-center gap-0 rounded-lg p-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 sm:h-[6.1rem] sm:w-[4.5rem]",
                      ativo ? "opacity-100" : "opacity-70 hover:opacity-100",
                    )}
                  >
                    <span className="flex h-full w-full items-center justify-center">
                      <span
                        className={cn(
                          "relative size-10 shrink-0 overflow-hidden rounded-full ring-2 ring-inset transition-all sm:size-11",
                          ativo
                            ? "ring-menta shadow-[0_0_14px_rgba(0,195,165,0.3)]"
                            : "ring-white/40 group-hover:ring-white/60",
                        )}
                      >
                        <Image
                          src={imagemMini}
                          alt=""
                          fill
                          sizes="44px"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                        {ativo && (
                          <span
                            className="absolute inset-0 bg-gradient-to-t from-marinho/50 to-transparent"
                            aria-hidden
                          />
                        )}
                      </span>
                    </span>
                    <span className="grid h-full w-full grid-rows-[1.65rem_0.7rem] items-end justify-items-center px-0.5 text-center">
                      <span className="line-clamp-2 w-full self-start text-[9px] font-bold leading-[1.3] text-white sm:text-[10px]">
                        {polo.nome}
                      </span>
                      <span className="w-full text-[8px] font-semibold uppercase tracking-wider text-white/60 sm:text-[9px]">
                        {polo.uf}
                      </span>
                    </span>
                  </button>
                );
              })}
            </TrilhoHorizontalModerno>

            <div
              className={cn(
                "mt-auto shrink-0 px-0.5 pt-0.5 lg:px-8",
                parado && "pointer-events-none opacity-0",
              )}
              aria-hidden
            >
              <div className="h-px w-full overflow-hidden rounded-full bg-white/10">
                {!parado && (
                  <span
                    key={indice}
                    className="progresso-da-foto block h-px rounded-full bg-white/30"
                    style={{ "--duracao": `${TEMPO_DE_CADA_FOTO_EM_MS}ms` } as React.CSSProperties}
                  />
                )}
              </div>
            </div>
          </div>

          {!reduzido && (
            <button
              type="button"
              onClick={() => setPausadoPelaPessoa((valor) => !valor)}
              aria-label={pausadoPelaPessoa ? "Voltar a trocar as fotos" : "Pausar a troca de fotos"}
              className="aperta-no-clique flex size-10 shrink-0 cursor-pointer items-center justify-center self-center rounded-full border border-white/10 bg-white/10 text-white shadow-none backdrop-blur-xl transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:size-11"
            >
              {pausadoPelaPessoa ? (
                <Play className="size-5" aria-hidden />
              ) : (
                <Pause className="size-5" aria-hidden />
              )}
            </button>
          )}
        </div>

        <p className="sr-only">{poloAtual.textoDaImagem}</p>
      </div>
    </section>
  );
}