import Image from "next/image";

import { ehUrlDeDados } from "@/lib/capa-do-guia";
import { cn } from "@/lib/utils";

/** Foto da capa: suporta caminho do site e foto enviada pelo guia (base64). */
export function ImagemCapaGuia({
  src,
  indice,
  ativa,
  nomeDoGuia,
}: {
  src: string;
  indice: number;
  ativa: boolean;
  nomeDoGuia: string;
}) {
  const legenda = `Paisagem e passeios de ${nomeDoGuia}, foto ${indice + 1} da capa`;

  if (ehUrlDeDados(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- base64 enviado pelo guia
      <img
        src={src}
        alt={ativa ? legenda : ""}
        aria-hidden={!ativa}
        className={cn(
          "absolute inset-0 size-full object-cover transition-opacity duration-[1.4s] ease-out",
          ativa ? "opacity-100" : "opacity-0",
        )}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={ativa ? legenda : ""}
      aria-hidden={!ativa}
      fill
      priority={indice === 0}
      sizes="100vw"
      quality={80}
      className={cn(
        "object-cover transition-opacity duration-[1.4s] ease-out",
        ativa ? "opacity-100" : "opacity-0",
      )}
    />
  );
}