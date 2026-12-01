import type { Metadata } from "next";
import { serializarJsonLd } from "@/lib/seo-jsonld";
import { ConhecaOTucPage } from "@/components/viajometro/ConhecaOTucPage";
import {
  buildTucStoryJsonLd,
  buildTucStoryMetadata,
} from "@/lib/viajometro/seo-viajometro";

export const metadata: Metadata = buildTucStoryMetadata("/conheca-o-tuc");

export default function ConhecaOTucRoutePage() {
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
