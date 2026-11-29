import Image from "next/image";

import { FraseQueAcende } from "@/components/frase-que-acende";

/*
  PROVA DE CARINHO TANGÍVEL (SPEC.md, Seção 3.3 - item 2)
  Uma frase grande que "acende" ao rolar e, embaixo, 3 exemplos reais do cuidado
  do roteiro em cartões de foto, sem jargão frio e sem clichês.
*/
export function CuidadoTangivel() {
  const exemplos = [
    {
      emoji: "💛",
      imagem: "/imagens/jp-dunas-buggy.jpg",
      texto:
        "Cuidamos do descanso de vocês: depois da adrenalina do Buggy na quinta-feira, deixamos a sexta-feira mais leve no Catamarã.",
    },
    {
      emoji: "😴",
      imagem: "/imagens/jp-coqueirinho.jpg",
      texto:
        "Manhã sem despertador: escolhemos o sábado para Areia Vermelha porque a maré baixa perfeita acontece às 11h20, assim vocês dormem até mais tarde.",
    },
    {
      emoji: "🌅",
      imagem: "/imagens/jp-jacare-por-do-sol.jpg",
      texto:
        "Pôr do sol tranquilo: colocamos a Praia do Jacaré na quarta-feira para vocês curtirem a música a dois longe da lotação de fim de semana.",
    },
  ];

  return (
    <section
      id="cuidado"
      aria-labelledby="titulo-cuidado"
      className="scroll-mt-16 bg-menta-claro"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <p className="text-sm font-bold uppercase tracking-wider text-menta-escuro">
          Nosso cuidado
        </p>
        <FraseQueAcende
          como="h2"
          id="titulo-cuidado"
          texto="Nunca juntamos dois dias de muito desgaste. Respeitamos a maré e o seu descanso."
          className="mt-3 max-w-4xl font-titulo text-3xl font-semibold leading-[1.15] tracking-tight text-marinho sm:text-5xl lg:text-6xl"
        />
        <p className="mt-5 max-w-xl text-lg text-marinho-suave">
          Veja exemplos do que você encontra no seu roteiro:
        </p>

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {exemplos.map((exemplo) => (
            <li
              key={exemplo.emoji}
              className="foto-zoom sobe-no-hover relative flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-3xl bg-marinho shadow-sm md:aspect-[4/5] md:min-h-0"
            >
              <Image
                src={exemplo.imagem}
                alt=""
                fill
                sizes="(min-width: 768px) 360px, 100vw"
                quality={70}
                className="object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-marinho via-marinho/60 to-transparent"
              />
              <p className="relative p-5 text-base leading-relaxed text-white sm:p-6">
                <span className="mb-2 block text-3xl" aria-hidden>
                  {exemplo.emoji}
                </span>
                {exemplo.texto}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
