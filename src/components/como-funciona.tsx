import Image from "next/image";

/*
  COMO FUNCIONA
  Os 4 passos da jornada do turista, em linguagem simples:
  uma foto grande de um passeio de verdade de um lado e os passos numerados do outro.
  No celular a foto vem primeiro e os passos aparecem logo abaixo.
*/
export function ComoFunciona() {
  const passos = [
    {
      titulo: "Conte da sua viagem",
      texto:
        "Escolha o destino, marque as datas no calendário e diga quem vai e o que querem viver.",
    },
    {
      titulo: "Receba o roteiro dia a dia",
      texto:
        "Montamos os passeios com os melhores guias da região, no horário e na maré certos.",
    },
    {
      titulo: "Veja o vídeo do roteiro",
      texto:
        "Um vídeo curtinho com o nome de vocês para compartilhar com quem viaja junto antes de fechar.",
    },
    {
      titulo: "Viaje tranquilo",
      texto:
        "Confirmamos tudo na véspera e, se o guia tiver um imprevisto, trocamos por outro verificado.",
    },
  ];

  return (
    <section
      id="como-funciona"
      aria-labelledby="titulo-como-funciona"
      className="scroll-mt-16 bg-fundo"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div className="foto-zoom relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-marinho/10 lg:aspect-[4/5]">
          <Image
            src="/imagens/jp-city-tour.jpg"
            alt="Igreja barroca amarela e branca numa praça de pedras do centro histórico de João Pessoa"
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            quality={70}
            className="object-cover"
          />
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-menta-escuro">
            Como funciona
          </p>
          <h2
            id="titulo-como-funciona"
            className="mt-2 font-titulo text-4xl font-semibold leading-tight tracking-tight text-marinho sm:text-5xl"
          >
            Do sonho ao passeio em 4 passos.
          </h2>

          <ol className="mt-8 divide-y divide-borda border-y border-borda">
            {passos.map((passo, posicao) => (
              <li key={passo.titulo} className="group flex gap-5 py-5">
                <span className="font-titulo text-4xl font-semibold leading-none text-menta transition-colors duration-300 group-hover:text-coral sm:text-5xl">
                  {posicao + 1}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-marinho">{passo.titulo}</h3>
                  <p className="mt-1 leading-relaxed text-marinho-suave">{passo.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
