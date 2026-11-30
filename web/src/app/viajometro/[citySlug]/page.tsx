import type { Metadata } from "next";
import { serializarJsonLd } from "@/lib/seo-jsonld";
import { notFound } from "next/navigation";
import { CityDestinationView } from "@/components/viajometro/CityDestinationView";
import type { DestinationSearchOption } from "@/components/viajometro/DestinationSearchBar";
import {
  getAllViajometroCities,
  getAllViajometroSlugs,
  getViajometroCityBySlug,
} from "@/data/viajometro/registry";
import {
  buildCityJsonLd,
  buildCityMetadata,
} from "@/lib/viajometro/seo-viajometro";

interface CityPageProps {
  params: Promise<{ citySlug: string }>;
}

export function generateStaticParams() {
  return getAllViajometroSlugs().map((citySlug) => ({ citySlug }));
}

export async function generateMetadata({
  params,
}: CityPageProps): Promise<Metadata> {
  const { citySlug } = await params;
  const city = getViajometroCityBySlug(citySlug);
  if (!city) {
    return {
      title: "Destino não encontrado | TucTour | Viajômetro",
    };
  }
  return buildCityMetadata(city);
}

export default async function ViajometroCityPage({ params }: CityPageProps) {
  const { citySlug } = await params;
  const city = getViajometroCityBySlug(citySlug);

  if (!city) {
    notFound();
  }

  const jsonLd = buildCityJsonLd(city);
  const allDestinations: DestinationSearchOption[] = getAllViajometroCities().map(
    (item) => ({
      slug: item.slug,
      name: item.name,
      state: item.state,
      stateName: item.stateName,
      region: item.region,
      biome: item.biome,
    })
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLd) }}
      />
      <CityDestinationView city={city} allDestinations={allDestinations} />
    </>
  );
}
