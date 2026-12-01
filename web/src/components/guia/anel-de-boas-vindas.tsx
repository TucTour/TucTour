"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";

import type { MidiaDaGaleria } from "@/lib/guias-demo";

/*
  ANEL DE BOAS-VINDAS DO PERFIL (SPEC.md, Seção 3.5, item 1)

  O círculo do guia ganha um anel dourado, no estilo dos Stories. Ao toque, abre o vídeo vertical
  curto em que o próprio guia apresenta o trabalho e o veículo.
  - Se a galeria do guia já tem um vídeo, usamos esse vídeo (nada é baixado nem inventado).
  - Se não tem, o anel continua com as iniciais e uma frase avisa que o vídeo aparece quando o guia gravar.
*/

type Propriedades = {
  iniciais: string;
  nomeDoGuia: string;
  /** Primeiro vídeo da galeria do guia, se houver. */
  video: MidiaDaGaleria | null;
  /** Maior na capa do perfil. */
  tamanho?: "padrao" | "grande";
  /** Texto de apoio claro (sobre foto escura). */
  legendaClara?: boolean;
};

export function AnelDeBoasVindas({
  iniciais,
  nomeDoGuia,
  video,
  tamanho = "padrao",
  legendaClara = false,
}: Propriedades) {
  const [aberto, setAberto] = useState(false);
  const botaoFechar = useRef<HTMLButtonElement | null>(null);
  const botaoDoAnel = useRef<HTMLButtonElement | null>(null);

  // Escape fecha o vídeo; ao abrir, o foco vai para o botão de fechar; ao fechar, volta para o anel.
  useEffect(() => {
    if (!aberto) return;
    const anelAoAbrir = botaoDoAnel.current;
    botaoFechar.current?.focus();
    function aoApertarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAberto(false);
    }
    window.addEventListener("keydown", aoApertarTecla);
    return () => {
      window.removeEventListener("keydown", aoApertarTecla);
      anelAoAbrir?.focus();
    };
  }, [aberto]);

  const dimensao = tamanho === "grande" ? "size-32 sm:size-36" : "size-28";
  const textoLegenda = legendaClara
    ? "text-xs font-semibold leading-snug text-white/90"
    : "text-xs leading-snug text-marinho-suave";

  const miolo = (
    <span
      className={`relative flex ${dimensao} items-center justify-center overflow-hidden rounded-full bg-marinho text-4xl font-extrabold text-white`}
    >
      {video?.capa ? (
        <Image src={video.capa} alt="" fill sizes="112px" className="object-cover opacity-80" />
      ) : null}
      <span className="relative" aria-hidden>
        {iniciais}
      </span>
      {video && (
        <span className="absolute bottom-1.5 right-1.5 flex size-8 items-center justify-center rounded-full bg-dourado text-marinho shadow-md">
          <Play className="size-4 fill-marinho" aria-hidden />
        </span>
      )}
    </span>
  );

  // Moldura dourada com um fio branco por dentro, como o anel dos Stories.
  const moldura = "rounded-full bg-dourado p-1";
  const fioBranco = "block rounded-full bg-white p-0.5";

  if (!video) {
    return (
      <div className="flex shrink-0 flex-col items-center gap-2 self-start md:w-36">
        <span className={moldura} data-testid="anel-sem-video">
          <span className={fioBranco}>{miolo}</span>
        </span>
        <p className={`max-w-[11rem] text-center ${textoLegenda}`}>
          O vídeo de boas-vindas de {nomeDoGuia} aparece aqui quando ele gravar.
        </p>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-2 self-start md:w-36">
      <button
        ref={botaoDoAnel}
        type="button"
        onClick={() => setAberto(true)}
        aria-label={`Ver o vídeo de boas-vindas de ${nomeDoGuia}`}
        data-testid="anel-com-video"
        className={`${moldura} cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-menta/50`}
      >
        <span className={fioBranco}>{miolo}</span>
      </button>
      <p className={`max-w-[11rem] text-center ${textoLegenda}`}>
        Toque para ver {nomeDoGuia} se apresentando
      </p>

      {aberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vídeo de boas-vindas de ${nomeDoGuia}`}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-marinho/90 p-4"
          onClick={() => setAberto(false)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-marinho shadow-2xl ring-2 ring-dourado"
            onClick={(evento) => evento.stopPropagation()}
          >
            <button
              ref={botaoFechar}
              type="button"
              onClick={() => setAberto(false)}
              aria-label="Fechar o vídeo"
              className="absolute right-3 top-3 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white text-marinho shadow-lg hover:bg-fundo"
            >
              <X className="size-5" aria-hidden />
            </button>
            <video
              className="max-h-[80vh] w-full bg-black object-contain"
              src={video.url}
              poster={video.capa}
              controls
              autoPlay
              playsInline
              loop
              aria-label={video.legenda}
            />
            <p className="bg-white px-4 py-3 text-sm font-semibold text-marinho">{video.legenda}</p>
          </div>
        </div>
      )}
    </div>
  );
}
