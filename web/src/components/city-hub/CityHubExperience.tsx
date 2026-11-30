'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CalendarDays } from 'lucide-react';
import type { CityMasterConfigBase } from '@/data/cities/types';
import { CityHubProvider, type CheckoutMode } from './city-hub-context';
import { HeroDecisionHeader } from './HeroDecisionHeader';
import { AntiTrapLocksRadar } from './AntiTrapLocksRadar';
import { TourCatalogWithProfiles } from './TourCatalogWithProfiles';
import { DecoyBundleSimulator } from './DecoyBundleSimulator';
import { PodsAndPhotoGuide } from './PodsAndPhotoGuide';
import { DynamicFaqSection } from './DynamicFaqSection';
import { StickyMobileSummaryBar } from './StickyMobileSummaryBar';
import type { PricingChannel } from '@/lib/pricing-engine';

type Props = {
  city: CityMasterConfigBase;
  checkoutMode?: CheckoutMode;
};

/**
 * Orquestra os 7 blocos da página âncora de forma 100% agnóstica à cidade:
 * 1-2. Hero Editorial + Viajômetro (clima, 12 meses e Escudo Climático)
 * 3. Inteligência Local (Cuidados locais + aviso de teto justo 1,45x)
 * 4. Catálogo de Passeios com Filtros Empáticos e Proteção Ativa
 * 5. Simulador de Duplo Desconto (3 pré-selecionados + convite ao 4º passeio)
 * 6. Onde Ficar (Bairros de Embarque) + Guia Fotográfico
 * 7. FAQ Sincronizado com JSON-LD + Barra Fixa no Celular
 */
function CityHubInner({ city, checkoutMode, channel }: Props & { channel: PricingChannel }) {
  return (
    <CityHubProvider city={city} checkoutMode={checkoutMode ?? 'LIVE'} channel={channel}>
      <HeroDecisionHeader />
      <section aria-label={`Calendário e orçamento de ${city.cityName}`} className="mx-auto max-w-6xl px-4 py-5">
        <div className="flex flex-col gap-4 rounded-3xl border border-[#C4A068]/45 bg-[#FCF9F2] p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#0137A1]">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              TucTour | Viajômetro · {city.cityName}
            </p>
            <h2 className="mt-1 font-titulo text-lg font-bold leading-snug text-[#011E69] sm:text-xl">
              Veja o calendário dia a dia de marés, clima e simule o orçamento saindo da sua cidade
            </h2>
          </div>
          <Link
            href={`/viajometro/${city.cityId}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#011E69] px-5 py-3 text-center text-sm font-extrabold text-white shadow-xs transition-opacity hover:opacity-95"
          >
            <span>Abrir Viajômetro de {city.cityName}</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>
      <AntiTrapLocksRadar />
      <TourCatalogWithProfiles />
      <DecoyBundleSimulator />
      <PodsAndPhotoGuide />
      <DynamicFaqSection />
      <StickyMobileSummaryBar />
    </CityHubProvider>
  );
}

function CityHubComCanal({ city, checkoutMode }: Props) {
  const params = useSearchParams();
  const channel: PricingChannel = params.get('ref') === 'bio' ? 'BIO' : 'PORTAL';
  return <CityHubInner city={city} checkoutMode={checkoutMode} channel={channel} />;
}

export function CityHubExperience({ city, checkoutMode = 'LIVE' }: Props) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
          Carregando simulador do destino…
        </div>
      }
    >
      <CityHubComCanal city={city} checkoutMode={checkoutMode} />
    </Suspense>
  );
}
