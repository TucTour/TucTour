import Image from "next/image";

import { cn } from "@/lib/utils";

export type PropriedadesDaLogo = {
  /** Escolhe entre a logo deitada (padrão em cabeçalhos e rodapés) e a quadrada (avatares e selos). */
  formato?: "horizontal" | "quadrada";
  /** Ajusta a escala visual mantendo a proporção oficial da marca. */
  tamanho?: "compacto" | "padrao" | "grande";
  /** Usa a versão clara (dourada) da logo horizontal quando aplicada sobre fundo escuro. */
  claro?: boolean;
  /** Marca a imagem como decorativa quando o link ou texto ao lado já diz o nome da marca. */
  decorativa?: boolean;
  /** Carrega com prioridade quando está no topo visível da página. */
  prioridade?: boolean;
  className?: string;
};

const ALTURA_HORIZONTAL: Record<NonNullable<PropriedadesDaLogo["tamanho"]>, string> = {
  compacto: "h-8 w-auto",
  padrao: "h-9 w-auto sm:h-10",
  grande: "h-10 w-auto sm:h-11",
};

const DIMENSAO_QUADRADA: Record<NonNullable<PropriedadesDaLogo["tamanho"]>, string> = {
  compacto: "size-9",
  padrao: "size-10",
  grande: "size-16",
};

/** Logotipo oficial do Bora Viajar! (horizontal por padrão, ou quadrada). */
export function Logo({
  formato = "horizontal",
  tamanho = "padrao",
  claro = false,
  decorativa = false,
  prioridade = false,
  className,
}: PropriedadesDaLogo) {
  if (formato === "quadrada") {
    return (
      <Image
        src="/marca/logo-quadrada-oficial.svg"
        alt={decorativa ? "" : "Bora Viajar!"}
        aria-hidden={decorativa || undefined}
        width={1000}
        height={1000}
        unoptimized
        preload={prioridade}
        className={cn("inline-block select-none object-contain", DIMENSAO_QUADRADA[tamanho], className)}
      />
    );
  }

  const arquivoHorizontal = claro
    ? "/marca/logo-horizontal-clara.svg"
    : "/marca/logo-horizontal-oficial.svg";

  return (
    <Image
      src={arquivoHorizontal}
      alt={decorativa ? "" : "Bora Viajar!"}
      aria-hidden={decorativa || undefined}
      width={2663}
      height={611}
      unoptimized
      preload={prioridade}
      className={cn("inline-block select-none object-contain", ALTURA_HORIZONTAL[tamanho], className)}
    />
  );
}
