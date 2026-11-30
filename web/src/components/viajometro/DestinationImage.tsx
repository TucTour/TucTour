"use client";

import { useState } from "react";
import Image from "next/image";
import type { BiomeType } from "@/data/viajometro/types";

interface DestinationImageProps {
  src: string;
  alt: string;
  biome: BiomeType;
  priority?: boolean;
  className?: string;
}

const BIOME_FALLBACK_GRADIENTS: Record<BiomeType, string> = {
  litoral: "linear-gradient(135deg, #0ea5e9 0%, #0d9488 52%, #f59e0b 100%)",
  serra: "linear-gradient(135deg, #1e3a5f 0%, #0f766e 55%, #d97706 100%)",
  cataratas: "linear-gradient(135deg, #047857 0%, #0284c7 60%, #14b8a6 100%)",
  historico: "linear-gradient(135deg, #92400e 0%, #b45309 50%, #0f766e 100%)",
  ecoturismo: "linear-gradient(135deg, #059669 0%, #0891b2 55%, #38bdf8 100%)",
};

export function DestinationImage({
  src,
  alt,
  biome,
  priority = false,
  className = "",
}: DestinationImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ background: BIOME_FALLBACK_GRADIENTS[biome] }}
    >
      {!failed && (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          priority={priority}
          sizes="(max-width: 768px) 100vw, 1200px"
          onError={() => setFailed(true)}
          className={`object-cover ${className}`}
        />
      )}
    </div>
  );
}
