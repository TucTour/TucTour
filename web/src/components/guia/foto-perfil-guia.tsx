"use client";

import Image from "next/image";

import { BotaoTrocarFoto, useEdicaoFacil } from "@/components/guia/edicao-facil";
import { ehUrlDeDados } from "@/lib/capa-do-guia";
import { cn } from "@/lib/utils";

/** Ilustração genérica até o guia enviar a foto de rosto (fase 1). */
export const FOTO_PERFIL_PADRAO = "/imagens/demo-perfil-guia.jpg";

export function resolverFotoPerfil(
  edicoes: { fotoPerfil?: string },
  fotoCadastro?: string,
): string {
  if (edicoes.fotoPerfil?.trim()) return edicoes.fotoPerfil.trim();
  if (fotoCadastro?.trim()) return fotoCadastro.trim();
  return FOTO_PERFIL_PADRAO;
}

/*
  Retrato do guia na capa: maior que o antigo anel de vídeo, sem texto “toque para ver”.
*/
export function FotoPerfilGuia({
  nomeDoGuia,
  src,
  className,
}: {
  nomeDoGuia: string;
  src: string;
  className?: string;
}) {
  const { ativo, atualizar } = useEdicaoFacil();
  const legenda = `Foto de ${nomeDoGuia}, guia de turismo`;

  const moldura = cn(
    "relative shrink-0 overflow-hidden rounded-[1.75rem] bg-white shadow-[0_16px_48px_rgba(15,44,89,0.12)] ring-2 ring-white",
    "size-[7.25rem] sm:size-[8.5rem] md:size-36",
    className,
  );

  const miolo = ehUrlDeDados(src) ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={legenda} className="size-full object-cover object-[center_20%]" />
  ) : (
    <Image
      src={src}
      alt={legenda}
      fill
      sizes="(min-width: 768px) 160px, 120px"
      quality={85}
      className="object-cover object-[center_20%]"
      priority
    />
  );

  return (
    <div className="flex flex-col items-center gap-2 sm:items-start">
      <div className={moldura}>
        <div className="relative size-full">{miolo}</div>
      </div>
      {ativo && (
        <BotaoTrocarFoto
          rotulo="Trocar minha foto"
          className="text-xs"
          aoEscolher={(url) => atualizar((anterior) => ({ ...anterior, fotoPerfil: url }))}
        />
      )}
    </div>
  );
}