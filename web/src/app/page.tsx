import type { Metadata } from "next";

import { DestinoHome } from "@/components/destino/destino-home";
import { buildHubMetadata } from "@/lib/viajometro/seo-viajometro";

export const metadata: Metadata = buildHubMetadata("/");

export default function PaginaInicial() {
  return <DestinoHome />;
}
