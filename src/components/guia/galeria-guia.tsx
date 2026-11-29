"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Play, Trash2 } from "lucide-react";

import { BotaoTrocarFoto, CampoEditavel, useEdicaoFacil } from "@/components/guia/edicao-facil";
import { gerarIdCurto } from "@/lib/edicoes-do-guia";
import type { MidiaDaGaleria } from "@/lib/guias-demo";
import { cn } from "@/lib/utils";

/**
 * Galeria de fotos e vídeos do veículo e dos passeios do guia.
 * No Modo Edição Fácil o guia troca fotos, edita legendas, adiciona fotos novas e remove as que adicionou.
 */
export function GaleriaGuia({ midias, nomeDoGuia }: { midias: MidiaDaGaleria[]; nomeDoGuia: string }) {
  const { ativo, atualizar } = useEdicaoFacil();
  const [indiceEscolhido, setIndice] = useState(0);
  // Se o guia remover a última foto, volta para a anterior.
  const indice = Math.min(indiceEscolhido, Math.max(0, midias.length - 1));
  const atual = midias[indice];
  if (!atual) return null;

  function trocarFoto(foto: string) {
    const chave = atual.chave ?? `o${indice}`;
    if (atual.extra) {
      atualizar((anterior) => ({
        ...anterior,
        midiasExtras: (anterior.midiasExtras ?? []).map((midia) =>
          midia.chave === chave ? { ...midia, url: foto } : midia,
        ),
      }));
    } else {
      atualizar((anterior) => ({
        ...anterior,
        midias: { ...anterior.midias, [chave]: { ...anterior.midias?.[chave], url: foto } },
      }));
    }
  }

  function editarLegenda(texto: string) {
    const chave = atual.chave ?? `o${indice}`;
    if (atual.extra) {
      atualizar((anterior) => ({
        ...anterior,
        midiasExtras: (anterior.midiasExtras ?? []).map((midia) =>
          midia.chave === chave ? { ...midia, legenda: texto } : midia,
        ),
      }));
    } else {
      atualizar((anterior) => ({
        ...anterior,
        midias: { ...anterior.midias, [chave]: { ...anterior.midias?.[chave], legenda: texto } },
      }));
    }
  }

  function adicionarFoto(foto: string) {
    const nova: MidiaDaGaleria = {
      tipo: "foto",
      url: foto,
      legenda: "Nova foto: toque aqui para escrever a legenda",
      chave: gerarIdCurto("x"),
      extra: true,
    };
    atualizar((anterior) => ({ ...anterior, midiasExtras: [...(anterior.midiasExtras ?? []), nova] }));
    setIndice(midias.length);
  }

  function removerFotoAdicionada() {
    const chave = atual.chave;
    atualizar((anterior) => ({
      ...anterior,
      midiasExtras: (anterior.midiasExtras ?? []).filter((midia) => midia.chave !== chave),
    }));
  }

  return (
    <section aria-labelledby="titulo-galeria" className="bg-fundo">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 id="titulo-galeria" className="text-2xl font-extrabold text-marinho sm:text-3xl">
          Conheça o veículo e os passeios de {nomeDoGuia}
        </h2>
        <p className="mt-1 text-marinho-suave">Fotos e vídeos reais enviados pelo próprio guia.</p>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_180px]">
          <figure className="overflow-hidden rounded-3xl bg-marinho shadow-lg ring-1 ring-borda">
            <div className="relative aspect-[16/10]">
              {atual.tipo === "video" ? (
                <video
                  key={atual.url}
                  className="size-full object-cover"
                  src={atual.url}
                  poster={atual.capa}
                  controls
                  playsInline
                  muted
                  loop
                  preload="metadata"
                  aria-label={atual.legenda}
                />
              ) : (
                <Image
                  key={atual.url.slice(0, 80)}
                  src={atual.url}
                  alt={atual.legenda}
                  fill
                  sizes="(min-width: 1024px) 800px, 100vw"
                  className="object-cover"
                />
              )}
              {ativo && (
                <div className="absolute right-3 top-3 flex flex-wrap justify-end gap-2">
                  {atual.tipo === "foto" && <BotaoTrocarFoto aoEscolher={trocarFoto} />}
                  {atual.extra && (
                    <button
                      type="button"
                      onClick={removerFotoAdicionada}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-coral-escuro shadow-lg hover:bg-coral-claro"
                    >
                      <Trash2 className="size-4" aria-hidden />
                      Remover esta foto
                    </button>
                  )}
                </div>
              )}
            </div>
            <figcaption className="bg-white px-4 py-3 text-sm font-semibold text-marinho">
              <CampoEditavel
                valor={atual.legenda}
                rotulo="a legenda da foto"
                aoSalvar={editarLegenda}
              />
              {ativo && atual.tipo === "video" && (
                <span className="mt-1 block text-xs font-normal text-marinho-suave">
                  O vídeo original não pode ser trocado por aqui, mas você pode mudar a legenda.
                </span>
              )}
            </figcaption>
          </figure>

          <ul className="flex gap-3 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {midias.map((midia, posicao) => (
              <li key={`${midia.chave ?? midia.url.slice(0, 40)}-${posicao}`} className="shrink-0 lg:shrink">
                <button
                  type="button"
                  onClick={() => setIndice(posicao)}
                  aria-label={`Ver ${midia.tipo === "video" ? "vídeo" : "foto"}: ${midia.legenda}`}
                  aria-pressed={posicao === indice}
                  className={cn(
                    "relative block h-20 w-32 cursor-pointer overflow-hidden rounded-xl ring-2 transition-all lg:h-24 lg:w-full",
                    posicao === indice ? "ring-menta" : "ring-transparent opacity-80 hover:opacity-100",
                  )}
                >
                  <Image
                    src={midia.tipo === "video" ? (midia.capa ?? midia.url) : midia.url}
                    alt=""
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                  {midia.tipo === "video" && (
                    <span className="absolute inset-0 flex items-center justify-center bg-marinho/30">
                      <span className="flex size-8 items-center justify-center rounded-full bg-white text-marinho">
                        <Play className="size-4" aria-hidden />
                      </span>
                    </span>
                  )}
                </button>
              </li>
            ))}
            {ativo && (
              <li className="shrink-0 lg:shrink">
                <div className="flex h-20 w-32 items-center justify-center rounded-xl border-2 border-dashed border-coral bg-white lg:h-24 lg:w-full">
                  <BotaoTrocarFoto aoEscolher={adicionarFoto} rotulo="Adicionar foto" />
                </div>
              </li>
            )}
          </ul>
        </div>
        {ativo && (
          <p className="mt-3 flex items-center gap-2 text-xs text-marinho-suave">
            <ImagePlus className="size-4 text-coral" aria-hidden />
            Dica: fotos de dia, com o veículo limpo e o mar ao fundo, vendem mais.
          </p>
        )}
      </div>
    </section>
  );
}
