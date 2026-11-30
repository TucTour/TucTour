"use client";

import Image from "next/image";

import { MiniQuestionario } from "@/components/mini-questionario";
import { usePlanejador } from "@/components/planejador-contexto";
import { POLOS, buscarPoloPorId } from "@/lib/polos";

/*
  SEÇÃO DO QUESTIONÁRIO
  Do lado do Mini-Questionário (que continua igual, com calendário real),
  uma foto grande que TROCA conforme o destino escolhido, para a pessoa
  já "ver" o lugar enquanto responde. No celular a foto vira uma faixa no topo.
*/
export function SecaoPlanejar() {
  const { destinoId } = usePlanejador();
  const escolhido = buscarPoloPorId(destinoId) ?? POLOS[0];

  return (
    <section aria-labelledby="titulo-planejar" className="bg-fundo">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-12 lg:py-20">
        <div className="flex flex-col">
          <p className="text-sm font-bold uppercase tracking-wider text-menta-escuro">
            Planeje em um minuto
          </p>
          <h2
            id="titulo-planejar"
            className="mt-2 font-titulo text-4xl font-semibold leading-tight tracking-tight text-marinho sm:text-5xl"
          >
            Conte da viagem. O roteiro vem dia a dia.
          </h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-marinho-suave">
            Quatro perguntas, um calendário de verdade e você já enxerga os guias
            disponíveis no destino.
          </p>

          {/* A foto acompanha o destino escolhido no questionário */}
          <div className="foto-zoom relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-3xl bg-marinho/10 lg:mt-8 lg:aspect-auto lg:min-h-72 lg:flex-1">
            {POLOS.map((polo) => (
              <div
                key={polo.id}
                aria-hidden={polo.id !== escolhido.id}
                className="absolute inset-0 transition-opacity duration-700"
                style={{ opacity: polo.id === escolhido.id ? 1 : 0 }}
              >
                <Image
                  src={polo.imagem}
                  alt={polo.id === escolhido.id ? polo.textoDaImagem : ""}
                  fill
                  sizes="(min-width: 1024px) 560px, 100vw"
                  quality={70}
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        <MiniQuestionario />
      </div>
    </section>
  );
}
