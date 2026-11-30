'use client';

import { Check, ChevronRight, Plus, ShieldAlert, Sparkles, Wind } from 'lucide-react';
import { useCityHub } from './city-hub-context';
import {
  ROTULOS_PERFIL,
  descreverDependenciaClimatica,
  ordenarToursPorPerfil,
  pontuacaoPerfil,
  precoExibicaoTour,
  type PerfilAtivo,
} from '@/lib/city-hub-helpers';
import { formatarMoedaBRL } from '@/lib/pricing-engine';
import { cn } from '@/lib/utils';

const PERFIS: PerfilAtivo[] = ['TODOS', 'CASAL', 'FAMILIA', 'IDOSO_CADEIRANTE', 'GESTANTE', 'AVENTURA', 'DIA_CHUVA'];

export function TourCatalogWithProfiles() {
  const { city, activeProfile, setActiveProfile, selectedTourIds, toggleTour, selectedMonth, channel } = useCityHub();
  const tours = ordenarToursPorPerfil(city.toursCatalog, activeProfile);
  const mesNome =
    city.climatologicalNormals60YearsINMET.find((m) => m.month === selectedMonth)?.monthName ?? 'sua viagem';

  return (
    <section id="catalogo-passeios" className="scroll-mt-20 bg-[#F8FAFC] py-14 md:py-20" aria-labelledby="catalogo-titulo">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#C9A227]">
          Catálogo oficial · {city.toursCatalog.length} passeios privativos
        </p>
        <h2 id="catalogo-titulo" className="mt-2 text-2xl font-bold tracking-tight text-[#0A192F] md:text-3xl">
          Escolha pelo seu estilo de viagem
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 md:text-base">
          Tarifas atualizadas para <strong className="font-semibold text-[#0A192F]">{mesNome}</strong>. Selecione um
          perfil abaixo para filtrar automaticamente conforto, acessibilidade e segurança — e monte seu roteiro no{' '}
          <a href="#simulador" className="font-semibold text-[#0A192F] underline decoration-[#C9A227] underline-offset-4">
            simulador abaixo
          </a>
          .
        </p>

        <div
          className="mt-5 flex gap-2 overflow-x-auto px-1 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filtrar passeios por perfil"
        >
          {PERFIS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setActiveProfile(p)}
              aria-pressed={activeProfile === p}
              className={cn(
                'min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-all duration-300',
                activeProfile === p
                  ? 'border-[#0A192F] bg-[#0A192F] text-white shadow-sm ring-2 ring-[#C9A227]/60'
                  : 'border-slate-200/90 bg-white text-[#0A192F] hover:border-[#C9A227]/60',
              )}
            >
              {ROTULOS_PERFIL[p]}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => {
            const incluso = selectedTourIds.includes(tour.id);
            const indice = selectedTourIds.indexOf(tour.id);
            const precos = precoExibicaoTour({
              city,
              tour,
              selectedMonth,
              selectedTourIds,
              channel,
              indiceNoRoteiro: Math.max(0, indice),
            });
            const fit = pontuacaoPerfil(tour, activeProfile);
            const flags = tour.profileAndAccessibility.accessibilityFlags;
            const alertaGestante = activeProfile === 'GESTANTE' && flags.pregnancyVibrationAlert;

            return (
              <article
                key={tour.id}
                className={cn(
                  'flex flex-col rounded-2xl border bg-white p-5 shadow-[0_8px_30px_rgb(10,25,47,0.06)] transition-all duration-300',
                  incluso
                    ? 'border-[#C9A227] ring-1 ring-[#C9A227]/40'
                    : alertaGestante
                      ? 'border-amber-200 bg-amber-50/20'
                      : 'border-slate-200/80',
                )}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                  <span>
                    {tour.municipalityFocus} • {tour.durationHours}h
                  </span>
                  {flags.airConditioning ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold normal-case text-slate-600">
                      <Wind className="size-3 text-[#059669]" aria-hidden />
                      Ar-condicionado
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-2.5 text-base font-bold leading-snug text-[#0A192F]">{tour.shortTitle}</h3>
                <p className="mt-1 text-xs text-slate-600">{descreverDependenciaClimatica(tour.tideDependency)}</p>

                {tour.highlights.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-xs text-slate-600">
                    {tour.highlights.slice(0, 2).map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <Sparkles className="mt-0.5 size-3 shrink-0 text-[#C9A227]" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {/* Adequação ao perfil — sem nota verde enganosa quando há bloqueio de segurança */}
                {alertaGestante ? (
                  <div className="mt-3 rounded-xl border border-[#D97706]/35 bg-amber-50 px-3 py-2.5 text-xs text-amber-950">
                    <p className="flex items-center gap-1.5 font-bold text-[#D97706]">
                      <ShieldAlert className="size-4 shrink-0" aria-hidden />
                      Buggy/4×4 bloqueado por segurança
                    </p>
                    <p className="mt-1 leading-relaxed text-amber-900">
                      {flags.closedCarAlternativeAvailable
                        ? 'Proteção ativa: oferecemos esta mesma rota em versão carro fechado climatizado, sem vibração forte.'
                        : 'Não recomendado durante a gestação devido ao terreno irregular.'}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-700">
                    Adequação ao perfil:{' '}
                    <span
                      className={cn(
                        'tabular-nums font-bold',
                        fit >= 4 ? 'text-[#059669]' : fit === 3 ? 'text-[#D97706]' : 'text-slate-500',
                      )}
                    >
                      {fit}/5
                    </span>
                  </p>
                )}

                {activeProfile === 'IDOSO_CADEIRANTE' && flags.wheelchairCompatibility === 'TOTAL' ? (
                  <span className="mt-2 inline-flex w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#059669] ring-1 ring-emerald-200">
                    Acessibilidade Total
                  </span>
                ) : null}

                {activeProfile === 'IDOSO_CADEIRANTE' && flags.wheelchairCompatibility === 'PARCIAL_COM_APOIO' ? (
                  <span className="mt-2 inline-flex w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    Acessibilidade parcial com apoio do guia
                  </span>
                ) : null}

                {activeProfile === 'IDOSO_CADEIRANTE' && flags.requiresBoatLadder ? (
                  <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900">
                    Inclui escada de embarque na embarcação — alinhamos apoio prévio com a tripulação.
                  </p>
                ) : null}

                <div className="mt-auto pt-4">
                  <div className="tabular-nums">
                    {precos.riscarAvulso ? (
                      <span className="mr-2 text-sm text-slate-400 line-through">{formatarMoedaBRL(precos.avulso)}</span>
                    ) : null}
                    <span className="text-lg font-bold text-[#0A192F]">{formatarMoedaBRL(precos.pago)}</span>
                    <span className="ml-1 text-xs text-slate-500">casal</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleTour(tour.id)}
                    className={cn(
                      'mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-300',
                      incluso
                        ? 'bg-emerald-50 text-[#059669] ring-1 ring-emerald-200'
                        : 'bg-[#0A192F] text-white hover:bg-[#112240]',
                    )}
                  >
                    {incluso ? (
                      <>
                        <Check className="size-4" /> No seu Roteiro
                      </>
                    ) : (
                      <>
                        <Plus className="size-4" /> Incluir no Roteiro
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-stretch gap-3 rounded-2xl border border-[#C9A227]/40 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-700">
            <span className="font-bold tabular-nums text-[#0A192F]">{selectedTourIds.length}</span> passeio
            {selectedTourIds.length === 1 ? '' : 's'} no seu roteiro — confira os descontos e datas no simulador abaixo.
          </p>
          <a
            href="#simulador"
            className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-[#C9A227] px-5 text-sm font-bold text-[#0A192F] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#D4AF37]"
          >
            Ir para o simulador
            <ChevronRight className="size-4" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
