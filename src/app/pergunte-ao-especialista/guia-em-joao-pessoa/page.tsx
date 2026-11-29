import type { Metadata } from 'next';

import { Cabecalho } from '@/components/cabecalho';
import { CityHubExperience } from '@/components/city-hub/CityHubExperience';
import { Rodape } from '@/components/rodape';
import { JOAO_PESSOA_MASTER_CONFIG } from '@/data/cities/joao-pessoa-pb.seed';
import type { CityMasterConfigBase } from '@/data/cities/types';
import { gerarJsonLdCityHub, serializarJsonLd } from '@/lib/seo-jsonld';
import { URL_DO_SITE } from '@/lib/site';

const city = JOAO_PESSOA_MASTER_CONFIG as CityMasterConfigBase;
const canonicalPath = city.anchorPageUrl;

export function generateMetadata(): Metadata {
  const titulo = `Guia em ${city.cityName} (${city.stateCode}) — Roteiro Privativo & Viajômetro | Bora Viajar!`;
  const descricao = `Monte seu roteiro em ${city.cityName} com guias Cadastur, Viajômetro mês a mês, Escudo Climático e Passaporte VIP com preço transparente.`;
  const url = `${URL_DO_SITE}${canonicalPath}`;
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: url },
    openGraph: {
      title: titulo,
      description: descricao,
      url,
      type: 'website',
      locale: 'pt_BR',
    },
  };
}

export default function PaginaAncoraJoaoPessoa() {
  const jsonLd = gerarJsonLdCityHub(city, canonicalPath);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLd.touristDestination) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLd.breadcrumbList) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLd.aggregateOffer) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLd.faqPage) }} />
      <Cabecalho />
      <main className="flex-1 overflow-x-hidden">
        <CityHubExperience city={city} checkoutMode="LIVE" />
      </main>
      <Rodape />
    </>
  );
}