import type { Metadata } from "next";
import { ViajometroHome } from "@/components/viajometro/ViajometroHome";
import { getAllViajometroCities } from "@/data/viajometro/registry";
import { buildHubMetadata } from "@/lib/viajometro/seo-viajometro";

export const metadata: Metadata = buildHubMetadata("/");

export default function PaginaInicial() {
  const cities = getAllViajometroCities();

  return <ViajometroHome cities={cities} />;
}
