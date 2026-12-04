import type { Metadata } from "next";
import { PLANNER_SLUG_BY_VIAJOMETRO_SLUG } from "@/data/viajometro/external-intelligence";
import type { ViajometroCityModel } from "@/data/viajometro/types";
import { URL_DO_SITE } from "@/lib/site";
import { getBiomePresentation } from "./biome-adapter";
import { formatBestMonthsSummary } from "./city-adapter";

const SITE_URL = URL_DO_SITE;

function normalizeSeoKey(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/&/g, " e ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SEO_KEYWORD_TO_VIAJOMETRO_SLUG: Array<[string, string]> = [
  ["joao pessoa", "joao-pessoa-pb"],
  ["porto de galinhas", "porto-de-galinhas-pe"],
  ["ipojuca", "porto-de-galinhas-pe"],
  ["recife", "recife-olinda-pe"],
  ["olinda", "recife-olinda-pe"],
  ["praia da pipa", "natal-pipa-rn"],
  ["natal", "natal-pipa-rn"],
  ["maceio", "maceio-al"],
  ["maragogi", "maragogi-al"],
  ["praia do forte", "salvador-ba"],
  ["salvador", "salvador-ba"],
  ["porto seguro", "porto-seguro-ba"],
  ["trancoso", "porto-seguro-ba"],
  ["arraial d ajuda", "porto-seguro-ba"],
  ["fortaleza", "fortaleza-ce"],
  ["jericoacoara", "jericoacoara-ce"],
  ["jijoca", "jericoacoara-ce"],
  ["arraial do cabo", "arraial-do-cabo-rj"],
  ["armacao dos buzios", "buzios-rj"],
  ["buzios", "buzios-rj"],
  ["cabo frio", "cabo-frio-rj"],
  ["ilha grande", "paraty-ilha-grande-rj"],
  ["paraty", "paraty-ilha-grande-rj"],
  ["gramado", "gramado-canela-rs"],
  ["canela", "gramado-canela-rs"],
  ["foz do iguacu", "foz-do-iguacu-pr"],
  ["ouro preto", "ouro-preto-tiradentes-capitolio-mg"],
  ["tiradentes", "ouro-preto-tiradentes-capitolio-mg"],
  ["capitolio", "ouro-preto-tiradentes-capitolio-mg"],
  ["bonito", "bonito-ms"],
];

export interface ViajometroSeoBridgeLink {
  href: string;
  slug: string | null;
  isExactDestination: boolean;
  destinationLabel: string;
}

export function resolveViajometroLinkForSeoDestination(
  destinoRaw: string
): ViajometroSeoBridgeLink {
  const normalized = normalizeSeoKey(destinoRaw);
  for (const [needle, slug] of SEO_KEYWORD_TO_VIAJOMETRO_SLUG) {
    if (normalized.includes(needle)) {
      return {
        href: `/viajometro/${slug}`,
        slug,
        isExactDestination: true,
        destinationLabel: destinoRaw,
      };
    }
  }
  return {
    href: "/",
    slug: null,
    isExactDestination: false,
    destinationLabel: "Brasil",
  };
}

export function resolveViajometroSlugFromPlannerSlug(
  plannerSlug: string
): string | null {
  for (const [viajometroSlug, pSlug] of Object.entries(
    PLANNER_SLUG_BY_VIAJOMETRO_SLUG
  )) {
    if (pSlug === plannerSlug) return viajometroSlug;
  }
  return null;
}

export function buildHubMetadata(
  canonicalPath: "/" | "/viajometro" = "/"
): Metadata {
  const canonicalUrl =
    canonicalPath === "/" ? `${SITE_URL}/` : `${SITE_URL}/viajometro`;

  const title =
    "TucTour | Viajômetro — Descubra Quando Ir e Para Onde Viajar no Brasil";
  const description =
    "Compare clima estimado, marés, fenômenos naturais, eventos e orçamento por aeroporto de origem para escolher a melhor data e o melhor destino brasileiro.";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: "TucTour | Viajômetro — Planeje sua viagem pela época certa",
      description:
        "Calendário dia a dia com maré e clima estimados, eventos locais e estimativa completa de viagem para os melhores destinos do Brasil.",
      type: "website",
      locale: "pt_BR",
      url: canonicalUrl,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function buildCityMetadata(city: ViajometroCityModel): Metadata {
  const biome = getBiomePresentation(city.biome);
  const bestMonths = formatBestMonthsSummary(city.bestMonths);

  const title = `Quando ir para ${city.name}? Viajômetro & Melhores Datas | TucTour`;
  const description = `Veja no calendário dia a dia o melhor momento para curtir ${city.name} (${city.stateName}): ${biome.metricLabel.toLowerCase()}, clima estimado, melhores meses (${bestMonths}), onde ficar e dicas locais.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/viajometro/${city.slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      locale: "pt_BR",
      url: `${SITE_URL}/viajometro/${city.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function buildCityJsonLd(city: ViajometroCityModel) {
  const biome = getBiomePresentation(city.biome);
  const cityUrl = `${SITE_URL}/viajometro/${city.slug}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TouristDestination",
        name: `${city.name}, ${city.stateName}`,
        description: city.overview,
        url: cityUrl,
        touristType: [biome.badgeLabel, "Turismo Nacional", "Viagem Planejada"],
        geo: {
          "@type": "GeoCoordinates",
          latitude: city.coordinates.lat,
          longitude: city.coordinates.lng,
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: city.name,
          addressRegion: city.state,
          addressCountry: "BR",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "TucTour | Viajômetro",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: `${city.name} (${city.state})`,
            item: cityUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: city.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function buildTucStoryMetadata(
  canonicalPath: "/conheca-o-tuc" | "/viajometro/conheca-o-tuc" = "/conheca-o-tuc"
): Metadata {
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const title =
    "Conheça o Tuc | O Mascote Tucano da TucTour e as Espécies do Brasil";
  const description =
    "Descubra por que o tucano Tuc dá asas à TucTour e explore 6 espécies reais de tucanos e araçaris brasileiros, seus biomas, curiosidades científicas e destinos do Viajômetro.";

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/conheca-o-tuc`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      locale: "pt_BR",
      url: canonicalUrl,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function buildTucStoryJsonLd() {
  const pageUrl = `${SITE_URL}/conheca-o-tuc`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline:
          "Conheça o Tuc: o mascote tucano da TucTour e as espécies do Brasil",
        description:
          "A história da adoção do tucano como mascote oficial da TucTour e um guia ilustrado sobre tucanos e araçaris nos biomas brasileiros.",
        url: pageUrl,
        inLanguage: "pt-BR",
        publisher: {
          "@type": "Organization",
          name: "TucTour | Viajômetro",
          url: `${SITE_URL}/`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "TucTour | Viajômetro",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Conheça o Tuc",
            item: pageUrl,
          },
        ],
      },
    ],
  };
}
