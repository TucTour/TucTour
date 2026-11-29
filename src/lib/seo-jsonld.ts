import type { CityMasterConfigBase } from '@/data/cities/types';
import { URL_DO_SITE } from '@/lib/site';
import { extrairPerguntasFaq } from '@/lib/city-hub-helpers';
import { calcularPrecificacaoRoteiro } from '@/lib/pricing-engine';

export type JsonLdBundle = {
  touristDestination: Record<string, unknown>;
  breadcrumbList: Record<string, unknown>;
  aggregateOffer: Record<string, unknown>;
  faqPage: Record<string, unknown>;
};

export function gerarJsonLdCityHub(city: CityMasterConfigBase, canonicalPath: string): JsonLdBundle {
  const url = `${URL_DO_SITE}${canonicalPath}`;
  const pricing = calcularPrecificacaoRoteiro({
    city,
    selectedMonth: 9,
    selectedTourIds: [...city.decoyBundleBenchmark4Days.tourIdsIncluded],
    channel: 'PORTAL',
  });
  const faqs = extrairPerguntasFaq(city, 8);

  const touristDestination = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: city.cityName,
    description: `Roteiros privativos com guias credenciados Cadastur em ${city.cityName} (${city.stateCode}). Viajômetro, Escudo Climático e Passaporte VIP.`,
    url,
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: city.stateCode,
    },
    touristType: 'Casal, Família, Aventura',
  };

  const breadcrumbList = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${URL_DO_SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Destinos', item: `${URL_DO_SITE}/pergunte-ao-especialista` },
      { '@type': 'ListItem', position: 3, name: city.cityName, item: url },
    ],
  };

  const aggregateOffer = {
    '@context': 'https://schema.org',
    '@type': 'AggregateOffer',
    priceCurrency: 'BRL',
    lowPrice: pricing.activeTotal,
    highPrice: pricing.agencyTotal,
    offerCount: city.toursCatalog.length,
    url,
    availability: 'https://schema.org/InStock',
  };

  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: f.resposta },
    })),
  };

  return { touristDestination, breadcrumbList, aggregateOffer, faqPage };
}

export function serializarJsonLd(objeto: Record<string, unknown>): string {
  return JSON.stringify(objeto).replace(/</g, '\\u003c');
}