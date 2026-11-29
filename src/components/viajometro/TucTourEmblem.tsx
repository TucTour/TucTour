"use client";

import type { ImgHTMLAttributes } from "react";

interface TucTourEmblemProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "width" | "height"> {
  /** Altura alvo em px (preserva proporção natural da envergadura das asas) */
  height?: number;
  /** Alias legado equivalente à altura em px */
  size?: number;
}

/**
 * Emblema oficial da TucTour (Opção 1 aprovada):
 * Tucano-toco brasileiro em voo livre para a direita, sem círculo ou moldura.
 * Informa width/height intrínsecos reais (284×256) para evitar colapso em flex no mobile.
 */
export function TucTourEmblem({
  height,
  size,
  className = "",
  ...rest
}: TucTourEmblemProps) {
  const resolvedClass = className || "h-10 w-[44px]";
  const styleHeight = height ?? size;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/viajometro/tuc-emblem-official.png"
      alt=""
      aria-hidden="true"
      width={284}
      height={256}
      style={
        !className && styleHeight
          ? { height: `${styleHeight}px`, width: `${Math.round(styleHeight * (284 / 256))}px` }
          : undefined
      }
      className={`block shrink-0 object-contain select-none ${resolvedClass}`.trim()}
      {...rest}
    />
  );
}
