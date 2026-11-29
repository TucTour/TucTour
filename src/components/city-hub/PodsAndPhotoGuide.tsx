'use client';

import { useState } from 'react';
import { Camera, Clock, MapPin } from 'lucide-react';
import { useCityHub } from './city-hub-context';
import {
  coletarPhotoSpots,
  extrairTemposDeslocamentoPod,
  limparSiglasInternasParaTurista,
} from '@/lib/city-hub-helpers';
import { cn } from '@/lib/utils';

export function PodsAndPhotoGuide() {
  const { city, selectedPodId, setSelectedPodId } = useCityHub();
  const [aba, setAba] = useState<'pods' | 'fotos'>('pods');
  const pod = city.hotelPickupPods.find((p) => p.podId === selectedPodId) ?? city.hotelPickupPods[0];
  const temposDeslocamento = pod ? extrairTemposDeslocamentoPod(pod) : [];
  const fotos = coletarPhotoSpots(city).slice(0, 12);

  return (
    <section id="onde-ficar" className="bg-[#F8FAFC] py-16 md:py-20" aria-labelledby="pods-titulo">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#059669]">Logística & Luz ideal</p>
        <h2 id="pods-titulo" className="mt-2 text-2xl font-bold tracking-tight text-[#0A192F] md:text-3xl">
          Onde ficar em {city.cityName} e Guia Fotográfico
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
          Veja os horários reais de embarque no seu bairro e os melhores horários de luz solar para fotos sem multidão.
        </p>

        <div className="mt-7 mb-8 flex flex-wrap gap-2">
          <TabButton ativo={aba === 'pods'} onClick={() => setAba('pods')}>
            Bairros de Embarque ({city.hotelPickupPods.length})
          </TabButton>
          <TabButton ativo={aba === 'fotos'} onClick={() => setAba('fotos')}>
            Guia Fotográfico ({fotos.length})
          </TabButton>
        </div>

        {aba === 'pods' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Selecionar bairro de hospedagem">
              {city.hotelPickupPods.map((p) => (
                <button
                  key={p.podId}
                  type="button"
                  onClick={() => setSelectedPodId(p.podId)}
                  aria-pressed={p.podId === selectedPodId}
                  className={cn(
                    'min-h-11 rounded-xl border px-4 py-2 text-left text-sm font-semibold transition-all duration-300',
                    p.podId === selectedPodId
                      ? 'border-[#0A192F] bg-[#0A192F] text-white shadow-sm ring-2 ring-[#C9A227]/60'
                      : 'border-slate-200 bg-white text-[#0A192F] hover:border-[#C9A227]/60',
                  )}
                >
                  {p.zoneName}
                </button>
              ))}
            </div>

            {pod ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_rgb(10,25,47,0.06)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold text-[#0A192F]">
                      <MapPin className="size-5 text-[#C9A227]" aria-hidden />
                      {pod.zoneName}
                    </h3>
                    {pod.neighborhoods.length > 0 ? (
                      <p className="mt-1 text-xs text-slate-500">
                        Bairros atendidos: {pod.neighborhoods.join(' · ')}
                      </p>
                    ) : null}
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFCF4] px-3 py-1 text-xs font-semibold tabular-nums text-[#0A192F] ring-1 ring-[#C9A227]/40">
                    <Clock className="size-3.5 text-[#C9A227]" aria-hidden />
                    Embarque matinal: {pod.morningPickupWindow}
                  </span>
                </div>

                {temposDeslocamento.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {temposDeslocamento.map((t) => (
                      <span
                        key={t.destino}
                        className="rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs font-semibold tabular-nums text-[#0A192F] ring-1 ring-slate-200/80"
                      >
                        Até {t.destino}: ~{t.minutos} min
                      </span>
                    ))}
                    <span className="rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs font-medium tabular-nums text-slate-600 ring-1 ring-slate-200/80">
                      Concentra {pod.touristSharePct}% dos viajantes
                    </span>
                  </div>
                ) : null}

                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  {limparSiglasInternasParaTurista(pod.operationalNote)}
                </p>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fotos.map((spot, i) => (
              <article
                key={`${spot.tourId}-${i}`}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgb(10,25,47,0.05)]"
              >
                <h3 className="flex items-start gap-2 font-bold text-[#0A192F]">
                  <Camera className="mt-0.5 size-4 shrink-0 text-[#C9A227]" aria-hidden />
                  <span>{spot.name}</span>
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {spot.municipality} • {spot.tourShortTitle}
                </p>
                <dl className="mt-3 space-y-1.5 text-sm text-slate-700">
                  <div>
                    <dt className="inline font-semibold text-[#0A192F]">Horário de ouro: </dt>
                    <dd className="inline tabular-nums">{spot.idealTimeWindow}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-[#0A192F]">Luz solar: </dt>
                    <dd className="inline">{spot.solarDirection}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-[#0A192F]">Dica do guia: </dt>
                    <dd className="inline">{spot.framingTip}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function TabButton({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={cn(
        'min-h-11 rounded-xl px-5 text-sm font-semibold transition-all duration-300',
        ativo
          ? 'bg-[#0A192F] text-white shadow-sm ring-2 ring-[#C9A227]/60'
          : 'border border-slate-200 bg-white text-[#0A192F] hover:border-[#C9A227]/60',
      )}
    >
      {children}
    </button>
  );
}
