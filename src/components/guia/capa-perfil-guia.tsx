"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Gem, ImagePlus, Pause, Play, ShieldCheck, Trash2 } from "lucide-react";

import { BotaoTrocarFoto, CampoEditavel, useEdicaoFacil } from "@/components/guia/edicao-facil";
import { FotoPerfilGuia, resolverFotoPerfil } from "@/components/guia/foto-perfil-guia";
import { ImagemCapaGuia } from "@/components/guia/imagem-capa-guia";
import { ProvaSocialGuia } from "@/components/guia/prova-social-guia";
import { ehUrlDeDados, INTERVALO_FOTOS_CAPA_MS, resolverFotosCapa } from "@/lib/capa-do-guia";
import { rotuloDoTier, type Guia } from "@/lib/guias-demo";
import { cn } from "@/lib/utils";

function preferirMenosMovimento(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/*
  Capa do perfil: fotos vivas, sem véu azul; encaixa no fundo claro da página.
*/
export function CapaPerfilGuia({ guia }: { guia: Guia }) {
  const { ativo, edicoes, atualizar } = useEdicaoFacil();
  const fotos = useMemo(() => resolverFotosCapa(guia, edicoes), [guia, edicoes]);
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [reduzido, setReduzido] = useState(false);

  const ehDiamante = guia.tier === "1 - Diamante";
  const fotoPerfil = useMemo(() => resolverFotoPerfil(edicoes), [edicoes]);

  useEffect(() => {
    setReduzido(preferirMenosMovimento());
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aoMudar = () => setReduzido(consulta.matches);
    consulta.addEventListener("change", aoMudar);
    return () => consulta.removeEventListener("change", aoMudar);
  }, []);

  useEffect(() => {
    if (indice >= fotos.length) setIndice(0);
  }, [fotos.length, indice]);

  useEffect(() => {
    if (reduzido || pausado || fotos.length <= 1) return;
    const id = window.setInterval(
      () => setIndice((atual) => (atual + 1) % fotos.length),
      INTERVALO_FOTOS_CAPA_MS,
    );
    return () => window.clearInterval(id);
  }, [fotos.length, pausado, reduzido]);

  const adicionarFotoCapa = useCallback(
    (url: string) => {
      atualizar((anterior) => {
        const lista = anterior.fotosCapa ?? resolverFotosCapa(guia, anterior);
        if (lista.includes(url)) return anterior;
        return { ...anterior, fotosCapa: [...lista, url] };
      });
    },
    [atualizar, guia],
  );

  const removerFotoCapa = useCallback(
    (url: string) => {
      atualizar((anterior) => {
        const base = anterior.fotosCapa ?? resolverFotosCapa(guia, anterior);
        const lista = base.filter((item) => item !== url);
        return { ...anterior, fotosCapa: lista.length > 0 ? lista : undefined };
      });
    },
    [atualizar, guia],
  );

  const restaurarGaleria = useCallback(() => {
    atualizar((anterior) => {
      const { fotosCapa: _, ...resto } = anterior;
      return resto;
    });
  }, [atualizar]);

  return (
    <section aria-label="Capa do perfil" className="bg-fundo">
      <div className="relative px-0 sm:px-4 lg:px-6">
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden sm:rounded-b-[2rem]">
          <div className="relative aspect-[4/5] w-full sm:aspect-[16/10] lg:aspect-[2/1]">
            {fotos.map((url, posicao) => (
              <ImagemCapaGuia
                key={`${url.slice(0, 48)}-${posicao}`}
                src={url}
                indice={posicao}
                ativa={posicao === indice}
                nomeDoGuia={guia.nomeFantasia}
              />
            ))}

            {/* Só escurece um pouco o topo (menu fixo) e dissolve para o fundo claro embaixo — sem marinho. */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/25 to-transparent"
              aria-hidden
            />
            {/* Leitura do texto na foto — escuro suave, sem tarja branca */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/70 via-black/25 to-transparent"
              aria-hidden
            />
            {/* Amarra com o fundo claro da página só na última faixa */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-fundo to-transparent"
              aria-hidden
            />

            {fotos.length > 1 && !reduzido && (
              <button
                type="button"
                onClick={() => setPausado((valor) => !valor)}
                aria-label={pausado ? "Retomar troca de fotos da capa" : "Pausar troca de fotos da capa"}
                className="absolute right-3 top-3 z-20 flex size-10 items-center justify-center rounded-full bg-white/90 text-marinho shadow-sm backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta sm:right-4 sm:top-4"
              >
                {pausado ? (
                  <Play className="size-[18px] fill-marinho" aria-hidden />
                ) : (
                  <Pause className="size-[18px]" aria-hidden />
                )}
              </button>
            )}

            {/* Nome e selos em vidro, direto sobre a foto */}
            <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-5 sm:px-6 sm:pb-7">
              <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 sm:flex-row sm:items-end sm:gap-6">
                <FotoPerfilGuia nomeDoGuia={guia.nomeFantasia} src={fotoPerfil} />

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur-md">
                      <ShieldCheck className="size-4 text-menta" aria-hidden />
                      Cadastur verificado
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 backdrop-blur-md",
                        ehDiamante
                          ? "bg-dourado/80 text-marinho ring-white/35 shadow-[0_4px_20px_rgba(229,193,88,0.35)]"
                          : "bg-white/15 text-white ring-white/25",
                      )}
                    >
                      <Gem className="size-4" aria-hidden />
                      Guia {rotuloDoTier(guia.tier)}
                    </span>
                  </div>

                  <h1 className="mt-3 font-titulo text-[clamp(1.75rem,5.5vw,3rem)] font-semibold leading-tight tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
                    <CampoEditavel
                      valor={guia.nomeFantasia}
                      rotulo="o nome pelo qual você atende"
                      aoSalvar={(texto) => atualizar((anterior) => ({ ...anterior, nomeFantasia: texto }))}
                      className="text-white decoration-white/60"
                    />
                  </h1>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-white/92 drop-shadow-sm sm:text-base">
                    Guia de turismo em {guia.municipioBase}/{guia.uf} · {guia.macroTipoTurismo}
                  </p>

                  <ProvaSocialGuia guia={guia} />

                  {fotos.length > 1 && (
                    <div
                      className="mt-4 flex justify-center gap-2 sm:justify-start"
                      role="tablist"
                      aria-label="Fotos da capa em rotação"
                    >
                      {fotos.map((_, posicao) => (
                        <button
                          key={posicao}
                          type="button"
                          role="tab"
                          aria-selected={posicao === indice}
                          aria-label={`Foto ${posicao + 1} de ${fotos.length}`}
                          onClick={() => {
                            setIndice(posicao);
                            setPausado(true);
                          }}
                          className={cn(
                            "h-1.5 rounded-full transition-all duration-300",
                            posicao === indice
                              ? "w-8 bg-menta shadow-[0_0_12px_rgba(0,195,165,0.5)]"
                              : "w-3 bg-white/45 hover:bg-white/70",
                          )}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {ativo && (
          <div className="mx-auto mt-2 max-w-6xl border-t border-borda bg-menta-claro/50 px-4 py-4 sm:rounded-2xl sm:px-6">
            <p className="text-sm font-bold text-marinho">Capa do seu perfil</p>
            <p className="mt-1 text-sm text-marinho-suave">
              Estas fotos aparecem no topo da sua página, trocando devagar. Use fotos suas, com sol,
              veículo e mar — é o primeiro impacto do turista que vem do Instagram.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <BotaoTrocarFoto
                rotulo="Adicionar foto na capa"
                aoEscolher={adicionarFotoCapa}
                className="text-sm"
              />
              {edicoes.fotosCapa && edicoes.fotosCapa.length > 0 && (
                <button
                  type="button"
                  onClick={restaurarGaleria}
                  className="inline-flex items-center gap-2 rounded-xl border border-marinho/20 bg-white px-3 py-2 text-xs font-bold text-marinho hover:bg-fundo"
                >
                  <ImagePlus className="size-4" aria-hidden />
                  Voltar a usar só a galeria
                </button>
              )}
            </div>
            <ul className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {fotos.map((url) => (
                <li
                  key={url.slice(0, 60)}
                  className="relative size-20 shrink-0 overflow-hidden rounded-xl ring-2 ring-borda"
                >
                  {ehUrlDeDados(url) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt="" className="size-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt="" className="size-full object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={() => removerFotoCapa(url)}
                    className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-marinho/90 text-white hover:bg-coral"
                    aria-label="Tirar esta foto da capa"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}