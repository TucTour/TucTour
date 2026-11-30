import type { Metadata } from "next";
import { serializarJsonLd } from "@/lib/seo-jsonld";
import { ConhecaOTucPage } from "@/components/viajometro/ConhecaOTucPage";
import {
  buildTucStoryJsonLd,
  buildTucStoryMetadata,
} from "@/lib/viajometro/seo-viajometro";

export const metadata: Metadata = buildTucStoryMetadata(
  "/viajometro/conheca-o-tuc"
);

export default function ViajometroConhecaOTucRoutePage() {
  const jsonLd = buildTucStoryJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLd) }}
      />
      <ConhecaOTucPage />
    </>
  );
}
